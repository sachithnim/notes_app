import { Navigate, Outlet } from "react-router-dom";
import { isLoggedIn } from "../../utils/auth";

// Only for logged-in users; everyone else goes to /login.
export const ProtectedRoute = () =>
  isLoggedIn() ? <Outlet /> : <Navigate to="/login" replace />;

// Only for logged-out users (login, sign up); logged-in users go to the dashboard.
export const PublicOnlyRoute = () =>
  isLoggedIn() ? <Navigate to="/dashboard" replace /> : <Outlet />;
