import { leaveAPI } from './api';

/**
 * =========================
 * LEAVE SERVICE LAYER
 * =========================
 */

/**
 * Apply leave (Employee)
 */
export const applyLeave = async (userId, startDate, endDate, reason) => {
    try {
        const { data } = await leaveAPI.applyLeave(
            userId,
            startDate,
            endDate,
            reason
        );
        return data;
    } catch (error) {
        console.error('applyLeave error:', error);
        throw error;
    }
};

/**
 * Get leaves for logged-in employee
 */
export const getUserLeaves = async (userId) => {
    try {
        const { data } = await leaveAPI.getUserLeaves(userId);
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error('getUserLeaves error:', error);
        throw error;
    }
};

/**
 * Get pending leaves for a manager
 */
export const getPendingLeavesByManager = async (managerId) => {
    try {
        const { data } = await leaveAPI.getPendingLeavesByManager(managerId);
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error('getPendingLeavesByManager error:', error);
        throw error;
    }
};

/**
 * Get manager team leave summary
 * Returns one row per employee under that manager
 */
export const getManagerTeamSummary = async (managerId) => {
    try {
        const { data } = await leaveAPI.getManagerTeamSummary(managerId);
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error('getManagerTeamSummary error:', error);
        throw error;
    }
};

/**
 * Approve leave
 */
export const approveLeave = async (leaveId, managerId) => {
    try {
        if (!leaveId) {
            throw new Error('leaveId is required in approveLeave()');
        }

        const { data } = await leaveAPI.approveLeave(leaveId, managerId);
        return data;
    } catch (error) {
        console.error('approveLeave error:', error);
        throw error;
    }
};

/**
 * Reject leave
 */
export const rejectLeave = async (leaveId, managerId, rejectionReason) => {
    try {
        if (!leaveId) {
            throw new Error('leaveId is required in rejectLeave()');
        }

        const { data } = await leaveAPI.rejectLeave(
            leaveId,
            managerId,
            rejectionReason
        );

        return data;
    } catch (error) {
        console.error('rejectLeave error:', error);
        throw error;
    }
};


export const calculateLeaveStats = (leaves = []) => {
    return leaves.reduce(
        (acc, leave) => {
            const status = (leave.status || '').toLowerCase();

            acc.total++;

            if (status === 'pending') acc.pending++;
            else if (status === 'approved') acc.approved++;
            else if (status === 'rejected') acc.rejected++;

            return acc;
        },
        { total: 0, pending: 0, approved: 0, rejected: 0 }
    );
};

export default {
    applyLeave,
    getUserLeaves,
    getPendingLeavesByManager,
    getManagerTeamSummary,
    approveLeave,
    rejectLeave,
    calculateLeaveStats,
};