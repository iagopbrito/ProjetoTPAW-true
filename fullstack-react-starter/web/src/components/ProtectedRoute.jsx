import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Bloqueia rotas para usuários não autenticados
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="center">Carregando...</p>;
  return user ? children : <Navigate to="/login" replace />;
}
