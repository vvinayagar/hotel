import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Alert, Badge, Button, Card, Col, Form, Row, Stack, Table } from "react-bootstrap";
import {
  getApiErrorMessage,
  getLoyaltyCustomers,
  lookupCustomerByIdentification,
} from "../api/client";
import {
  selectStaffAccessToken,
  selectStaffIsAuthenticated,
} from "../store/authSlice";
import { useAppSelector } from "../store/hooks";
import type { CustomerLookup, LoyaltyCustomer } from "../types";

function getLoyaltyStatus(customer: CustomerLookup): {
  label: string;
  variant: "success" | "warning" | "secondary";
  text?: "dark";
} {
  if (customer.isLoyaltyMember) {
    return { label: "Loyalty Active", variant: "success" };
  }

  if (customer.isLoyaltyPending) {
    return { label: "Loyalty Pending", variant: "warning", text: "dark" };
  }

  return { label: "No Loyalty", variant: "secondary" };
}

export function LoyaltyPage() {
  const isStaffAuthenticated = useAppSelector(selectStaffIsAuthenticated);
  const accessToken = useAppSelector(selectStaffAccessToken);

  const canViewAllMembers = isStaffAuthenticated;

  const [customers, setCustomers] = useState<LoyaltyCustomer[]>([]);
  const [isLoadingMembers, setIsLoadingMembers] = useState(false);
  const [membersErrorMessage, setMembersErrorMessage] = useState<string | null>(null);

  const [identificationNo, setIdentificationNo] = useState("");
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupErrorMessage, setLookupErrorMessage] = useState<string | null>(null);
  const [lookupCustomer, setLookupCustomer] = useState<CustomerLookup | null>(null);

  useEffect(() => {
    if (!canViewAllMembers) {
      setCustomers([]);
      setIsLoadingMembers(false);
      setMembersErrorMessage(null);
      return;
    }

    const loadMembers = async () => {
      setIsLoadingMembers(true);
      try {
        const response = await getLoyaltyCustomers(accessToken ?? undefined);
        setCustomers(response);
        setMembersErrorMessage(null);
      } catch (error) {
        setMembersErrorMessage(getApiErrorMessage(error));
      } finally {
        setIsLoadingMembers(false);
      }
    };

    void loadMembers();
  }, [accessToken, canViewAllMembers]);

  const handleLookup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!identificationNo.trim()) {
      setLookupErrorMessage("Identification number is required.");
      setLookupCustomer(null);
      return;
    }

    setIsLookingUp(true);
    setLookupErrorMessage(null);
    try {
      const response = await lookupCustomerByIdentification(identificationNo.trim());
      if (!response) {
        setLookupCustomer(null);
        setLookupErrorMessage("Customer not found for the provided identification number.");
        return;
      }

      setLookupCustomer(response);
    } catch (error) {
      setLookupCustomer(null);
      setLookupErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsLookingUp(false);
    }
  };

  return (
    <Stack gap={4}>
      <div>
        <h1 className="page-title h3">Loyalty Program Portal</h1>
        {canViewAllMembers ? (
          <p className="text-muted mb-0">
            Active members identified by Identification No and ranked by loyalty points.
          </p>
        ) : (
          <p className="text-muted mb-0">
            Enter your Identification No to view your own loyalty details and points.
          </p>
        )}
      </div>

      {canViewAllMembers ? (
        <>
          {membersErrorMessage ? <Alert variant="danger">{membersErrorMessage}</Alert> : null}
          {isLoadingMembers ? <Alert variant="info">Loading loyalty members...</Alert> : null}

          <Card className="surface-card">
            <Card.Body className="p-0">
              <Table striped responsive className="align-middle mb-0">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Identification No</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Loyalty Approved At</th>
                    <th>Points</th>
                    <th>Total Bookings</th>
                    <th>Lifetime Value</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-4 text-muted">
                        No loyalty members found.
                      </td>
                    </tr>
                  ) : (
                    customers.map((customer) => (
                      <tr key={customer.customerId}>
                        <td className="fw-semibold">{customer.fullName}</td>
                        <td>{customer.identificationNo}</td>
                        <td>{customer.email}</td>
                        <td>{customer.phone}</td>
                        <td>
                          {customer.membershipApprovedAtUtc
                            ? new Date(customer.membershipApprovedAtUtc).toLocaleDateString()
                            : "-"}
                        </td>
                        <td>{customer.loyaltyPoints}</td>
                        <td>{customer.totalBookings}</td>
                        <td>${customer.lifetimeValue}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </>
      ) : (
        <>
          <Card className="surface-card">
            <Card.Header className="bg-white fw-semibold">Find Your Loyalty Details</Card.Header>
            <Card.Body>
              <Form onSubmit={handleLookup}>
                <Row className="g-3 align-items-end">
                  <Form.Group as={Col} md={6} controlId="loyaltyIdentificationNo">
                    <Form.Label>Identification No</Form.Label>
                    <Form.Control
                      value={identificationNo}
                      onChange={(event) => setIdentificationNo(event.target.value)}
                      placeholder="Enter your identification number"
                    />
                  </Form.Group>
                  <Col md="auto">
                    <Button type="submit" disabled={isLookingUp}>
                      {isLookingUp ? "Searching..." : "Search"}
                    </Button>
                  </Col>
                </Row>
              </Form>
            </Card.Body>
          </Card>

          {lookupErrorMessage ? <Alert variant="danger">{lookupErrorMessage}</Alert> : null}

          {lookupCustomer ? (
            <Card className="surface-card">
              <Card.Header className="bg-white fw-semibold">Your Loyalty Details</Card.Header>
              <Card.Body>
                <Row className="g-3">
                  <Col md={6}>
                    <div className="small text-muted">Full Name</div>
                    <div className="fw-semibold">{lookupCustomer.fullName}</div>
                  </Col>
                  <Col md={6}>
                    <div className="small text-muted">Identification No</div>
                    <div className="fw-semibold">{lookupCustomer.identificationNo}</div>
                  </Col>
                  <Col md={6}>
                    <div className="small text-muted">Email</div>
                    <div className="fw-semibold">{lookupCustomer.email}</div>
                  </Col>
                  <Col md={6}>
                    <div className="small text-muted">Phone</div>
                    <div className="fw-semibold">{lookupCustomer.phone}</div>
                  </Col>
                  <Col md={6}>
                    <div className="small text-muted">Loyalty Status</div>
                    <Badge
                      bg={getLoyaltyStatus(lookupCustomer).variant}
                      text={getLoyaltyStatus(lookupCustomer).text}
                    >
                      {getLoyaltyStatus(lookupCustomer).label}
                    </Badge>
                  </Col>
                  <Col md={6}>
                    <div className="small text-muted">Loyalty Points</div>
                    <div className="fw-semibold">{lookupCustomer.loyaltyPoints}</div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          ) : null}
        </>
      )}
    </Stack>
  );
}
