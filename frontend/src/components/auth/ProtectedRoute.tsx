
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

interface ProtectedRouteProps {
  children: ReactNode;
}

function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Oturum kontrolü tamamlanmadan yönlendirme yapma.
  if (loading) {
    return <p role="status">Yükleniyor...</p>;
  }

  // Giriş yapılmamışsa giriş sayfasına gönder.
  if (!user) {
    return (
      <Navigate
        to="/giris"
        replace
        state={{ from: location }}
      />
    );
  }

  return <>{children}</>;
}

export default ProtectedRoute;
