import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { isVerifiedStudent, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-zinc-500">
        Checking workspace access...
      </div>
    );
  }

  if (!isVerifiedStudent) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}