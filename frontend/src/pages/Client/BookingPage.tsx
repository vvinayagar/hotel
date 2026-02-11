import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Form,
  ListGroup,
  Modal,
  Row,
  Stack,
  Table,
} from "react-bootstrap";
import {
  createBooking,
  getApiErrorMessage,
  getAvailability,
  getRoomCategories,
  lookupCustomerByIdentification,
} from "../../api/client";
import type {
  AvailabilityResponse,
  BookingDetails,
  BookingSource,
  CreateBookingRequest,
  RoomAvailability,
  RoomCategory,
} from "../../types";

interface SearchFormState {
  checkInDate: string;
  checkOutDate: string;
  categoryId: string;
  guests: number;
}

interface GuestFormState {
  fullName: string;
  email: string;
  phone: string;
  identificationNo: string;
  isLoyaltyMember: boolean;
  loyaltyPointsToRedeem: string;
  source: BookingSource;
  notes: string;
}

const getIsoDate = (date: Date) => date.toISOString().slice(0, 10);

const initialSearchState: SearchFormState = {
  checkInDate: getIsoDate(new Date()),
  checkOutDate: getIsoDate(new Date(Date.now() + 24 * 60 * 60 * 1000)),
  categoryId: "",
  guests: 1,
};

const initialGuestState: GuestFormState = {
  fullName: "",
  email: "",
  phone: "",
  identificationNo: "",
  isLoyaltyMember: false,
  loyaltyPointsToRedeem: "0",
  source: "Website",
  notes: "",
};

export function BookingPage() {
  const [categories, setCategories] = useState<RoomCategory[]>([]);
  const [searchForm, setSearchForm] = useState<SearchFormState>(initialSearchState);
  const [guestForm, setGuestForm] = useState<GuestFormState>(initialGuestState);
  const [availability, setAvailability] = useState<AvailabilityResponse | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<RoomAvailability | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [confirmation, setConfirmation] = useState<BookingDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLookupLoading, setIsLookupLoading] = useState(false);
  const [loyaltyInfoMessage, setLoyaltyInfoMessage] = useState<string | null>(null);
  const [isLoyaltySelectionLocked, setIsLoyaltySelectionLocked] = useState(false);
  const [availableLoyaltyPoints, setAvailableLoyaltyPoints] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await getRoomCategories();
        setCategories(response);
      } catch (error) {
        setErrorMessage(getApiErrorMessage(error));
      }
    };

    void loadCategories();
  }, []);

  const filteredRooms = useMemo(() => {
    if (!availability) {
      return [];
    }

    return availability.rooms.filter((room) => room.maxGuests >= searchForm.guests);
  }, [availability, searchForm.guests]);

  const estimatedTotal = useMemo(() => {
    if (!availability || !selectedRoom) {
      return 0;
    }

    return availability.nights * selectedRoom.ratePerNight;
  }, [availability, selectedRoom]);

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setConfirmation(null);

    if (searchForm.checkOutDate <= searchForm.checkInDate) {
      setErrorMessage("Check-out date must be after check-in date.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await getAvailability({
        checkInDate: searchForm.checkInDate,
        checkOutDate: searchForm.checkOutDate,
        categoryId: searchForm.categoryId ? Number(searchForm.categoryId) : undefined,
      });

      setAvailability(response);
      setSelectedRoom(null);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const openBookingModal = (room: RoomAvailability) => {
    setSelectedRoom(room);
    setShowBookingModal(true);
    setConfirmation(null);
    setErrorMessage(null);
  };

  const closeBookingModal = () => {
    setShowBookingModal(false);
    setConfirmation(null);
    setLoyaltyInfoMessage(null);
    setIsLoyaltySelectionLocked(false);
    setAvailableLoyaltyPoints(0);
    setGuestForm(initialGuestState);
  };

  const handleIdentificationLookup = async () => {
    const identificationNo = guestForm.identificationNo.trim();
    if (!identificationNo) {
      setLoyaltyInfoMessage("Enter Identification No first.");
      return;
    }

    setIsLookupLoading(true);
    setErrorMessage(null);

    try {
      const customer = await lookupCustomerByIdentification(identificationNo);
      if (!customer) {
        setLoyaltyInfoMessage(
          "No existing customer found. Complete details to create a new customer profile.",
        );
        setIsLoyaltySelectionLocked(false);
        setAvailableLoyaltyPoints(0);
        return;
      }

      setGuestForm((previous) => ({
        ...previous,
        identificationNo: customer.identificationNo,
        fullName: customer.fullName,
        email: customer.email,
        phone: customer.phone,
        isLoyaltyMember: customer.isLoyaltyMember || customer.isLoyaltyPending,
        loyaltyPointsToRedeem: "0",
      }));
      setAvailableLoyaltyPoints(customer.loyaltyPoints);

      if (customer.isLoyaltyMember) {
        setLoyaltyInfoMessage(
          `Active Loyalty customer found. Available points: ${customer.loyaltyPoints}.`,
        );
        setIsLoyaltySelectionLocked(true);
      } else if (customer.isLoyaltyPending) {
        setLoyaltyInfoMessage(
          "Loyalty request already pending for this Identification No. Staff approval is required.",
        );
        setIsLoyaltySelectionLocked(false);
      } else {
        setLoyaltyInfoMessage("Customer found and details auto-filled.");
        setIsLoyaltySelectionLocked(false);
      }
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsLookupLoading(false);
    }
  };

  const handleCreateBooking = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedRoom) {
      setErrorMessage("Please select a room first.");
      return;
    }

    const loyaltyPointsToRedeem = Number(guestForm.loyaltyPointsToRedeem);
    if (!Number.isFinite(loyaltyPointsToRedeem) || loyaltyPointsToRedeem < 0) {
      setErrorMessage("Loyalty point redemption must be zero or greater.");
      return;
    }

    const payload: CreateBookingRequest = {
      fullName: guestForm.fullName.trim(),
      email: guestForm.email.trim(),
      phone: guestForm.phone.trim(),
      identificationNo: guestForm.identificationNo.trim(),
      isLoyaltyMember: guestForm.isLoyaltyMember,
      loyaltyPointsToRedeem,
      checkInDate: searchForm.checkInDate,
      checkOutDate: searchForm.checkOutDate,
      guests: searchForm.guests,
      source: guestForm.source,
      categoryId: searchForm.categoryId ? Number(searchForm.categoryId) : undefined,
      roomId: selectedRoom.roomId,
      notes: guestForm.notes.trim() || undefined,
    };

    if (!payload.fullName || !payload.email || !payload.phone || !payload.identificationNo) {
      setErrorMessage("Full name, email, mobile number, and identification number are required.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const booking = await createBooking(payload);
      setConfirmation(booking);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Stack gap={4}>
      <div>
        <h1 className="page-title h3">Customer Booking Flow</h1>
        <p className="text-muted mb-0">
          Search availability and select a room. Loyalty is matched by identification number.
        </p>
      </div>

      {errorMessage ? <Alert variant="danger">{errorMessage}</Alert> : null}

      <Card className="surface-card">
        <Card.Header className="bg-white fw-semibold">Search Availability</Card.Header>
        <Card.Body>
          <Form onSubmit={handleSearch}>
            <Row className="g-3">
              <Form.Group as={Col} md={3} controlId="checkInDate">
                <Form.Label>Check-in</Form.Label>
                <Form.Control
                  type="date"
                  required
                  value={searchForm.checkInDate}
                  onChange={(event) =>
                    setSearchForm((previous) => ({ ...previous, checkInDate: event.target.value }))
                  }
                />
              </Form.Group>
              <Form.Group as={Col} md={3} controlId="checkOutDate">
                <Form.Label>Check-out</Form.Label>
                <Form.Control
                  type="date"
                  required
                  value={searchForm.checkOutDate}
                  onChange={(event) =>
                    setSearchForm((previous) => ({ ...previous, checkOutDate: event.target.value }))
                  }
                />
              </Form.Group>
              <Form.Group as={Col} md={3} controlId="categoryId">
                <Form.Label>Category</Form.Label>
                <Form.Select
                  value={searchForm.categoryId}
                  onChange={(event) =>
                    setSearchForm((previous) => ({ ...previous, categoryId: event.target.value }))
                  }
                >
                  <option value="">Any category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name} (${category.baseRatePerNight}/night)
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={2} controlId="guests">
                <Form.Label>Guests</Form.Label>
                <Form.Control
                  type="number"
                  min={1}
                  max={10}
                  value={searchForm.guests}
                  onChange={(event) =>
                    setSearchForm((previous) => ({ ...previous, guests: Number(event.target.value) || 1 }))
                  }
                />
              </Form.Group>
              <Col md={1} className="d-grid align-self-end">
                <Button type="submit" disabled={isLoading}>
                  Search
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {availability ? (
        <Card className="surface-card">
          <Card.Header className="bg-white fw-semibold d-flex justify-content-between align-items-center">
            <span>Available Rooms</span>
            <Badge bg="primary">{availability.totalAvailable} Available</Badge>
          </Card.Header>
          <Card.Body className="p-0">
            {filteredRooms.length === 0 ? (
              <Alert variant="warning" className="m-3 mb-0">
                No rooms available for this date range and guest count.
              </Alert>
            ) : (
              <Table responsive className="mb-0 align-middle">
                <thead>
                  <tr>
                    <th>Room</th>
                    <th>Category</th>
                    <th>Floor</th>
                    <th>Rate</th>
                    <th>Max Guests</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRooms.map((room) => (
                    <tr key={room.roomId}>
                      <td>{room.roomNumber}</td>
                      <td>{room.categoryName}</td>
                      <td>{room.floor}</td>
                      <td>${room.ratePerNight}</td>
                      <td>{room.maxGuests}</td>
                      <td>
                        <Button type="button" variant="primary" size="sm" onClick={() => openBookingModal(room)}>
                          Select & Book
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card.Body>
        </Card>
      ) : null}

      <Modal show={showBookingModal} onHide={closeBookingModal} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Booking Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedRoom ? (
            confirmation ? (
              <Alert variant="success" className="mb-0">
                <h2 className="h5">Booking Confirmed</h2>
                <div>Booking ID: {confirmation.bookingId}</div>
                <div>
                  Room {confirmation.roomNumber} from {confirmation.checkInDate} to {confirmation.checkOutDate}
                </div>
                <div>Status: {confirmation.status}</div>
                <div>Total: ${confirmation.totalAmount}</div>
                <div>Points Redeemed: {confirmation.loyaltyPointsRedeemed}</div>
                <div>Current Loyalty Points: {confirmation.loyaltyPoints}</div>
              </Alert>
            ) : (
              <Form onSubmit={handleCreateBooking}>
                <Stack gap={3}>
                  <ListGroup>
                    <ListGroup.Item className="d-flex justify-content-between">
                      <span>Room</span>
                      <strong>
                        {selectedRoom.roomNumber} ({selectedRoom.categoryName})
                      </strong>
                    </ListGroup.Item>
                    <ListGroup.Item className="d-flex justify-content-between">
                      <span>Dates</span>
                      <strong>
                        {searchForm.checkInDate} to {searchForm.checkOutDate}
                      </strong>
                    </ListGroup.Item>
                    <ListGroup.Item className="d-flex justify-content-between">
                      <span>Guests</span>
                      <strong>{searchForm.guests}</strong>
                    </ListGroup.Item>
                    <ListGroup.Item className="d-flex justify-content-between">
                      <span>Estimated Total</span>
                      <strong>${estimatedTotal}</strong>
                    </ListGroup.Item>
                  </ListGroup>
                  <Alert variant="info" className="mb-0">
                    Loyalty is based on Identification No. Loyalty approval fee is 20.
                    Loyalty customers earn points equal to payment amount and can redeem points for booking payment.
                  </Alert>
                  {loyaltyInfoMessage ? <Alert variant="secondary" className="mb-0">{loyaltyInfoMessage}</Alert> : null}

                  <Row className="g-3">
                    <Form.Group as={Col} md={8} controlId="identificationNo">
                      <Form.Label>Identification No (Enter First)</Form.Label>
                      <Form.Control
                        required
                        value={guestForm.identificationNo}
                        onChange={(event) => {
                          const identificationNo = event.target.value;
                          setGuestForm((previous) => ({ ...previous, identificationNo }));
                          setLoyaltyInfoMessage(null);
                          setIsLoyaltySelectionLocked(false);
                          setAvailableLoyaltyPoints(0);
                        }}
                        onBlur={() => {
                          void handleIdentificationLookup();
                        }}
                      />
                    </Form.Group>
                    <Col md={4} className="d-grid align-self-end">
                      <Button
                        type="button"
                        variant="outline-primary"
                        onClick={() => void handleIdentificationLookup()}
                        disabled={isLookupLoading}
                      >
                        {isLookupLoading ? "Auto Filling..." : "Auto Fill Customer"}
                      </Button>
                    </Col>
                    <Form.Group as={Col} md={6} controlId="fullName">
                      <Form.Label>Full Name</Form.Label>
                      <Form.Control
                        required
                        value={guestForm.fullName}
                        onChange={(event) =>
                          setGuestForm((previous) => ({ ...previous, fullName: event.target.value }))
                        }
                      />
                    </Form.Group>
                    <Form.Group as={Col} md={6} controlId="email">
                      <Form.Label>Email</Form.Label>
                      <Form.Control
                        type="email"
                        required
                        value={guestForm.email}
                        onChange={(event) =>
                          setGuestForm((previous) => ({ ...previous, email: event.target.value }))
                        }
                      />
                    </Form.Group>
                    <Form.Group as={Col} md={6} controlId="phone">
                      <Form.Label>Mobile Number</Form.Label>
                      <Form.Control
                        required
                        value={guestForm.phone}
                        onChange={(event) =>
                          setGuestForm((previous) => ({ ...previous, phone: event.target.value }))
                        }
                      />
                    </Form.Group>
                    <Form.Group as={Col} md={6} controlId="source">
                      <Form.Label>Booking Source</Form.Label>
                      <Form.Select
                        value={guestForm.source}
                        onChange={(event) =>
                          setGuestForm((previous) => ({
                            ...previous,
                            source: event.target.value as BookingSource,
                          }))
                        }
                      >
                        <option value="Website">Website</option>
                        <option value="Phone">Phone</option>
                        <option value="ThirdParty">Third-party</option>
                        <option value="FrontDesk">Front desk</option>
                      </Form.Select>
                    </Form.Group>
                    <Form.Group as={Col} md={6} className="d-flex align-items-end" controlId="isLoyaltyMember">
                      <Form.Check
                        label="Request Loyalty (staff approval + payment 20)"
                        checked={guestForm.isLoyaltyMember}
                        disabled={isLoyaltySelectionLocked}
                        onChange={(event) =>
                          setGuestForm((previous) => ({
                            ...previous,
                            isLoyaltyMember: event.target.checked,
                          }))
                        }
                      />
                    </Form.Group>
                    <Form.Group as={Col} md={6} controlId="loyaltyPointsToRedeem">
                      <Form.Label>Loyalty Points To Redeem</Form.Label>
                      <Form.Control
                        type="number"
                        min={0}
                        step="0.01"
                        value={guestForm.loyaltyPointsToRedeem}
                        disabled={!guestForm.isLoyaltyMember}
                        onChange={(event) =>
                          setGuestForm((previous) => ({
                            ...previous,
                            loyaltyPointsToRedeem: event.target.value,
                          }))
                        }
                      />
                      <Form.Text className="text-muted">
                        Available: {availableLoyaltyPoints}
                      </Form.Text>
                    </Form.Group>
                    <Form.Group as={Col} xs={12} controlId="notes">
                      <Form.Label>Notes</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        value={guestForm.notes}
                        onChange={(event) =>
                          setGuestForm((previous) => ({ ...previous, notes: event.target.value }))
                        }
                      />
                    </Form.Group>
                  </Row>
                </Stack>

                <Modal.Footer className="px-0 pb-0">
                  <Button type="button" variant="outline-secondary" onClick={closeBookingModal}>
                    Close
                  </Button>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? "Submitting..." : "Confirm Booking"}
                  </Button>
                </Modal.Footer>
              </Form>
            )
          ) : null}
        </Modal.Body>
        {confirmation ? (
          <Modal.Footer>
            <Button
              type="button"
              onClick={() => {
                closeBookingModal();
                setSelectedRoom(null);
              }}
            >
              Done
            </Button>
          </Modal.Footer>
        ) : null}
      </Modal>
    </Stack>
  );
}
