import axios from 'axios';

const API_BASE_URL =
    process.env.REACT_APP_API_URL || 'https://localhost:7201/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');

    if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => Promise.reject(error)
);

export const authAPI = {
    login: (username, password) =>
        api.post('/auth/login', { username, password }),
};

export const leaveAPI = {
    applyLeave: (userId, startDate, endDate, reason) =>
        api.post('/leaves/apply', { userId, startDate, endDate, reason }),

    getUserLeaves: (userId) =>
        api.get(`/leaves/user/${userId}`),

    getPendingLeaves: () =>
        api.get('/leaves/pending'),

    getPendingLeavesByManager: (managerId) =>
        api.get(`/leaves/pending/${managerId}`),

    getManagerLeaves: (managerId) =>
        api.get(`/leaves/manager/${managerId}`),

    getManagerTeamSummary: (managerId) =>
        api.get(`/leaves/manager/${managerId}/summary`),

    approveLeave: (leaveId, approverId) =>
        api.post(`/leaves/${leaveId}/approve`, { approverId }),

    rejectLeave: (leaveId, approverId, rejectionReason) =>
        api.post(`/leaves/${leaveId}/reject`, {
            approverId,
            rejectionReason,
        }),
};

export default api;