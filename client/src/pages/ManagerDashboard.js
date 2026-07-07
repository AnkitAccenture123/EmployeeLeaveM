import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
    Container,
    Row,
    Col,
    Card,
    Spinner,
    Alert,
} from 'react-bootstrap';
import { useApi } from '../hooks/useApi';
import { leaveAPI } from '../services/api';
import DashboardCard from '../components/DashboardCard';

const ManagerDashboard = () => {
    const { execute, loading, error } = useApi();

    const [pendingLeaves, setPendingLeaves] = useState([]);
    const [rejectedLeaves, setRejectedLeaves] = useState([]);
    const [employeeSummary, setEmployeeSummary] = useState([]);
    const [stats, setStats] = useState({
        pending: 0,
        approved: 0,
        rejected: 0,
    });

    const fetchLeaves = useCallback(async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            if (!user?.id) return;

            const response = await execute(() =>
                leaveAPI.getManagerLeaves(user.id)
            );

            const data = response?.data ?? response ?? [];
            const leaves = Array.isArray(data) ? data : [];

            const pending = leaves.filter(
                (l) => l.status === 'Pending'
            );

            const rejected = leaves.filter(
                (l) => l.status === 'Rejected'
            );

            setPendingLeaves(pending);
            setRejectedLeaves(rejected);

            const pendingCount = leaves.filter(
                (l) => l.status === 'Pending'
            ).length;

            const approvedCount = leaves.filter(
                (l) => l.status === 'Approved'
            ).length;

            const rejectedCount = leaves.filter(
                (l) => l.status === 'Rejected'
            ).length;

            setStats({
                pending: pendingCount,
                approved: approvedCount,
                rejected: rejectedCount,
            });

            const summaryMap = new Map();

            leaves.forEach((leave) => {
                const employeeId =
                    leave.employeeId ??
                    leave.userId ??
                    leave.leaveUserId ??
                    leave.employeeID;

                const employeeName =
                    leave.employeeName ??
                    leave.fullName ??
                    'Unknown';

                if (!summaryMap.has(employeeId)) {
                    summaryMap.set(employeeId, {
                        employeeId,
                        employeeName,
                        totalLeaves: 0,
                        pendingLeaves: 0,
                        approvedLeaves: 0,
                        rejectedLeaves: 0,
                        totalDays: 0,
                    });
                }

                const item = summaryMap.get(employeeId);

                item.totalLeaves += 1;
                item.totalDays += Number(leave.duration || 0);

                if (leave.status === 'Pending') item.pendingLeaves += 1;
                if (leave.status === 'Approved') item.approvedLeaves += 1;
                if (leave.status === 'Rejected') item.rejectedLeaves += 1;
            });

            const summaryList = Array.from(summaryMap.values()).sort((a, b) =>
                a.employeeName.localeCompare(b.employeeName)
            );

            setEmployeeSummary(summaryList);
        } catch (err) {
            console.error('Error fetching leaves:', err);

            setPendingLeaves([]);
            setRejectedLeaves([]);
            setEmployeeSummary([]);
            setStats({
                pending: 0,
                approved: 0,
                rejected: 0,
            });
        }
    }, [execute]);

    useEffect(() => {
        fetchLeaves();
    }, [fetchLeaves]);

    const totalRequests =
        stats.pending + stats.approved + stats.rejected;

    const formatDate = (date) =>
        date ? new Date(date).toLocaleDateString() : '-';

    return (
        <Container className="page-container">
            <Row className="mb-4">
                <Col>
                    <h1>Manager Dashboard</h1>
                    <p className="text-muted">
                        Manage leave requests from your team
                    </p>
                </Col>
            </Row>

            {error && <Alert variant="danger">{error}</Alert>}

            {loading ? (
                <div className="text-center">
                    <Spinner animation="border" />
                </div>
            ) : (
                <>
                    <Row className="mb-4">
                        <Col md={3}>
                            <DashboardCard
                                title="Pending Requests"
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

                        <Col md={3}>
                            <DashboardCard
                                title="Total Requests"
                                value={totalRequests}
                            />
                        </Col>
                    </Row>

                    <Row className="mb-4">
                        <Col>
                            <Card>
                                <Card.Header>Team Leave Summary</Card.Header>
                                <Card.Body>
                                    {employeeSummary.length === 0 ? (
                                        <Alert variant="info">
                                            No team leave data found.
                                        </Alert>
                                    ) : (
                                        <div className="table-responsive">
                                            <table className="table table-striped">
                                                <thead>
                                                    <tr>
                                                        <th>Employee</th>
                                                        <th>Total Leaves</th>
                                                        <th>Pending</th>
                                                        <th>Approved</th>
                                                        <th>Rejected</th>
                                                        <th>Total Days</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {employeeSummary.map((item) => (
                                                        <tr key={item.employeeId}>
                                                            <td>{item.employeeName}</td>
                                                            <td>{item.totalLeaves}</td>
                                                            <td>{item.pendingLeaves}</td>
                                                            <td>{item.approvedLeaves}</td>
                                                            <td>{item.rejectedLeaves}</td>
                                                            <td>{item.totalDays}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                        <Row className="mb-4">
                            <Col>
                                <Card>
                                    <Card.Header className="d-flex justify-content-between align-items-center">
                                        <span>Pending Requests</span>
                                        <Link to="/approvals" className="btn btn-sm btn-primary">
                                            Go to Approval Page
                                        </Link>
                                    </Card.Header>
                                    <Card.Body>
                                        {pendingLeaves.length === 0 ? (
                                            <Alert variant="info">
                                                No pending leave requests found.
                                            </Alert>
                                        ) : (
                                            <div className="table-responsive">
                                                <table className="table table-striped">
                                                    <thead>
                                                        <tr>
                                                            <th>Employee</th>
                                                            <th>Start Date</th>
                                                            <th>End Date</th>
                                                            <th>Days</th>
                                                            <th>Reason</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {pendingLeaves.map((leave) => (
                                                            <tr key={leave.leaveId ?? leave.id}>
                                                                <td>{leave.employeeName}</td>
                                                                <td>{formatDate(leave.startDate)}</td>
                                                                <td>{formatDate(leave.endDate)}</td>
                                                                <td>{leave.duration}</td>
                                                                <td>{leave.reason}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </Card.Body>
                                </Card>
                            </Col>
                        </Row>

                    <Row>
                        <Col>
                            <Card>
                                <Card.Header>Rejected Requests</Card.Header>
                                <Card.Body>
                                    {rejectedLeaves.length === 0 ? (
                                        <Alert variant="info">
                                            No rejected leave requests found.
                                        </Alert>
                                    ) : (
                                        <div className="table-responsive">
                                            <table className="table table-striped">
                                                <thead>
                                                    <tr>
                                                        <th>Employee</th>
                                                        <th>Start Date</th>
                                                        <th>End Date</th>
                                                        <th>Days</th>
                                                        <th>Reason</th>
                                                        <th>Rejection Reason</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {rejectedLeaves.map((leave) => (
                                                        <tr key={leave.leaveId ?? leave.id}>
                                                            <td>{leave.employeeName}</td>
                                                            <td>{formatDate(leave.startDate)}</td>
                                                            <td>{formatDate(leave.endDate)}</td>
                                                            <td>{leave.duration}</td>
                                                            <td>{leave.reason}</td>
                                                            <td>{leave.rejectionReason || '-'}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                </>
            )}
        </Container>
    );
};

export default ManagerDashboard;