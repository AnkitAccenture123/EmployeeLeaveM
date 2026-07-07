import React from 'react';
import { Navbar, Nav, Container } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const NavBar = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated, logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const role = (user?.role || '').toLowerCase();

    return (
        <Navbar bg="dark" expand="lg" sticky="top" variant="dark">
            <Container>
                <Navbar.Brand
                    as={Link}
                    to={
                        isAuthenticated
                            ? role === 'manager'
                                ? '/manager-dashboard'
                                : '/dashboard'
                            : '/login'
                    }
                >
                    <strong>Leave Management</strong>
                </Navbar.Brand>

                <Navbar.Toggle aria-controls="basic-navbar-nav" />

                <Navbar.Collapse id="basic-navbar-nav">
                    {isAuthenticated ? (
                        <Nav className="ms-auto align-items-center">
                            {role === 'employee' && (
                                <>
                                    <Nav.Link as={Link} to="/dashboard">
                                        Dashboard
                                    </Nav.Link>

                                    <Nav.Link as={Link} to="/apply-leave">
                                        Apply Leave
                                    </Nav.Link>

                                    <Nav.Link as={Link} to="/my-leaves">
                                        Leave History
                                    </Nav.Link>
                                </>
                            )}

                            {role === 'manager' && (
                                <>
                                    <Nav.Link as={Link} to="/manager-dashboard">
                                        Dashboard
                                    </Nav.Link>

                                    <Nav.Link as={Link} to="/approvals">
                                        Approvals
                                    </Nav.Link>
                                </>
                            )}

                            <span className="ms-3 text-light">
                                {user?.fullName || user?.username}
                            </span>

                            <Nav.Link
                                onClick={handleLogout}
                                className="ms-2"
                                style={{ cursor: 'pointer' }}
                            >
                                Logout
                            </Nav.Link>
                        </Nav>
                    ) : (
                        <Nav className="ms-auto">
                            <Nav.Link as={Link} to="/login">
                                Login
                            </Nav.Link>
                        </Nav>
                    )}
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
};

export default NavBar;