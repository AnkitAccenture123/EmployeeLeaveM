import React, { useState, useEffect, useCallback } from 'react';
import {
    Container,
    Card,
    Button,
    Spinner,
    Alert,
    Modal,
    Form,
} from 'react-bootstrap';
import { useAuth } from '../hooks/useAuth';
import { useApi } from '../hooks/useApi';
import { leaveAPI } from '../services/api';
import { useToast } from '../hooks/useToast';

const LeaveApprovalPage = () => {
    const { user } = useAuth();
    const { execute, loading, error } = useApi();
    const { showToast } = useToast();

    const [leaves, setLeaves] = useState([]);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [selectedLeaveId, setSelectedLeaveId] = useState(null);
    const [rejectionReason, setRejectionReason] = useState('');

    const managerId = user?.id ?? user?.userId;

    const fetchPendingLeaves = useCallback(async () => {
        if (!managerId) return;

        try {
            const response = await execute(() =>
                leaveAPI.getPendingLeavesByManager(managerId)
            );

            const data = response?.data ?? response ?? [];
            setLeaves(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
            setLeaves([]);
        }
    }, [managerId, execute]);

    useEffect(() => {
        fetchPendingLeaves();
    }, [fetchPendingLeaves]);

    const handleApprove = async (leaveId) => {
        try {
            await execute(() => leaveAPI.approveLeave(leaveId, managerId));

            setLeaves((prev) => prev.filter((l) => (l.leaveId ?? l.id) !== leaveId));

            showToast({
                title: 'Success',
                message: 'Leave approved',
                type: 'success',
            });
        } catch (err) {
            showToast({
                title: 'Error',
                message: err?.message || 'Approval failed',
                type: 'error',
            });
        }
    };

    const handleConfirmReject = async () => {
        if (!selectedLeaveId || !rejectionReason.trim()) return;

        try {
            await execute(() =>
                leaveAPI.rejectLeave(selectedLeaveId, managerId, rejectionReason)
            );

            setLeaves((prev) =>
                prev.filter((l) => (l.leaveId ?? l.id) !== selectedLeaveId)
            );

            setShowRejectModal(false);
            setSelectedLeaveId(null);
            setRejectionReason('');

            showToast({
                title: 'Success',
                message: 'Leave rejected',
                type: 'success',
            });
        } catch (err) {
            showToast({
                title: 'Error',
                message: err?.message || 'Rejection failed',
                type: 'error',
            });
        }
    };

    const formatDate = (date) =>
        date ? new Date(date).toLocaleDateString() : '-';

    return (
        <Container className="page-container">
            <h2>Leave Approvals</h2>

            {error && <Alert variant="danger">{error}</Alert>}

            {loading ? (
                <Spinner animation="border" />
            ) : leaves.length === 0 ? (
                <Alert>No pending requests</Alert>
            ) : (
                <Card>
                    <Card.Body>
                        <div className="table-responsive">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Employee</th>
                                        <th>Start</th>
                                        <th>End</th>
                                        <th>Reason</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {leaves.map((l) => {
                                        const id = l.leaveId ?? l.id;

                                        return (
                                            <tr key={id}>
                                                <td>{l.employeeName}</td>
                                                <td>{formatDate(l.startDate)}</td>
                                                <td>{formatDate(l.endDate)}</td>
                                                <td>{l.reason}</td>
                                                <td>
                                                    <Button
                                                        onClick={() => handleApprove(id)}
                                                        disabled={!id}
                                                    >
                                                        Approve
                                                    </Button>

                                                    <Button
                                                        className="ms-2"
                                                        variant="danger"
                                                        onClick={() => {
                                                            setSelectedLeaveId(id);
                                                            setShowRejectModal(true);
                                                        }}
                                                        disabled={!id}
                                                    >
                                                        Reject
                                                    </Button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </Card.Body>
                </Card>
            )}

            <Modal show={showRejectModal} onHide={() => setShowRejectModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Reject Leave</Modal.Title>
                </Modal.Header>

                <Modal.Body>
                    <Form.Control
                        as="textarea"
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="Reason"
                    />
                </Modal.Body>

                <Modal.Footer>
                    <Button onClick={() => setShowRejectModal(false)}>
                        Cancel
                    </Button>

                    <Button variant="danger" onClick={handleConfirmReject}>
                        Reject
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default LeaveApprovalPage;