import { authAPI } from './api';

export const login = async (username, password) => {
    try {
        const response = await authAPI.login(username, password);
        const data = response?.data;

        if (!data) {
            throw new Error('Invalid server response');
        }

        const tempToken = `token_${data.id}_${Date.now()}`;

        const user = {
            id: data.id,
            username: data.username,
            fullName: data.fullName,
            role: data.role,
        };

        localStorage.setItem('token', tempToken);
        localStorage.setItem('user', JSON.stringify(user));

        return {
            user,
            token: tempToken,
        };
    } catch (error) {
        console.error('Login service error:', error);
        throw error;
    }
};

export const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
};

export const getStoredUser = () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
};

export const getStoredToken = () => {
    return localStorage.getItem('token');
};

export const isAuthenticated = () => {
    return !!localStorage.getItem('token');
};

export default {
    login,
    logout,
    getStoredUser,
    getStoredToken,
    isAuthenticated,
};