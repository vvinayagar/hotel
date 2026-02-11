import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Alert, Badge, Button, Card, Col, Form, Row, Stack } from "react-bootstrap";
import { useSearchParams } from "react-router-dom";
import { getApiErrorMessage, recordBookingPayment } from "../../api/client";
import { selectStaffAccessToken } from "../../store/authSlice";
import { useAppSelector } from "../../store/hooks";
import type { BookingDetails } from "../../types";

function getPaymentStatusVariant(status: string) {
  if (status === "Paid") {
    return { bg: "success", text: undefined as "dark" | undefined };
  }

  if (status === "PartiallyPaid") {
    return { bg: "warning", text: "dark" as const };
  }

  return { bg: "secondary", text: undefined as "dark" | undefined };
}

export function PaymentPage() {
  const [searchParams] = useSearchParams();
  const accessToken = useAppSelector(selectStaffAccessToken);
  const initialBookingId = searchParams.get("bookingId") ?? "";

  const [bookingId, setBookingId] = useState(initialBookingId);
  const [amountPaid, setAmountPaid] = useState("");
  const [loyaltyPointsToRedeem, setLoyaltyPointsToRedeem] = useState("0");
  const [paymentReference, setPaymentReference] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [updatedBooking, setUpdatedBooking] = useState<BookingDetails | null>(null);

  const parsedBookingId = useMemo(() => Number(bookingId), [bookingId]);
  const parsedAmount = useMemo(() => Number(amountPaid), [amountPaid]);
  const parsedLoyaltyPointsToRedeem = useMemo(() => Number(loyaltyPointsToRedeem), [loyaltyPointsToRedeem]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!accessToken) {
      setErrorMessage("Staff session not found. Please sign in again.");
      return;
    }

    if (!Number.isInteger(parsedBookingId) || parsedBookingId <= 0) {
      setErrorMessage("Enter a valid booking ID.");
      return;
    }

    if (!Number.isFinite(parsedAmount) || parsedAmount < 0) {
      setErrorMessage("Enter a valid payment amount.");
      return;
    }

    if (!Number.isFinite(parsedLoyaltyPointsToRedeem) || parsedLoyaltyPointsToRedeem < 0) {
      setErrorMessage("Enter a valid loyalty points redemption value.");
      return;
    }

    if (parsedAmount <= 0 && parsedLoyaltyPointsToRedeem <= 0) {
      setErrorMessage("Provide payment amount or loyalty points to redeem.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const response = await recordBookingPayment(
        parsedBookingId,
        {
          amountPaid: parsedAmount,
          loyaltyPointsToRedeem: parsedLoyaltyPointsToRedeem,
          paymentReference: paymentReference.trim() || undefined,
        },
        accessToken,
      );

      setUpdatedBooking(response);
      setAmountPaid("");
      setLoyaltyPointsToRedeem("0");
      setPaymentReference("");
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
      setUpdatedBooking(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Stack gap={4}>
      <div>
        <h1 className="page-title h3">Payment Simulation</h1>
        <p className="text-muted mb-0">
          Simulate payment by entering booking ID, cash amount, and optional loyalty points redemption.
        </p>
      </div>

      {errorMessage ? <Alert variant="danger">{errorMessage}</Alert> : null}

      <Card className="surface-card">
        <Card.Header className="bg-white fw-semibold">Record Payment</Card.Header>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Row className="g-3">
              <Form.Group as={Col} md={4} controlId="paymentBookingId">
                <Form.Label>Booking ID</Form.Label>
                <Form.Control
                  type="number"
                  min={1}
                  value={bookingId}
                  onChange={(event) => setBookingId(event.target.value)}
                  required
                />
              </Form.Group>
              <Form.Group as={Col} md={4} controlId="paymentAmount">
                <Form.Label>Amount</Form.Label>
                <Form.Control
                  type="number"
                  min={0}
                  step="0.01"
                  value={amountPaid}
                  onChange={(event) => setAmountPaid(event.target.value)}
                />
              </Form.Group>
              <Form.Group as={Col} md={4} controlId="loyaltyPointsToRedeem">
                <Form.Label>Loyalty Points To Redeem</Form.Label>
                <Form.Control
                  type="number"
                  min={0}
                  step="0.01"
                  value={loyaltyPointsToRedeem}
                  onChange={(event) => setLoyaltyPointsToRedeem(event.target.value)}
                />
              </Form.Group>
              <Form.Group as={Col} md={4} controlId="paymentReference">
                <Form.Label>Reference (Optional)</Form.Label>
                <Form.Control
                  value={paymentReference}
                  onChange={(event) => setPaymentReference(event.target.value)}
                  placeholder="PAY-2026-001"
                />
              </Form.Group>
              <Col xs={12}>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Recording..." : "Record Payment"}
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {updatedBooking ? (
        <Card className="surface-card">
          <Card.Header className="bg-white fw-semibold">Updated Booking</Card.Header>
          <Card.Body>
            <Row className="g-3">
              <Col md={4}>
                <div className="small text-muted">Booking</div>
                <div className="fw-semibold">#{updatedBooking.bookingId}</div>
              </Col>
              <Col md={4}>
                <div className="small text-muted">Customer</div>
                <div className="fw-semibold">{updatedBooking.customerName}</div>
              </Col>
              <Col md={4}>
                <div className="small text-muted">Room</div>
                <div className="fw-semibold">{updatedBooking.roomNumber}</div>
              </Col>
              <Col md={4}>
                <div className="small text-muted">Payment Status</div>
                <Badge
                  bg={getPaymentStatusVariant(updatedBooking.paymentStatus).bg}
                  text={getPaymentStatusVariant(updatedBooking.paymentStatus).text}
                >
                  {updatedBooking.paymentStatus}
                </Badge>
              </Col>
              <Col md={4}>
                <div className="small text-muted">Amount Paid</div>
                <div className="fw-semibold">${updatedBooking.amountPaid}</div>
              </Col>
              <Col md={4}>
                <div className="small text-muted">Total Amount</div>
                <div className="fw-semibold">${updatedBooking.totalAmount}</div>
              </Col>
              <Col md={4}>
                <div className="small text-muted">Points Redeemed</div>
                <div className="fw-semibold">{updatedBooking.loyaltyPointsRedeemed}</div>
              </Col>
              <Col md={4}>
                <div className="small text-muted">Points Earned (Booking)</div>
                <div className="fw-semibold">{updatedBooking.loyaltyPointsEarned}</div>
              </Col>
              <Col md={4}>
                <div className="small text-muted">Customer Loyalty Points</div>
                <div className="fw-semibold">{updatedBooking.loyaltyPoints}</div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      ) : null}
    </Stack>
  );
}
