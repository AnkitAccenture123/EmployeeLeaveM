import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from './LoadingSpinner';


const PrivateRoute = ({ children, requiredRole = null }) => {
    const { isAuthenticated, user, loading } = useAuth();
    if (loading) {
        return <LoadingSpinner />;
    }


    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }


    if (requiredRole && user?.role !== requiredRole) {
        return <Navigate to="/login" replace />;
    }

    // Authorized
    return children;
};

export default PrivateRoute;