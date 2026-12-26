
import { Navigate, Outlet } from "react-router-dom";

function isTokenValid() {
  const token = localStorage.getItem("token");

  if (!token) {
    return false;
  }

  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
    );

    if (!payload.exp) {
      return false;
    }

    return payload.exp * 1000 > Date.now();

  } catch (error) {
    return false;
  }
}

function ProtectedRoute() {
  if (!isTokenValid()) {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");

    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
