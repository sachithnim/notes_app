import { Navigate, Outlet } from "react-router-dom";
import { isLoggedIn } from "../../utils/auth";

export const ProtectedRoute = () =>
  isLoggedIn() ? <Outlet /> : <Navigate to="/login" replace />;

export const PublicOnlyRoute = () =>
  isLoggedIn() ? <Navigate to="/dashboard" replace /> : <Outlet />;
