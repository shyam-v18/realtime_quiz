import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ role }) {
    const { user, token } = useAuth();
    const location = useLocation();

    if (!token || !user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }
    if (role && user.role !== role) {
        return <Navigate to="/unauthorized" replace />;
    }
    return <Outlet />;
}