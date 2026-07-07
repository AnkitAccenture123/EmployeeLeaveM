import React, { useState, useEffect } from 'react';
import {
    Container,
    Row,
    Col,
    Form,
    Button,
    Alert,
    Spinner,
    Card
} from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useApi } from '../hooks/useApi';
import { login as authLogin } from '../services/authService';

const LoginPage = () => {
    const navigate = useNavigate();
    const { login, isAuthenticated, user } = useAuth();
    const { execute, loading, error, reset } = useApi();

    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });

    const [validationError, setValidationError] = useState('');

    useEffect(() => {
        if (isAuthenticated && user) {
            navigate(
                user.role === 'Manager'
                    ? '/manager-dashboard'
                    : '/dashboard',
                { replace: true }
            );
        }
    }, [isAuthenticated, user, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        setValidationError('');

        if (reset) {
            reset();
        }
    };

    const validateForm = () => {
        if (!formData.username.trim()) {
            setValidationError('Username is required');
            return false;
        }

        if (!formData.password.trim()) {
            setValidationError('Password is required');
            return false;
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setValidationError('');

        if (!validateForm()) return;

        try {
            const result = await execute(() =>
                authLogin(
                    formData.username.trim(),
                    formData.password
                )
            );

            const userData = result?.user;
            const token = result?.token;

            if (!userData?.id || !token) {
                setValidationError('Invalid response from server');
                return;
            }

            login(userData, token);

            navigate(
                userData.role === 'Manager'
                    ? '/manager-dashboard'
                    : '/dashboard',
                { replace: true }
            );
        }
        catch (err) {
            console.error('Login failed:', err);
            // useApi already handles API errors
        }
    };

    return (
        <Container>
            <Row
                className="justify-content-center align-items-center"
                style={{ minHeight: '100vh' }}
            >
                <Col md={6} lg={4}>
                    <Card className="shadow">
                        <Card.Body className="p-4">

                            <h2 className="text-center mb-3">
                                Leave Management
                            </h2>

                            <p className="text-center text-muted">
                                Login to continue
                            </p>

                            {validationError && (
                                <Alert variant="danger">
                                    {validationError}
                                </Alert>
                            )}

                            {error && (
                                <Alert variant="danger">
                                    {error}
                                </Alert>
                            )}

                            <Form onSubmit={handleSubmit}>
                                <Form.Group className="mb-3">
                                    <Form.Label>
                                        Username
                                    </Form.Label>

                                    <Form.Control
                                        type="text"
                                        name="username"
                                        value={formData.username}
                                        onChange={handleChange}
                                        placeholder="Enter username"
                                        disabled={loading}
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>
                                        Password
                                    </Form.Label>

                                    <Form.Control
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Enter password"
                                        disabled={loading}
                                    />
                                </Form.Group>

                                <Button
                                    type="submit"
                                    className="w-100"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <Spinner
                                                animation="border"
                                                size="sm"
                                                className="me-2"
                                            />
                                            Signing In...
                                        </>
                                    ) : (
                                        'Sign In'
                                    )}
                                </Button>
                            </Form>

                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default LoginPage;