import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Form,
  Modal,
  Row,
  Stack,
  Table,
} from "react-bootstrap";
import {
  createRoom,
  createRoomCategory,
  getApiErrorMessage,
  getRoomCategories,
  getRoomsForManagement,
  updateRoomBlock,
  updateRoomPricing,
} from "../../api/client";
import { selectStaffAccessToken, selectStaffIsAdmin } from "../../store/authSlice";
import { useAppSelector } from "../../store/hooks";
import type { RoomManagement } from "../../types";

interface CategoryFormState {
  name: string;
  description: string;
  baseRatePerNight: string;
  maxGuests: string;
}

interface RoomFormState {
  number: string;
  floor: string;
  roomCategoryId: string;
  pricePerNight: string;
  discountPercent: string;
}

interface PricingFormState {
  pricePerNight: string;
  discountPercent: string;
}

const initialCategoryForm: CategoryFormState = {
  name: "",
  description: "",
  baseRatePerNight: "",
  maxGuests: "2",
};

const initialRoomForm: RoomFormState = {
  number: "",
  floor: "1",
  roomCategoryId: "",
  pricePerNight: "",
  discountPercent: "0",
};

function parseOptionalDecimal(value: string): number | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }

  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function RoomManagementPage() {
  const accessToken = useAppSelector(selectStaffAccessToken);
  const isAdmin = useAppSelector(selectStaffIsAdmin);

  const [rooms, setRooms] = useState<RoomManagement[]>([]);
  const [categoryOptions, setCategoryOptions] = useState<{ id: number; name: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [categoryForm, setCategoryForm] = useState<CategoryFormState>(initialCategoryForm);
  const [roomForm, setRoomForm] = useState<RoomFormState>(initialRoomForm);

  const [selectedPricingRoom, setSelectedPricingRoom] = useState<RoomManagement | null>(null);
  const [pricingForm, setPricingForm] = useState<PricingFormState>({ pricePerNight: "", discountPercent: "0" });

  const [selectedBlockRoom, setSelectedBlockRoom] = useState<RoomManagement | null>(null);
  const [blockReason, setBlockReason] = useState("");

  const categoryLookup = useMemo(
    () => categoryOptions.map((option) => ({ label: option.name, value: option.id })),
    [categoryOptions],
  );

  const loadData = useCallback(async () => {
    if (!accessToken) {
      setErrorMessage("Staff session not found. Please sign in again.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const [roomsResponse, categoriesResponse] = await Promise.all([
        getRoomsForManagement(accessToken),
        getRoomCategories(),
      ]);

      setRooms(roomsResponse);
      setCategoryOptions(categoriesResponse.map((category) => ({ id: category.id, name: category.name })));

      if (!roomForm.roomCategoryId && categoriesResponse.length > 0) {
        setRoomForm((previous) => ({ ...previous, roomCategoryId: String(categoriesResponse[0].id) }));
      }
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
      setRooms([]);
    } finally {
      setIsLoading(false);
    }
  }, [accessToken, roomForm.roomCategoryId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCreateCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!accessToken) {
      setErrorMessage("Staff session not found. Please sign in again.");
      return;
    }

    const baseRate = Number(categoryForm.baseRatePerNight);
    const maxGuests = Number(categoryForm.maxGuests);

    if (!categoryForm.name.trim() || !categoryForm.description.trim()) {
      setErrorMessage("Category name and description are required.");
      return;
    }

    if (!Number.isFinite(baseRate) || baseRate <= 0 || !Number.isInteger(maxGuests) || maxGuests <= 0) {
      setErrorMessage("Enter a valid base rate and max guests.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await createRoomCategory(
        {
          name: categoryForm.name.trim(),
          description: categoryForm.description.trim(),
          baseRatePerNight: baseRate,
          maxGuests,
        },
        accessToken,
      );

      setCategoryForm(initialCategoryForm);
      setSuccessMessage("Room category created.");
      await loadData();
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateRoom = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!accessToken) {
      setErrorMessage("Staff session not found. Please sign in again.");
      return;
    }

    const floor = Number(roomForm.floor);
    const roomCategoryId = Number(roomForm.roomCategoryId);
    const discountPercent = Number(roomForm.discountPercent);
    const parsedPrice = parseOptionalDecimal(roomForm.pricePerNight);

    if (!roomForm.number.trim()) {
      setErrorMessage("Room number is required.");
      return;
    }

    if (!Number.isInteger(floor) || floor <= 0) {
      setErrorMessage("Enter a valid floor.");
      return;
    }

    if (!Number.isInteger(roomCategoryId) || roomCategoryId <= 0) {
      setErrorMessage("Select a valid category.");
      return;
    }

    if (!Number.isFinite(discountPercent) || discountPercent < 0 || discountPercent > 100) {
      setErrorMessage("Discount must be between 0 and 100.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await createRoom(
        {
          number: roomForm.number.trim(),
          floor,
          roomCategoryId,
          pricePerNight: parsedPrice,
          discountPercent,
        },
        accessToken,
      );

      setRoomForm((previous) => ({
        ...initialRoomForm,
        roomCategoryId: previous.roomCategoryId || initialRoomForm.roomCategoryId,
      }));
      setSuccessMessage("Room created.");
      await loadData();
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const openPricingModal = (room: RoomManagement) => {
    setSelectedPricingRoom(room);
    setPricingForm({
      pricePerNight: room.pricePerNight ? String(room.pricePerNight) : "",
      discountPercent: String(room.discountPercent),
    });
  };

  const handleUpdatePricing = async () => {
    if (!selectedPricingRoom || !accessToken) {
      return;
    }

    const discountPercent = Number(pricingForm.discountPercent);
    const pricePerNight = parseOptionalDecimal(pricingForm.pricePerNight);

    if (!Number.isFinite(discountPercent) || discountPercent < 0 || discountPercent > 100) {
      setErrorMessage("Discount must be between 0 and 100.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await updateRoomPricing(
        selectedPricingRoom.roomId,
        {
          pricePerNight,
          discountPercent,
        },
        accessToken,
      );

      setSelectedPricingRoom(null);
      setSuccessMessage("Room pricing updated.");
      await loadData();
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const openBlockModal = (room: RoomManagement) => {
    setSelectedBlockRoom(room);
    setBlockReason(room.blockReason ?? "");
  };

  const handleUpdateBlock = async () => {
    if (!selectedBlockRoom || !accessToken) {
      return;
    }

    const nextBlockedValue = !selectedBlockRoom.isBlocked;
    if (nextBlockedValue && !blockReason.trim()) {
      setErrorMessage("Reason is required when blocking a room.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await updateRoomBlock(
        selectedBlockRoom.roomId,
        {
          isBlocked: nextBlockedValue,
          reason: nextBlockedValue ? blockReason.trim() : undefined,
        },
        accessToken,
      );

      setSelectedBlockRoom(null);
      setBlockReason("");
      setSuccessMessage(nextBlockedValue ? "Room blocked." : "Room unblocked.");
      await loadData();
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Stack gap={4}>
      <div>
        <h1 className="page-title h3">Room Management</h1>
        <p className="text-muted mb-0">
          Staff and admin can block or unblock rooms. Admin can add categories, add rooms, and manage pricing.
        </p>
      </div>

      {errorMessage ? <Alert variant="danger">{errorMessage}</Alert> : null}
      {successMessage ? <Alert variant="success">{successMessage}</Alert> : null}

      {isAdmin ? (
        <Row className="g-3">
          <Col lg={6}>
            <Card className="surface-card h-100">
              <Card.Header className="bg-white fw-semibold">Add Room Category (Admin)</Card.Header>
              <Card.Body>
                <Form onSubmit={handleCreateCategory}>
                  <Stack gap={3}>
                    <Form.Group controlId="categoryName">
                      <Form.Label>Name</Form.Label>
                      <Form.Control
                        value={categoryForm.name}
                        onChange={(event) =>
                          setCategoryForm((previous) => ({ ...previous, name: event.target.value }))
                        }
                        required
                      />
                    </Form.Group>
                    <Form.Group controlId="categoryDescription">
                      <Form.Label>Description</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        value={categoryForm.description}
                        onChange={(event) =>
                          setCategoryForm((previous) => ({ ...previous, description: event.target.value }))
                        }
                        required
                      />
                    </Form.Group>
                    <Row className="g-3">
                      <Form.Group as={Col} md={6} controlId="categoryBaseRate">
                        <Form.Label>Base Rate / Night</Form.Label>
                        <Form.Control
                          type="number"
                          min={0.01}
                          step="0.01"
                          value={categoryForm.baseRatePerNight}
                          onChange={(event) =>
                            setCategoryForm((previous) => ({ ...previous, baseRatePerNight: event.target.value }))
                          }
                          required
                        />
                      </Form.Group>
                      <Form.Group as={Col} md={6} controlId="categoryMaxGuests">
                        <Form.Label>Max Guests</Form.Label>
                        <Form.Control
                          type="number"
                          min={1}
                          max={10}
                          value={categoryForm.maxGuests}
                          onChange={(event) =>
                            setCategoryForm((previous) => ({ ...previous, maxGuests: event.target.value }))
                          }
                          required
                        />
                      </Form.Group>
                    </Row>
                    <Button type="submit" disabled={isSubmitting}>
                      Create Category
                    </Button>
                  </Stack>
                </Form>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={6}>
            <Card className="surface-card h-100">
              <Card.Header className="bg-white fw-semibold">Add Room (Admin)</Card.Header>
              <Card.Body>
                <Form onSubmit={handleCreateRoom}>
                  <Stack gap={3}>
                    <Row className="g-3">
                      <Form.Group as={Col} md={6} controlId="roomNumber">
                        <Form.Label>Room Number</Form.Label>
                        <Form.Control
                          value={roomForm.number}
                          onChange={(event) =>
                            setRoomForm((previous) => ({ ...previous, number: event.target.value }))
                          }
                          required
                        />
                      </Form.Group>
                      <Form.Group as={Col} md={6} controlId="roomFloor">
                        <Form.Label>Floor</Form.Label>
                        <Form.Control
                          type="number"
                          min={1}
                          value={roomForm.floor}
                          onChange={(event) =>
                            setRoomForm((previous) => ({ ...previous, floor: event.target.value }))
                          }
                          required
                        />
                      </Form.Group>
                    </Row>
                    <Form.Group controlId="roomCategory">
                      <Form.Label>Category</Form.Label>
                      <Form.Select
                        value={roomForm.roomCategoryId}
                        onChange={(event) =>
                          setRoomForm((previous) => ({ ...previous, roomCategoryId: event.target.value }))
                        }
                        required
                      >
                        {categoryLookup.length === 0 ? <option value="">No categories</option> : null}
                        {categoryLookup.map((category) => (
                          <option key={category.value} value={category.value}>
                            {category.label}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                    <Row className="g-3">
                      <Form.Group as={Col} md={6} controlId="roomPrice">
                        <Form.Label>Price / Night (Optional)</Form.Label>
                        <Form.Control
                          type="number"
                          min={0.01}
                          step="0.01"
                          value={roomForm.pricePerNight}
                          onChange={(event) =>
                            setRoomForm((previous) => ({ ...previous, pricePerNight: event.target.value }))
                          }
                        />
                      </Form.Group>
                      <Form.Group as={Col} md={6} controlId="roomDiscount">
                        <Form.Label>Discount %</Form.Label>
                        <Form.Control
                          type="number"
                          min={0}
                          max={100}
                          step="0.01"
                          value={roomForm.discountPercent}
                          onChange={(event) =>
                            setRoomForm((previous) => ({ ...previous, discountPercent: event.target.value }))
                          }
                          required
                        />
                      </Form.Group>
                    </Row>
                    <Button type="submit" disabled={isSubmitting}>
                      Create Room
                    </Button>
                  </Stack>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      ) : null}

      <Card className="surface-card">
        <Card.Header className="bg-white fw-semibold">Rooms</Card.Header>
        <Card.Body className="p-0">
          {isLoading ? (
            <Alert variant="info" className="m-3 mb-0">
              Loading rooms...
            </Alert>
          ) : (
            <Table responsive className="mb-0 align-middle">
              <thead>
                <tr>
                  <th>Room</th>
                  <th>Category</th>
                  <th>Floor</th>
                  <th>Rate</th>
                  <th>Discount</th>
                  <th>Effective</th>
                  <th>Status</th>
                  <th>Reason</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {rooms.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-4 text-muted">
                      No rooms found.
                    </td>
                  </tr>
                ) : (
                  rooms.map((room) => (
                    <tr key={room.roomId}>
                      <td className="fw-semibold">{room.roomNumber}</td>
                      <td>{room.categoryName}</td>
                      <td>{room.floor}</td>
                      <td>${room.pricePerNight ?? room.baseRatePerNight}</td>
                      <td>{room.discountPercent}%</td>
                      <td>${room.effectiveRatePerNight}</td>
                      <td>
                        <Badge bg={room.isBlocked ? "secondary" : "success"}>
                          {room.isBlocked ? "Blocked" : "Open"}
                        </Badge>
                      </td>
                      <td>{room.blockReason ?? "-"}</td>
                      <td>
                        <Stack direction="horizontal" gap={2}>
                          <Button
                            type="button"
                            size="sm"
                            variant={room.isBlocked ? "outline-success" : "outline-danger"}
                            onClick={() => openBlockModal(room)}
                          >
                            {room.isBlocked ? "Unblock" : "Block"}
                          </Button>
                          {isAdmin ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline-primary"
                              onClick={() => openPricingModal(room)}
                            >
                              Pricing
                            </Button>
                          ) : null}
                        </Stack>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      <Modal show={selectedPricingRoom !== null} onHide={() => setSelectedPricingRoom(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Update Room Pricing</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedPricingRoom ? (
            <Stack gap={3}>
              <div className="text-muted">Room {selectedPricingRoom.roomNumber}</div>
              <Form.Group controlId="pricingPrice">
                <Form.Label>Price / Night (Optional)</Form.Label>
                <Form.Control
                  type="number"
                  min={0.01}
                  step="0.01"
                  value={pricingForm.pricePerNight}
                  onChange={(event) =>
                    setPricingForm((previous) => ({ ...previous, pricePerNight: event.target.value }))
                  }
                />
              </Form.Group>
              <Form.Group controlId="pricingDiscount">
                <Form.Label>Discount %</Form.Label>
                <Form.Control
                  type="number"
                  min={0}
                  max={100}
                  step="0.01"
                  value={pricingForm.discountPercent}
                  onChange={(event) =>
                    setPricingForm((previous) => ({ ...previous, discountPercent: event.target.value }))
                  }
                />
              </Form.Group>
            </Stack>
          ) : null}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setSelectedPricingRoom(null)} disabled={isSubmitting}>
            Close
          </Button>
          <Button variant="primary" onClick={() => void handleUpdatePricing()} disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Pricing"}
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={selectedBlockRoom !== null} onHide={() => setSelectedBlockRoom(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title>{selectedBlockRoom?.isBlocked ? "Unblock Room" : "Block Room"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedBlockRoom ? (
            <Stack gap={3}>
              <div>
                Room <strong>{selectedBlockRoom.roomNumber}</strong>
              </div>
              {!selectedBlockRoom.isBlocked ? (
                <Form.Group controlId="blockReason">
                  <Form.Label>Block Reason</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={blockReason}
                    onChange={(event) => setBlockReason(event.target.value)}
                    placeholder="Maintenance, issue, etc."
                  />
                </Form.Group>
              ) : (
                <Alert variant="info" className="mb-0">
                  This room is blocked. Confirm to unblock it.
                </Alert>
              )}
            </Stack>
          ) : null}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setSelectedBlockRoom(null)} disabled={isSubmitting}>
            Close
          </Button>
          <Button
            variant={selectedBlockRoom?.isBlocked ? "success" : "danger"}
            onClick={() => void handleUpdateBlock()}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Saving..." : selectedBlockRoom?.isBlocked ? "Unblock" : "Block"}
          </Button>
        </Modal.Footer>
      </Modal>
    </Stack>
  );
}
