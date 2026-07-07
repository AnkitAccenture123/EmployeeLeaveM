import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from './LoadingSpinner';


const ProtectedRoute = ({ children, requiredRole = null }) => {
    const { isAuthenticated, user, loading } = useAuth();

    if (loading) {
        return <LoadingSpinner />;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (requiredRole) {
        const userRole = (user?.role || '').toLowerCase();
        const neededRole = requiredRole.toLowerCase();

        if (userRole !== neededRole) {
            return <Navigate to="/login" replace />;
        }
    }

    return children;
};

export default ProtectedRoute;