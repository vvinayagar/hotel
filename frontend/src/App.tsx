import { Button, Container, Nav, Navbar } from "react-bootstrap";
import {
  BrowserRouter,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { BookingPage } from "./pages/Client/BookingPage";
import { LoyaltyPage } from "./pages/LoyaltyPage";
import { AdminStaffPage } from "./pages/Staff/AdminStaffPage";
import { PaymentPage } from "./pages/Staff/PaymentPage";
import { RoomManagementPage } from "./pages/Staff/RoomManagementPage";
import { StaffBookingsPage } from "./pages/Staff/StaffBookingsPage";
import { StaffDashboardPage } from "./pages/Staff/StaffDashboardPage";
import { StaffLoginPage } from "./pages/Staff/StaffLoginPage";
import { StaffLoyaltyPage } from "./pages/Staff/StaffLoyaltyPage";
import {
  clearStaffSession,
  selectStaffIsAdmin,
  selectStaffIsAuthenticated,
  selectStaffRole,
  selectStaffUsername,
} from "./store/authSlice";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import { clearStaffAuthSession } from "./store/staffAuthStorage";

function StaffProtectedRoute() {
  const isAuthenticated = useAppSelector(selectStaffIsAuthenticated);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/staff/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

function AdminProtectedRoute() {
  const isAuthenticated = useAppSelector(selectStaffIsAuthenticated);
  const isAdmin = useAppSelector(selectStaffIsAdmin);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/staff/login" replace state={{ from: location }} />;
  }

  if (!isAdmin) {
    return <Navigate to="/staff/home" replace />;
  }

  return <Outlet />;
}

function AppLayout() {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const isStaffAuthenticated = useAppSelector(selectStaffIsAuthenticated);
  const staffUsername = useAppSelector(selectStaffUsername);
  const staffRole = useAppSelector(selectStaffRole);
  const isAdmin = useAppSelector(selectStaffIsAdmin);

  const isBookingActive = location.pathname.startsWith("/booking");
  const isStaffActive = location.pathname.startsWith("/staff");
  const isLoyaltyActive = location.pathname.startsWith("/loyalty");

  const handleStaffLogout = () => {
    dispatch(clearStaffSession());
    clearStaffAuthSession();
  };

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Navbar bg="primary" variant="dark" expand="md" className="shadow-sm">
        <Container className="py-2">
          <Navbar.Brand as={NavLink} to="/booking/home">
            Finago Hotel Booking
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="main-navbar" />
          <Navbar.Collapse id="main-navbar" className="justify-content-between">
            <Nav className="flex-wrap">
              <Nav.Link as={NavLink} to="/booking/home" className={isBookingActive ? "active" : undefined}>
                Booking
              </Nav.Link>

              {!isStaffAuthenticated ? (
                <Nav.Link as={NavLink} to="/staff/login" className={isStaffActive ? "active" : undefined}>
                  Staff Login
                </Nav.Link>
              ) : (
                <>
                  <Nav.Link as={NavLink} to="/staff/home" className={location.pathname === "/staff/home" ? "active" : undefined}>
                    Dashboard
                  </Nav.Link>
                  <Nav.Link as={NavLink} to="/staff/bookings" className={location.pathname.startsWith("/staff/bookings") ? "active" : undefined}>
                    Bookings
                  </Nav.Link>
                  <Nav.Link as={NavLink} to="/staff/rooms" className={location.pathname.startsWith("/staff/rooms") ? "active" : undefined}>
                    Rooms
                  </Nav.Link>
                  <Nav.Link as={NavLink} to="/staff/payments" className={location.pathname.startsWith("/staff/payments") ? "active" : undefined}>
                    Payments
                  </Nav.Link>
                  <Nav.Link as={NavLink} to="/staff/loyalty" className={location.pathname.startsWith("/staff/loyalty") || location.pathname.startsWith("/staff/membership") ? "active" : undefined}>
                    Loyalty Approval
                  </Nav.Link>
                  {isAdmin ? (
                    <Nav.Link
                      as={NavLink}
                      to="/staff/admin/users"
                      className={location.pathname.startsWith("/staff/admin/users") ? "active" : undefined}
                    >
                      Staff Users
                    </Nav.Link>
                  ) : null}
                </>
              )}

              <Nav.Link as={NavLink} to="/loyalty" className={isLoyaltyActive ? "active" : undefined}>
                Loyalty
              </Nav.Link>
            </Nav>

            {isStaffAuthenticated ? (
              <Button variant="outline-light" size="sm" onClick={handleStaffLogout}>
                Sign out {staffUsername ? `(${staffUsername}${staffRole ? ` - ${staffRole}` : ""})` : ""}
              </Button>
            ) : null}
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <main className="flex-grow-1">
        <Container className="py-4">
          <Routes>
            <Route path="/" element={<Navigate to="/booking/home" replace />} />
            <Route path="/booking/home" element={<BookingPage />} />
            <Route path="/staff/login" element={<StaffLoginPage />} />

            <Route element={<StaffProtectedRoute />}>
              <Route path="/staff/home" element={<StaffDashboardPage />} />
              <Route path="/staff/bookings" element={<StaffBookingsPage />} />
              <Route path="/staff/rooms" element={<RoomManagementPage />} />
              <Route path="/staff/payments" element={<PaymentPage />} />
              <Route path="/staff/loyalty" element={<StaffLoyaltyPage />} />
              <Route path="/staff/membership" element={<Navigate to="/staff/loyalty" replace />} />
            </Route>

            <Route element={<AdminProtectedRoute />}>
              <Route path="/staff/admin/users" element={<AdminStaffPage />} />
            </Route>

            <Route path="/loyalty" element={<LoyaltyPage />} />
            <Route path="*" element={<Navigate to="/booking/home" replace />} />
          </Routes>
        </Container>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;
