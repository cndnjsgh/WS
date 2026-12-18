import { Navigate } from "react-router-dom";
import { useAuth } from './auth-context';
import type { ReactNode } from "react";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { me, loading } = useAuth();
  if (loading) return null;
  return me ? children : <Navigate to="/login" replace />;
}