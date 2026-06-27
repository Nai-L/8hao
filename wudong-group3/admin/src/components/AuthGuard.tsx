import { Navigate, useLocation } from 'react-router-dom';

function isAuthenticated(): boolean {
  const token = localStorage.getItem('admin_token');
  return !!token;
}

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  if (location.pathname === '/login') {
    return <>{children}</>;
  }

  if (!isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
