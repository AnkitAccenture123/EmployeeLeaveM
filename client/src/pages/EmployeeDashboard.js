import React, { useState, useEffect, useCallback } from 'react';
import {
    Container,
    Row,
    Col,
    Card,
    Button,
    Spinner,
    Alert,
} from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useApi } from '../hooks/useApi';
import { leaveAPI } from '../services/api';
import DashboardCard from '../components/DashboardCard';

const EmployeeDashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { execute, loading, error } = useApi();

    const [leaves, setLeaves] = useState([]);
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
    });

    const userId = user?.id ?? user?.userId;

    const calculateStats = (leaveData) => {
        setStats({
            total: leaveData.length,
            pending: leaveData.filter((l) => l.status === 'Pending').length,
            approved: leaveData.filter((l) => l.status === 'Approved').length,
            rejected: leaveData.filter((l) => l.status === 'Rejected').length,
        });
    };

    const fetchLeaves = useCallback(async () => {
        try {
            if (!userId) return;

            const response = await execute(() =>
                leaveAPI.getUserLeaves(userId)
            );

            const data = response?.data ?? response ?? [];
            const safeData = Array.isArray(data) ? data : [];

            setLeaves(safeData);
            calculateStats(safeData);
        } catch (err) {
            console.error('Failed to fetch leaves:', err);

            setLeaves([]);

            setStats({
                total: 0,
                pending: 0,
                approved: 0,
                rejected: 0,
            });
        }
    }, [userId, execute]);

    useEffect(() => {
        fetchLeaves();
    }, [fetchLeaves]);

    const formatDate = (date) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString();
    };

    return (
        <Container className="page-container">
            <Row className="mb-4">
                <Col>
                    <h1 className="page-title">
                        Welcome, {user?.fullName || user?.username}!
                    </h1>

                    <p className="text-muted">
                        Manage your leave requests efficiently
                    </p>
                </Col>
            </Row>

            {error && (
                <Row className="mb-4">
                    <Col>
                        <Alert variant="danger">
                            {error}
                        </Alert>
                    </Col>
                </Row>
            )}

            {loading ? (
                <Row className="justify-content-center">
                    <Col className="text-center">
                        <Spinner animation="border" />
                        <p className="mt-2">
                            Loading your leave data...
                        </p>
                    </Col>
                </Row>
            ) : (
                <>
                    <Row className="mb-5">
                        <Col md={3}>
                            <DashboardCard
                                title="Total Leaves"
                                value={stats.total}
                            />
                        </Col>

                        <Col md={3}>
                            <DashboardCard
                                title="Pending"
                                value={stats.pending}
                            />
                        </Col>

                        <Col md={3}>
                            <DashboardCard
                                title="Approved"
                                value={stats.approved}
                            />
                        </Col>

                        <Col md={3}>
                            <DashboardCard
                                title="Rejected"
                                value={stats.rejected}
                            />
                        </Col>
                    </Row>

                    <Row className="mb-3">
                        <Col>
                            <h3>Quick Actions</h3>
                        </Col>
                    </Row>

                    <Row>
                        <Col md={4}>
                            <Card className="text-center p-3">
                                <Card.Body>
                                    <Card.Title>
                                        Apply Leave
                                    </Card.Title>

                                    <Button
                                        onClick={() =>
                                            navigate('/apply-leave')
                                        }
                                    >
                                        Apply
                                    </Button>
                                </Card.Body>
                            </Card>
                        </Col>

                        <Col md={4}>
                            <Card className="text-center p-3">
                                <Card.Body>
                                    <Card.Title>
                                        My Leaves
                                    </Card.Title>

                                    <Button
                                        variant="outline-primary"
                                        onClick={() =>
                                            navigate('/my-leaves')
                                        }
                                    >
                                        View
                                    </Button>
                                </Card.Body>
                            </Card>
                        </Col>

                        <Col md={4}>
                            <Card className="text-center p-3">
                                <Card.Body>
                                    <Card.Title>
                                        Policies
                                    </Card.Title>

                                    <Button
                                        disabled
                                        variant="secondary"
                                    >
                                        Info
                                    </Button>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>

                    {leaves.length > 0 && (
                        <Row className="mt-5">
                            <Col>
                                <h3>Recent Leaves</h3>

                                <Card>
                                    <Card.Body>
                                        <div className="table-responsive">
                                            <table className="table table-striped">
                                                <thead>
                                                    <tr>
                                                        <th>From</th>
                                                        <th>To</th>
                                                        <th>Status</th>
                                                        <th>Days</th>
                                                        <th>
                                                            Rejection Reason
                                                        </th>
                                                    </tr>
                                                </thead>

                                                <tbody>
                                                    {leaves
                                                        .slice(0, 5)
                                                        .map((leave) => (
                                                            <tr
                                                                key={
                                                                    leave.leaveId ??
                                                                    leave.id
                                                                }
                                                            >
                                                                <td>
                                                                    {formatDate(
                                                                        leave.startDate
                                                                    )}
                                                                </td>

                                                                <td>
                                                                    {formatDate(
                                                                        leave.endDate
                                                                    )}
                                                                </td>

                                                                <td>
                                                                    {leave.status}
                                                                </td>

                                                                <td>
                                                                    {leave.duration}
                                                                </td>

                                                                <td>
                                                                    {leave.status ===
                                                                        'Rejected'
                                                                        ? leave.rejectionReason ||
                                                                        '-'
                                                                        : '-'}
                                                                </td>
                                                            </tr>
                                                        ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        </Row>
                    )}
                </>
            )}
        </Container>
    );
};

export default EmployeeDashboard;