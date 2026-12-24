import { useUser } from '@/app/context/useUser';
import { Navigate } from 'react-router-dom';

export default function AdminRoute({ children, role = 'admin' }) {
  const { user } = useUser();
  if (user?.role !== role) return <Navigate to="/dashboardpanel" replace />;
  return children;
}
