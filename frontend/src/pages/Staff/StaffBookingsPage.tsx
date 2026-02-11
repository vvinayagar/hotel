import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Alert, Badge, Button, Card, Col, Form, Modal, Row, Stack, Table } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { cancelBooking, getApiErrorMessage, getBookings, searchBookings } from "../../api/client";
import { selectStaffAccessToken } from "../../store/authSlice";
import { useAppSelector } from "../../store/hooks";
import type { BookingListItem } from "../../types";

const BOOKING_SOURCES = ["", "Website", "Phone", "ThirdParty", "FrontDesk"];

const getToday = () => new Date().toISOString().slice(0, 10);

const getDaysAgo = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 10);
};

function getBookingStatusVariant(status: string) {
  return status === "Confirmed" ? "success" : "secondary";
}

function getPaymentStatusVariant(status: string) {
  if (status === "Paid") {
    return "success";
  }

  if (status === "PartiallyPaid") {
    return "warning";
  }

  return "secondary";
}

export function StaffBookingsPage() {
  const navigate = useNavigate();
  const accessToken = useAppSelector(selectStaffAccessToken);
  const [fromDate, setFromDate] = useState(getDaysAgo(30));
  const [toDate, setToDate] = useState(getToday());
  const [phone, setPhone] = useState("");
  const [identificationNo, setIdentificationNo] = useState("");
  const [source, setSource] = useState("");
  const [bookings, setBookings] = useState<BookingListItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedCancelBooking, setSelectedCancelBooking] = useState<BookingListItem | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);

  const hasSearchFilters = useMemo(
    () => Boolean(phone.trim() || identificationNo.trim() || source),
    [phone, identificationNo, source],
  );

  const loadByDateRange = useCallback(async () => {
    if (!accessToken) {
      setErrorMessage("Staff session not found. Please sign in again.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const results = await getBookings(accessToken, {
        from: fromDate || undefined,
        to: toDate || undefined,
        source: source || undefined,
      });
      setBookings(results);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
      setBookings([]);
    } finally {
      setIsLoading(false);
    }
  }, [accessToken, fromDate, toDate, source]);

  useEffect(() => {
    void loadByDateRange();
  }, [loadByDateRange]);

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!accessToken) {
      setErrorMessage("Staff session not found. Please sign in again.");
      return;
    }

    if (!hasSearchFilters) {
      await loadByDateRange();
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const results = await searchBookings(accessToken, {
        phone: phone.trim() || undefined,
        identificationNo: identificationNo.trim() || undefined,
        source: source || undefined,
      });
      setBookings(results);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
      setBookings([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!selectedCancelBooking || !accessToken) {
      return;
    }

    setIsCancelling(true);
    setErrorMessage(null);
    try {
      await cancelBooking(selectedCancelBooking.bookingId, cancelReason.trim() || undefined, accessToken);
      setSelectedCancelBooking(null);
      setCancelReason("");
      await loadByDateRange();
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <Stack gap={4}>
      <div>
        <h1 className="page-title h3">Booking Management</h1>
        <p className="text-muted mb-0">
          Filter bookings by mobile number, identification number, and source (staff/channel) to verify booking status.
        </p>
      </div>

      {errorMessage ? <Alert variant="danger">{errorMessage}</Alert> : null}

      <Card className="surface-card">
        <Card.Header className="bg-white fw-semibold">Search Bookings</Card.Header>
        <Card.Body>
          <Form onSubmit={handleSearch}>
            <Row className="g-3">
              <Form.Group as={Col} md={3} controlId="filterPhone">
                <Form.Label>Mobile Number</Form.Label>
                <Form.Control
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="e.g. +1-202-555"
                />
              </Form.Group>
              <Form.Group as={Col} md={3} controlId="filterIdentification">
                <Form.Label>Identification No</Form.Label>
                <Form.Control
                  value={identificationNo}
                  onChange={(event) => setIdentificationNo(event.target.value)}
                  placeholder="e.g. ID-AJ-1001"
                />
              </Form.Group>
              <Form.Group as={Col} md={3} controlId="filterSource">
                <Form.Label>Source (Staff / Channel)</Form.Label>
                <Form.Select value={source} onChange={(event) => setSource(event.target.value)}>
                  {BOOKING_SOURCES.map((item) => (
                    <option key={item || "all"} value={item}>
                      {item || "All"}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={3} controlId="fromDate">
                <Form.Label>From</Form.Label>
                <Form.Control type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} />
              </Form.Group>
              <Form.Group as={Col} md={3} controlId="toDate">
                <Form.Label>To</Form.Label>
                <Form.Control type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} />
              </Form.Group>
              <Col xs={12} className="d-flex flex-wrap gap-2">
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? "Searching..." : "Search"}
                </Button>
                <Button
                  type="button"
                  variant="outline-primary"
                  onClick={() => {
                    setPhone("");
                    setIdentificationNo("");
                    void loadByDateRange();
                  }}
                  disabled={isLoading}
                >
                  Load By Date
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      <Card className="surface-card">
        <Card.Header className="bg-white fw-semibold">Bookings</Card.Header>
        <Card.Body className="p-0">
          {isLoading ? (
            <Alert variant="info" className="m-3 mb-0">
              Loading bookings...
            </Alert>
          ) : (
            <Table responsive className="mb-0 align-middle">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>Room</th>
                  <th>Dates</th>
                  <th>Source</th>
                  <th>Booking</th>
                  <th>Payment</th>
                  <th>Amount</th>
                  <th>Points Redeemed</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="text-center py-4 text-muted">
                      No bookings found.
                    </td>
                  </tr>
                ) : (
                  bookings.map((booking) => (
                    <tr key={booking.bookingId}>
                      <td>#{booking.bookingId}</td>
                      <td>
                        <div className="fw-semibold">{booking.customerName}</div>
                        <div className="small text-muted">{booking.customerEmail}</div>
                      </td>
                      <td>
                        <div>{booking.customerPhone}</div>
                        <div className="small text-muted">{booking.customerIdentificationNo}</div>
                      </td>
                      <td>
                        <div>{booking.roomNumber}</div>
                        <div className="small text-muted">{booking.roomCategory}</div>
                      </td>
                      <td>
                        {booking.checkInDate} to {booking.checkOutDate}
                      </td>
                      <td>{booking.source}</td>
                      <td>
                        <Badge bg={getBookingStatusVariant(booking.status)}>{booking.status}</Badge>
                      </td>
                      <td>
                        <Badge bg={getPaymentStatusVariant(booking.paymentStatus)} text={booking.paymentStatus === "PartiallyPaid" ? "dark" : undefined}>
                          {booking.paymentStatus}
                        </Badge>
                      </td>
                      <td>
                        <div>${booking.amountPaid}</div>
                        <div className="small text-muted">of ${booking.totalAmount}</div>
                      </td>
                      <td>{booking.loyaltyPointsRedeemed}</td>
                      <td>
                        <Stack direction="horizontal" gap={2}>
                          <Button
                            size="sm"
                            variant="outline-primary"
                            onClick={() => navigate(`/staff/payments?bookingId=${booking.bookingId}`)}
                          >
                            Pay
                          </Button>
                          {booking.status === "Confirmed" ? (
                            <Button
                              size="sm"
                              variant="outline-danger"
                              onClick={() => {
                                setSelectedCancelBooking(booking);
                                setCancelReason("");
                              }}
                            >
                              Cancel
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

      <Modal show={selectedCancelBooking !== null} onHide={() => setSelectedCancelBooking(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Cancel Booking</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedCancelBooking ? (
            <>
              <p className="mb-3">
                Cancel booking <strong>#{selectedCancelBooking.bookingId}</strong> for {selectedCancelBooking.customerName}?
              </p>
              <Form.Group controlId="cancelReason">
                <Form.Label>Reason</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={cancelReason}
                  onChange={(event) => setCancelReason(event.target.value)}
                  placeholder="Optional reason"
                />
              </Form.Group>
            </>
          ) : null}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setSelectedCancelBooking(null)} disabled={isCancelling}>
            Close
          </Button>
          <Button variant="danger" onClick={() => void handleCancelBooking()} disabled={isCancelling}>
            {isCancelling ? "Cancelling..." : "Confirm Cancel"}
          </Button>
        </Modal.Footer>
      </Modal>
    </Stack>
  );
}
