import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Alert, Badge, Button, Card, Col, Form, Row, Stack, Table } from "react-bootstrap";
import {
  approveMembership,
  getApiErrorMessage,
  getMembershipByIdentification,
  getPendingMembershipRequests,
} from "../../api/client";
import { selectStaffAccessToken } from "../../store/authSlice";
import { useAppSelector } from "../../store/hooks";
import type { CustomerMembership } from "../../types";

const LOYALTY_FEE = 20;

function getLoyaltyStatus(customer: CustomerMembership): string {
  if (customer.isLoyaltyMember) {
    return "Loyalty Active";
  }

  if (customer.isMembershipApprovalPending) {
    return "Loyalty Pending Approval";
  }

  return "No Loyalty";
}

function getLoyaltyVariant(customer: CustomerMembership): "success" | "warning" | "secondary" {
  if (customer.isLoyaltyMember) {
    return "success";
  }

  if (customer.isMembershipApprovalPending) {
    return "warning";
  }

  return "secondary";
}

export function StaffLoyaltyPage() {
  const accessToken = useAppSelector(selectStaffAccessToken);
  const [identificationNo, setIdentificationNo] = useState("");
  const [amountPaid, setAmountPaid] = useState(String(LOYALTY_FEE));
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerMembership | null>(null);
  const [pendingRequests, setPendingRequests] = useState<CustomerMembership[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadPendingRequests = useCallback(async () => {
    if (!accessToken) {
      setErrorMessage("Staff session not found. Please sign in again.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const response = await getPendingMembershipRequests(accessToken);
      setPendingRequests(response);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
      setPendingRequests([]);
    } finally {
      setIsLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    void loadPendingRequests();
  }, [loadPendingRequests]);

  const handleLookup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!accessToken) {
      setErrorMessage("Staff session not found. Please sign in again.");
      return;
    }

    if (!identificationNo.trim()) {
      setErrorMessage("Identification number is required.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const customer = await getMembershipByIdentification(identificationNo.trim(), accessToken);
      setSelectedCustomer(customer);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
      setSelectedCustomer(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (idNo: string) => {
    if (!accessToken) {
      setErrorMessage("Staff session not found. Please sign in again.");
      return;
    }

    const parsedAmount = Number(amountPaid);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setErrorMessage("Enter a valid payment amount.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const approved = await approveMembership(
        {
          identificationNo: idNo,
          amountPaid: parsedAmount,
        },
        accessToken,
      );

      setSelectedCustomer(approved);
      setSuccessMessage(`Loyalty approved for ${approved.fullName} (${approved.identificationNo}).`);
      await loadPendingRequests();
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Stack gap={4}>
      <div>
        <h1 className="page-title h3">Loyalty Approval</h1>
        <p className="text-muted mb-0">
          Loyalty is based on Identification No. Staff can approve Loyalty after receiving payment 20.
        </p>
      </div>

      {errorMessage ? <Alert variant="danger">{errorMessage}</Alert> : null}
      {successMessage ? <Alert variant="success">{successMessage}</Alert> : null}

      <Card className="surface-card">
        <Card.Header className="bg-white fw-semibold">Lookup By Identification Number</Card.Header>
        <Card.Body>
          <Form onSubmit={handleLookup}>
            <Row className="g-3 align-items-end">
              <Form.Group as={Col} md={5} controlId="loyaltyIdentificationNo">
                <Form.Label>Identification No</Form.Label>
                <Form.Control
                  value={identificationNo}
                  onChange={(event) => setIdentificationNo(event.target.value)}
                  placeholder="Enter identification number"
                  required
                />
              </Form.Group>
              <Form.Group as={Col} md={3} controlId="loyaltyAmount">
                <Form.Label>Payment Amount</Form.Label>
                <Form.Control
                  type="number"
                  min={0.01}
                  step="0.01"
                  value={amountPaid}
                  onChange={(event) => setAmountPaid(event.target.value)}
                />
              </Form.Group>
              <Col md={4} className="d-flex gap-2">
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? "Checking..." : "Check Status"}
                </Button>
                <Button
                  type="button"
                  variant="success"
                  onClick={() => void handleApprove(identificationNo.trim())}
                  disabled={isSubmitting || !identificationNo.trim()}
                >
                  {isSubmitting ? "Approving..." : "Approve Loyalty"}
                </Button>
              </Col>
            </Row>
          </Form>

          {selectedCustomer ? (
            <Card className="mt-3 border-0 bg-light-subtle">
              <Card.Body>
                <Row className="g-2">
                  <Col md={4}>
                    <div className="small text-muted">Customer</div>
                    <div className="fw-semibold">{selectedCustomer.fullName}</div>
                  </Col>
                  <Col md={4}>
                    <div className="small text-muted">Identification</div>
                    <div className="fw-semibold">{selectedCustomer.identificationNo}</div>
                  </Col>
                  <Col md={4}>
                    <div className="small text-muted">Status</div>
                    <Badge bg={getLoyaltyVariant(selectedCustomer)} text={selectedCustomer.isMembershipApprovalPending ? "dark" : undefined}>
                      {getLoyaltyStatus(selectedCustomer)}
                    </Badge>
                  </Col>
                  <Col md={4}>
                    <div className="small text-muted">Loyalty Fee Paid</div>
                    <div className="fw-semibold">${selectedCustomer.membershipFeePaid}</div>
                  </Col>
                  <Col md={8}>
                    <div className="small text-muted">Approved At</div>
                    <div className="fw-semibold">
                      {selectedCustomer.membershipApprovedAtUtc
                        ? new Date(selectedCustomer.membershipApprovedAtUtc).toLocaleString()
                        : "-"}
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          ) : null}
        </Card.Body>
      </Card>

      <Card className="surface-card">
        <Card.Header className="bg-white fw-semibold">Pending Loyalty Requests</Card.Header>
        <Card.Body className="p-0">
          {isLoading ? (
            <Alert variant="info" className="m-3 mb-0">
              Loading pending loyalty requests...
            </Alert>
          ) : (
            <Table responsive className="mb-0 align-middle">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Identification No</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {pendingRequests.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-4 text-muted">
                      No pending Loyalty requests.
                    </td>
                  </tr>
                ) : (
                  pendingRequests.map((customer) => (
                    <tr key={customer.customerId}>
                      <td className="fw-semibold">{customer.fullName}</td>
                      <td>{customer.identificationNo}</td>
                      <td>{customer.email}</td>
                      <td>{customer.phone}</td>
                      <td>
                        <Button
                          size="sm"
                          variant="success"
                          onClick={() => {
                            setIdentificationNo(customer.identificationNo);
                            void handleApprove(customer.identificationNo);
                          }}
                          disabled={isSubmitting}
                        >
                          Approve (20)
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </Stack>
  );
}
