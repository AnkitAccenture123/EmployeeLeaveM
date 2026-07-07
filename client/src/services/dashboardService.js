import { leaveAPI } from './api';


export const getPendingLeaves = async (managerId) => {
    try {
        const response = managerId
            ? await leaveAPI.getPendingLeavesByManager(managerId)
            : await leaveAPI.getPendingLeaves();

        return response?.data || [];
    } catch (error) {
        console.error('Error fetching pending leaves:', error);
        throw error;
    }
};

export const getUserDashboardData = async (userId) => {
    try {
        const response = await leaveAPI.getUserLeaves(userId);

        const leaves = response?.data || [];

        const stats = {
            total: leaves.length,
            pending: leaves.filter((l) => l.status === 'Pending').length,
            approved: leaves.filter((l) => l.status === 'Approved').length,
            rejected: leaves.filter((l) => l.status === 'Rejected').length,
        };

        return {
            leaves,
            stats,
        };
    } catch (error) {
        console.error('Error fetching user dashboard data:', error);
        throw error;
    }
};


export const getManagerDashboardData = async (managerId) => {
    try {
        const response = await leaveAPI.getPendingLeavesByManager(managerId);

        const pendingLeaves = response?.data || [];

        const stats = {
            pending: pendingLeaves.length,
            approved: 0,
            rejected: 0,
            total: pendingLeaves.length,
        };

        const totalDays = pendingLeaves.reduce(
            (sum, l) => sum + (l.duration || 0),
            0
        );

        return {
            pendingLeaves,
            stats,
            totalDays,
        };
    } catch (error) {
        console.error('Error fetching manager dashboard data:', error);
        throw error;
    }
};

export default {
    getPendingLeaves,
    getUserDashboardData,
    getManagerDashboardData,
};