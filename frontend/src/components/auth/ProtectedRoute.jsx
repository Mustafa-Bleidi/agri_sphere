import React from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';

/** `roles` lists who may open the page. */
function ProtectedRoute({ roles, children }) {
    const { isAuthenticated, role } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    if (!roles.includes(role)) {
        return <Navigate to="/" replace />;
    }

    return children;
}

export default ProtectedRoute;
