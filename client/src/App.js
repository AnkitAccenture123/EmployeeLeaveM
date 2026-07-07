import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ToastContainer from './components/ToastContainer';
import NavBar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';


import LoginPage from './pages/LoginPage';
import EmployeeDashboard from './pages/EmployeeDashboard';
import ApplyLeavePage from './pages/ApplyLeavePage';
import MyLeavesPage from './pages/MyLeavesPage';
import ManagerDashboard from './pages/ManagerDashboard';
import LeaveApprovalPage from './pages/LeaveApprovalPage';

import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';


function App() {
    return (
        <Router>
            <ToastProvider>
                <AuthProvider>
                    <div className="d-flex flex-column min-vh-100">
                        <NavBar />
                        <main className="flex-grow-1 py-4">
                            <Routes>
                              
                                <Route path="/login" element={<LoginPage />} />

                           
                                <Route
                                    path="/dashboard"
                                    element={
                                        <PrivateRoute requiredRole="Employee">
                                            <EmployeeDashboard />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/employee-dashboard"
                                    element={
                                        <PrivateRoute requiredRole="Employee">
                                            <EmployeeDashboard />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/apply-leave"
                                    element={
                                        <PrivateRoute requiredRole="Employee">
                                            <ApplyLeavePage />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/my-leaves"
                                    element={
                                        <PrivateRoute requiredRole="Employee">
                                            <MyLeavesPage />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/leave-history"
                                    element={
                                        <PrivateRoute requiredRole="Employee">
                                            <MyLeavesPage />
                                        </PrivateRoute>
                                    }
                                />

                                {/* Manager Routes */}
                                <Route
                                    path="/manager-dashboard"
                                    element={
                                        <PrivateRoute requiredRole="Manager">
                                            <ManagerDashboard />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/approvals"
                                    element={
                                        <PrivateRoute requiredRole="Manager">
                                            <LeaveApprovalPage />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/manager-approval"
                                    element={
                                        <PrivateRoute requiredRole="Manager">
                                            <LeaveApprovalPage />
                                        </PrivateRoute>
                                    }
                                />

                                {/* Redirect to appropriate dashboard based on role */}
                                <Route path="/" element={<Navigate to="/login" replace />} />
                                <Route path="*" element={<Navigate to="/login" replace />} />
                            </Routes>
                        </main>
                    </div>
                    <ToastContainer />
                </AuthProvider>
            </ToastProvider>
        </Router>
    );
}

export default App;
