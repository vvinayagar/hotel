import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Alert, Badge, Button, Card, Col, Form, Row, Stack, Table } from "react-bootstrap";
import { createStaffUser, getApiErrorMessage, getStaffUsers } from "../../api/client";
import { selectStaffAccessToken } from "../../store/authSlice";
import { useAppSelector } from "../../store/hooks";
import type { StaffUser } from "../../types";

interface StaffFormState {
  username: string;
  password: string;
  isActive: boolean;
}

const initialStaffForm: StaffFormState = {
  username: "",
  password: "",
  isActive: true,
};

export function AdminStaffPage() {
  const accessToken = useAppSelector(selectStaffAccessToken);
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [form, setForm] = useState<StaffFormState>(initialStaffForm);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    if (!accessToken) {
      setErrorMessage("Staff session not found. Please sign in again.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const response = await getStaffUsers(accessToken);
      setUsers(response);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!accessToken) {
      setErrorMessage("Staff session not found. Please sign in again.");
      return;
    }

    if (!form.username.trim() || !form.password.trim()) {
      setErrorMessage("Username and password are required.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      await createStaffUser(
        {
          username: form.username.trim(),
          password: form.password,
          isActive: form.isActive,
        },
        accessToken,
      );

      setForm(initialStaffForm);
      setSuccessMessage("Staff user created.");
      await loadUsers();
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Stack gap={4}>
      <div>
        <h1 className="page-title h3">Staff User Management (Admin)</h1>
        <p className="text-muted mb-0">Create new staff accounts and review existing users.</p>
      </div>

      {errorMessage ? <Alert variant="danger">{errorMessage}</Alert> : null}
      {successMessage ? <Alert variant="success">{successMessage}</Alert> : null}

      <Card className="surface-card">
        <Card.Header className="bg-white fw-semibold">Add Staff User</Card.Header>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Row className="g-3">
              <Form.Group as={Col} md={4} controlId="newStaffUsername">
                <Form.Label>Username</Form.Label>
                <Form.Control
                  value={form.username}
                  onChange={(event) => setForm((previous) => ({ ...previous, username: event.target.value }))}
                  required
                />
              </Form.Group>
              <Form.Group as={Col} md={4} controlId="newStaffPassword">
                <Form.Label>Password</Form.Label>
                <Form.Control
                  type="password"
                  value={form.password}
                  onChange={(event) => setForm((previous) => ({ ...previous, password: event.target.value }))}
                  required
                />
              </Form.Group>
              <Form.Group as={Col} md={2} className="d-flex align-items-end" controlId="newStaffActive">
                <Form.Check
                  label="Active"
                  checked={form.isActive}
                  onChange={(event) => setForm((previous) => ({ ...previous, isActive: event.target.checked }))}
                />
              </Form.Group>
              <Col md={2} className="d-grid align-self-end">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : "Add Staff"}
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      <Card className="surface-card">
        <Card.Header className="bg-white fw-semibold">Staff Users</Card.Header>
        <Card.Body className="p-0">
          {isLoading ? (
            <Alert variant="info" className="m-3 mb-0">
              Loading staff users...
            </Alert>
          ) : (
            <Table responsive className="mb-0 align-middle">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-4 text-muted">
                      No staff users found.
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id}>
                      <td>{user.id}</td>
                      <td className="fw-semibold">{user.username}</td>
                      <td>{user.role}</td>
                      <td>
                        <Badge bg={user.isActive ? "success" : "secondary"}>{user.isActive ? "Active" : "Inactive"}</Badge>
                      </td>
                      <td>{new Date(user.createdAtUtc).toLocaleString()}</td>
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
