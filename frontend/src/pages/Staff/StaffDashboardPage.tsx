import { useCallback, useEffect, useState } from "react";
import { Alert, Badge, Button, Card, Col, Form, ListGroup, Row, Stack, Table } from "react-bootstrap";
import { getApiErrorMessage, getRoomHistory, getStaffDashboard } from "../../api/client";
import { selectStaffAccessToken } from "../../store/authSlice";
import { useAppSelector } from "../../store/hooks";
import type { RoomHistoryItem, StaffDashboard } from "../../types";

const getToday = () => new Date().toISOString().slice(0, 10);

function getStatusVariant(status: string) {
  if (status === "Occupied") {
    return "danger";
  }

  if (status === "Blocked") {
    return "secondary";
  }

  return "success";
}

export function StaffDashboardPage() {
  const accessToken = useAppSelector(selectStaffAccessToken);
  const [date, setDate] = useState(getToday());
  const [dashboard, setDashboard] = useState<StaffDashboard | null>(null);
  const [history, setHistory] = useState<RoomHistoryItem[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadDashboard = useCallback(
    async (silent = false) => {
      if (!silent) {
        setIsLoading(true);
      }

      try {
        if (!accessToken) {
          setDashboard(null);
          setErrorMessage("Staff session not found. Please sign in again.");
          return;
        }

        const response = await getStaffDashboard(date, accessToken);
        setDashboard(response);
        setErrorMessage(null);
      } catch (error) {
        setErrorMessage(getApiErrorMessage(error));
      } finally {
        if (!silent) {
          setIsLoading(false);
        }
      }
    },
    [date, accessToken],
  );

  useEffect(() => {
    void loadDashboard();
    const refreshTimer = window.setInterval(() => {
      void loadDashboard(true);
    }, 15000);

    return () => {
      window.clearInterval(refreshTimer);
    };
  }, [loadDashboard]);

  const loadHistory = async (roomId: number) => {
    if (!accessToken) {
      setErrorMessage("Staff session not found. Please sign in again.");
      setHistory([]);
      return;
    }

    setHistoryLoading(true);
    setSelectedRoomId(roomId);
    try {
      const response = await getRoomHistory(roomId, accessToken);
      setHistory(response);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  return (
    <Stack gap={4}>
      <Row className="g-3 align-items-end justify-content-between">
        <Col>
          <h1 className="page-title h3">Staff Dashboard</h1>
          <p className="text-muted mb-0">Room status, occupancy, bookings, and room history timeline.</p>
        </Col>
        <Col md="auto">
          <Form.Group controlId="dashboardDate">
            <Form.Label>Date</Form.Label>
            <Form.Control type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </Form.Group>
        </Col>
      </Row>

      {errorMessage ? <Alert variant="danger">{errorMessage}</Alert> : null}

      {isLoading && !dashboard ? (
        <Alert variant="info">Loading dashboard...</Alert>
      ) : dashboard ? (
        <>
          <Row className="g-3">
            <Col md={2} xs={6}>
              <Card className="stat-card">
                <Card.Body>
                  <div className="text-muted small">Total Rooms</div>
                  <div className="fs-4 fw-bold">{dashboard.totalRooms}</div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={2} xs={6}>
              <Card className="stat-card">
                <Card.Body>
                  <div className="text-muted small">Occupied</div>
                  <div className="fs-4 fw-bold text-danger">{dashboard.occupiedRooms}</div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={2} xs={6}>
              <Card className="stat-card">
                <Card.Body>
                  <div className="text-muted small">Available</div>
                  <div className="fs-4 fw-bold text-success">{dashboard.availableRooms}</div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={2} xs={6}>
              <Card className="stat-card">
                <Card.Body>
                  <div className="text-muted small">Blocked</div>
                  <div className="fs-4 fw-bold text-secondary">{dashboard.blockedRooms}</div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={2} xs={6}>
              <Card className="stat-card">
                <Card.Body>
                  <div className="text-muted small">Occupancy</div>
                  <div className="fs-4 fw-bold">{dashboard.occupancyRate}%</div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={2} xs={6}>
              <Card className="stat-card">
                <Card.Body>
                  <div className="text-muted small">Check-ins</div>
                  <div className="fs-4 fw-bold">{dashboard.checkInsToday}</div>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          <Row className="g-3">
            <Col lg={8}>
              <Card className="surface-card">
                <Card.Header className="bg-white fw-semibold">Room Status</Card.Header>
                <Card.Body className="p-0">
                  <Table responsive hover className="mb-0 align-middle">
                    <thead>
                      <tr>
                        <th>Room</th>
                        <th>Category</th>
                        <th>Status</th>
                        <th>Guest</th>
                        <th>Dates</th>
                        <th>Block Reason</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboard.rooms.map((room) => (
                        <tr key={room.roomId}>
                          <td>{room.roomNumber}</td>
                          <td>{room.category}</td>
                          <td>
                            <Badge bg={getStatusVariant(room.status)}>{room.status}</Badge>
                          </td>
                          <td>{room.guestName ?? "-"}</td>
                          <td>
                            {room.checkInDate && room.checkOutDate
                              ? `${room.checkInDate} -> ${room.checkOutDate}`
                              : "-"}
                          </td>
                          <td>{room.blockReason ?? "-"}</td>
                          <td>
                            <Button
                              type="button"
                              variant="outline-primary"
                              size="sm"
                              onClick={() => void loadHistory(room.roomId)}
                            >
                              History
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>

            <Col lg={4}>
              <Stack gap={3}>
                <Card className="surface-card">
                  <Card.Header className="bg-white fw-semibold">Recent Bookings</Card.Header>
                  <Card.Body className="p-0">
                    <ListGroup variant="flush">
                      {dashboard.recentBookings.map((booking) => (
                        <ListGroup.Item key={booking.bookingId}>
                          <div className="fw-semibold">
                            #{booking.bookingId} - Room {booking.roomNumber}
                          </div>
                          <div className="small text-muted">{booking.customerName}</div>
                          <div className="small">{booking.checkInDate} to {booking.checkOutDate}</div>
                          <div className="small">
                            <Badge bg={booking.status === "Confirmed" ? "success" : "secondary"}>
                              {booking.status}
                            </Badge>
                            <span className="ms-2">Payment: {booking.paymentStatus}</span>
                          </div>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  </Card.Body>
                </Card>

                <Card className="surface-card">
                  <Card.Header className="bg-white fw-semibold">Recent Audit Events</Card.Header>
                  <Card.Body className="p-0">
                    <ListGroup variant="flush">
                      {dashboard.recentAuditEvents.map((event, index) => (
                        <ListGroup.Item key={`${event.occurredAtUtc}-${index}`}>
                          <div className="fw-semibold">{event.eventType}</div>
                          <div className="small">{event.details}</div>
                          <div className="small text-muted">{new Date(event.occurredAtUtc).toLocaleString()}</div>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  </Card.Body>
                </Card>
              </Stack>
            </Col>
          </Row>

          {selectedRoomId !== null ? (
            <Card className="surface-card">
              <Card.Header className="bg-white fw-semibold">Room {selectedRoomId} History</Card.Header>
              <Card.Body>
                {historyLoading ? (
                  <p className="text-muted mb-0">Loading history...</p>
                ) : history.length === 0 ? (
                  <p className="text-muted mb-0">No history available for this room.</p>
                ) : (
                  <Table responsive size="sm" className="mb-0">
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>Event</th>
                        <th>Details</th>
                        <th>Customer</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((entry, index) => (
                        <tr key={`${entry.occurredAtUtc}-${index}`}>
                          <td>{new Date(entry.occurredAtUtc).toLocaleString()}</td>
                          <td>{entry.eventType}</td>
                          <td>{entry.details}</td>
                          <td>{entry.customerName ?? "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </Card.Body>
            </Card>
          ) : null}
        </>
      ) : null}
    </Stack>
  );
}
