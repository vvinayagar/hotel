import { useState } from "react";
import type { FormEvent } from "react";
import { Alert, Button, Card, Col, Form, Row, Stack } from "react-bootstrap";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { getApiErrorMessage, loginStaff } from "../../api/client";
import { selectStaffIsAuthenticated, setStaffSession } from "../../store/authSlice";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { saveStaffAuthSession } from "../../store/staffAuthStorage";

interface StaffRouteState {
  from?: {
    pathname?: string;
  };
}

export function StaffLoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAppSelector(selectStaffIsAuthenticated);
  const [username, setUsername] = useState("staff");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const locationState = location.state as StaffRouteState | null;
  const requestedPath = locationState?.from?.pathname;
  const redirectTo = requestedPath && requestedPath !== "/staff/login" ? requestedPath : "/staff/home";

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!username.trim() || !password.trim()) {
      setErrorMessage("Username and password are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await loginStaff({
        username: username.trim(),
        password: password.trim(),
      });

      const session = {
        accessToken: response.accessToken,
        username: response.username,
        role: response.role,
        expiresAtUtc: response.expiresAtUtc,
      };

      dispatch(setStaffSession(session));
      saveStaffAuthSession(session);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Row className="justify-content-center">
      <Col lg={5} md={7}>
        <Card className="surface-card">
          <Card.Body className="p-4">
            <h1 className="page-title h4">Staff / Admin Login</h1>
            <p className="text-muted mb-4">Sign in with staff or admin credentials to manage operations.</p>

            {errorMessage ? <Alert variant="danger">{errorMessage}</Alert> : null}

            <Form onSubmit={handleSubmit}>
              <Stack gap={3}>
                <Form.Group controlId="staffUsername">
                  <Form.Label>Username</Form.Label>
                  <Form.Control
                    autoComplete="username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                  />
                </Form.Group>
                <Form.Group controlId="staffPassword">
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </Form.Group>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Signing in..." : "Sign In"}
                </Button>
              </Stack>
            </Form>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
}
