import { useAuth } from '../contexts/AuthContext';
import Login from '../components/Login';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  return user ? children : <Login />;
}