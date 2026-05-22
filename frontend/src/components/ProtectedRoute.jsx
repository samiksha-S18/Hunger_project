import { Navigate, useLocation } from "react-router-dom";
import Spinner from "./ui/Spinner";
import { useAuth } from "../context/AuthContext";
import { roleHome } from "../utils/constants";

export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner label="Checking session" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles?.length && !roles.includes(user.role)) {
    return <Navigate to={roleHome[user.role] || "/login"} replace />;
  }

  return children;
}
