import { useState, useCallback } from 'react';

export const useApi = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const execute = useCallback(async (apiCall) => {
        setLoading(true);
        setError(null);

        try {
            const response = await apiCall();
            return response?.data ?? response;
        } catch (err) {
            setError(err?.response?.data?.message || err?.message || 'An unexpected error occurred');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const reset = () => setError(null);

    return { execute, loading, error, reset };
};

export default useApi;