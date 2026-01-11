import { Navigate } from 'react-router-dom';
import { useAppSelector } from '../hooks/useStore';
import { ReactNode } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
  requireAdmin?: boolean;
}

const ProtectedRoute = ({ children, requireAdmin = false }: ProtectedRouteProps) => {
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const { user } = useAppSelector((state) => state.auth);

  // 未登录，重定向到登录页
  if (!isAuthenticated) {
    return <Navigate to="/admin-login" replace />;
  }

  // 需要管理员权限但用户不是管理员
  if (requireAdmin && user?.role !== 'ADMIN') {
    return <Navigate to="/admin-login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
