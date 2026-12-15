
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLE_HOME = {
    admin: "/admin",
    user: "/dashboard",
};

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
    const { isAuthenticated, user, isLoading } = useAuth();
    if (isLoading) {
        return null; // or a loading spinner
    }
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
       return <Navigate to={ROLE_HOME[user.role] || "/login"} replace />;
    }

    return children;
};

export default ProtectedRoute;
