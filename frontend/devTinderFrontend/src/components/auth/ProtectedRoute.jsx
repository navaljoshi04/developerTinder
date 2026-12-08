import { useLocation, Navigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, authLoading } = useAuth();
  console.log("useAuth",useAuth);
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="min-h-screen dt-canvas flex items-center justify-center px-6">
        <div className="dt-surface px-8 py-6 text-center">
          <p className="font-editorial text-2xl text-[#231917]">
            Checking session…
          </p>
          <p className="mt-1 text-xs uppercase tracking-[0.16em] text-[#65564f]">
            DevTinder Workspace
          </p>
        </div>
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}
