import React from 'react';
import { Table, Badge, Button } from 'react-bootstrap';

/**
 * LeaveTable Component
 * Reusable table to display leave requests
 */
const LeaveTable = ({
    leaves = [],
    onApprove,
    onReject,
    showActions = false,
}) => {
    const getStatusBadge = (status) => {
        let variant = 'secondary';

        switch ((status || '').toLowerCase()) {
            case 'approved':
                variant = 'success';
                break;
            case 'pending':
                variant = 'warning';
                break;
            case 'rejected':
                variant = 'danger';
                break;
            default:
                variant = 'secondary';
        }

        return <Badge bg={variant}>{status || 'N/A'}</Badge>;
    };

    const formatDate = (date) => {
        if (!date) return 'N/A';

        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    if (!leaves.length) {
        return (
            <div className="alert alert-info text-center">
                No leave requests found.
            </div>
        );
    }

    return (
        <div className="table-responsive">
            <Table striped hover>
                <thead>
                    <tr>
                        {showActions && <th>Employee</th>}
                        <th>Start Date</th>
                        <th>End Date</th>
                        <th>Reason</th>
                        <th>Status</th>
                        {showActions && <th>Actions</th>}
                    </tr>
                </thead>

                <tbody>
                    {leaves.map((leave) => {
                        const id = leave.leaveId ?? leave.id;

                        return (
                            <tr key={id}>
                                {showActions && (
                                    <td>
                                        {leave.user?.fullName ||
                                            leave.employeeName ||
                                            'N/A'}
                                    </td>
                                )}

                                <td>{formatDate(leave.startDate)}</td>
                                <td>{formatDate(leave.endDate)}</td>
                                <td>{leave.reason || 'N/A'}</td>
                                <td>{getStatusBadge(leave.status)}</td>

                                {showActions && (
                                    <td>
                                        {(leave.status || '').toLowerCase() === 'pending' ? (
                                            <>
                                                <Button
                                                    size="sm"
                                                    variant="success"
                                                    className="me-2"
                                                    onClick={() => onApprove?.(id)}
                                                >
                                                    Approve
                                                </Button>

                                                <Button
                                                    size="sm"
                                                    variant="danger"
                                                    onClick={() => onReject?.(id)}
                                                >
                                                    Reject
                                                </Button>
                                            </>
                                        ) : (
                                            <span className="text-muted">—</span>
                                        )}
                                    </td>
                                )}
                            </tr>
                        );
                    })}
                </tbody>
            </Table>
        </div>
    );
};

export default LeaveTable;