import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "./Loader";

export default function ProtectedRoute({ admin = false }) {
  const { user, loading, demoMode } = useAuth();
  const location = useLocation();
  if (loading) return <Loader label="Checking your secure session…" />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (demoMode && location.pathname !== "/dashboard") return <Navigate to="/dashboard" replace />;
  if (admin && user.role !== "admin") return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
