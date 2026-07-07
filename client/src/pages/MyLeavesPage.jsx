import React, { useState, useEffect, useMemo } from 'react';
import {
    Container,
    Row,
    Col,
    Card,
    Spinner,
    Alert,
} from 'react-bootstrap';
import { useAuth } from '../hooks/useAuth';
import { useApi } from '../hooks/useApi';
import { leaveAPI } from '../services/api';
import LeaveTable from '../components/LeaveTable';

const MyLeavesPage = () => {
    const { user } = useAuth();
    const { execute, loading, error } = useApi();

    const [leaves, setLeaves] = useState([]);

    useEffect(() => {
        const fetchLeaves = async () => {
            try {
                if (!user?.id) return;

                const response = await execute(() =>
                    leaveAPI.getUserLeaves(user.id)
                );

                const data = response?.data ?? response ?? [];
                setLeaves(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error('Failed to fetch leaves:', err);
                setLeaves([]);
            }
        };

        fetchLeaves();
    }, [user, execute]);

    const stats = useMemo(() => {
        return {
            total: leaves.length,
            pending: leaves.filter((l) => l.status === 'Pending').length,
            approved: leaves.filter((l) => l.status === 'Approved').length,
            rejected: leaves.filter((l) => l.status === 'Rejected').length,
        };
    }, [leaves]);

    return (
        <Container fluid className="py-4">
            <Row className="mb-4">
                <Col>
                    <h2>My Leave Requests</h2>
                    <p className="text-muted">
                        View all your leave requests and status
                    </p>
                </Col>
            </Row>

            {error && (
                <Row className="mb-3">
                    <Col>
                        <Alert variant="danger">{error}</Alert>
                    </Col>
                </Row>
            )}

            <Row className="mb-4">
                <Col md={3}>
                    <Card>
                        <Card.Body className="text-center">
                            <h6>Total Requests</h6>
                            <h3>{stats.total}</h3>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={3}>
                    <Card>
                        <Card.Body className="text-center">
                            <h6 className="text-warning">Pending</h6>
                            <h3 className="text-warning">{stats.pending}</h3>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={3}>
                    <Card>
                        <Card.Body className="text-center">
                            <h6 className="text-success">Approved</h6>
                            <h3 className="text-success">{stats.approved}</h3>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={3}>
                    <Card>
                        <Card.Body className="text-center">
                            <h6 className="text-danger">Rejected</h6>
                            <h3 className="text-danger">{stats.rejected}</h3>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Row>
                <Col>
                    <Card>
                        <Card.Body>
                            {loading ? (
                                <div className="text-center p-5">
                                    <Spinner animation="border" />
                                    <div className="mt-2">
                                        Loading leave history...
                                    </div>
                                </div>
                            ) : (
                                <LeaveTable
                                    leaves={leaves}
                                    showActions={false}
                                />
                            )}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default MyLeavesPage;