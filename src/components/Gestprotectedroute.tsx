import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";

/** Keeps a signed-in user away from the login / register screens. */
export function GestprotectedRoute({ children }: { children: ReactNode }) {
  const token = localStorage.getItem("UserToken");

  return !token ? <>{children}</> : <Navigate to="/" replace />;
}
