import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";

/** Blocks the app screens when there is no saved session. */
export default function AuthprotectedRoute({
  children,
}: {
  children: ReactNode;
}) {
  const token = localStorage.getItem("UserToken");

  return token ? <>{children}</> : <Navigate to="/login" replace />;
}
