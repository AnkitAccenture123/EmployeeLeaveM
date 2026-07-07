import React, { useState } from 'react';
import {
    Container,
    Form,
    Button,
    Alert,
    Card,
} from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useApi } from '../hooks/useApi';
import { leaveAPI } from '../services/api';
import { useToast } from '../hooks/useToast';

const ApplyLeavePage = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { execute, loading, error, reset } = useApi();
    const { showToast } = useToast();

    const userId = user?.id ?? user?.userId;

    const [form, setForm] = useState({
        startDate: '',
        endDate: '',
        reason: '',
    });

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        reset?.();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!userId) {
            showToast({
                title: 'Error',
                message: 'User not found',
                type: 'error',
            });
            return;
        }

        if (!form.startDate || !form.endDate) {
            showToast({
                title: 'Validation Error',
                message: 'Please select both start and end dates.',
                type: 'error',
            });
            return;
        }

        const start = new Date(form.startDate);
        const end = new Date(form.endDate);

        if (end < start) {
            showToast({
                title: 'Validation Error',
                message: 'End date must be greater than or equal to start date.',
                type: 'error',
            });
            return;
        }

        const leaveDays =
            Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

        if (leaveDays > 20) {
            showToast({
                title: 'Validation Error',
                message: 'Maximum 20 leave days are allowed per request.',
                type: 'error',
            });
            return;
        }

        try {
            await execute(() =>
                leaveAPI.applyLeave(
                    userId,
                    form.startDate,
                    form.endDate,
                    form.reason
                )
            );

            showToast({
                title: 'Success',
                message: 'Leave applied successfully.',
                type: 'success',
            });

            navigate('/my-leaves');
        } catch (err) {
            const errorMessage =
                err?.response?.data?.message ||
                err?.message ||
                'Failed to apply leave';

            showToast({
                title: 'Error',
                message: errorMessage,
                type: 'error',
            });

            console.error(err);
        }
    };


    return (
        <Container>
            <h2>Apply Leave</h2>

            {error && <Alert variant="danger">{error}</Alert>}

            <Card>
                <Card.Body>
                    <Form onSubmit={handleSubmit}>
                        <Form.Control
                            type="date"
                            name="startDate"
                            value={form.startDate}
                            onChange={handleChange}
                            className="mb-3"
                        />

                        <Form.Control
                            type="date"
                            name="endDate"
                            value={form.endDate}
                            onChange={handleChange}
                            className="mb-3"
                        />

                        <Form.Control
                            as="textarea"
                            name="reason"
                            value={form.reason}
                            onChange={handleChange}
                            className="mb-3"
                        />

                        <Button type="submit" disabled={loading}>
                            {loading ? 'Submitting...' : 'Submit'}
                        </Button>
                    </Form>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default ApplyLeavePage;