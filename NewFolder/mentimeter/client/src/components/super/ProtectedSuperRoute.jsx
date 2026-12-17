import { Navigate } from 'react-router-dom';
import { useSuperAuth } from '../../context/SuperAuthContext';
import Loader from '../shared/Loader';

export default function ProtectedSuperRoute({ children }) {
  const { superAdmin, loading } = useSuperAuth();
  if (loading) return <Loader fullscreen />;
  if (!superAdmin) return <Navigate to="/super/login" replace />;
  return children;
}
