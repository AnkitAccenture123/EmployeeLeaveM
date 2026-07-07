import React, {
    createContext,
    useState,
    useEffect,
    useCallback,
    useMemo,
} from 'react';

/**
 * AuthContext provides global state management for user authentication
 */
export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    /**
     * Load authentication state from localStorage
     */
    useEffect(() => {
        try {
            const storedUser = localStorage.getItem('user');
            const storedToken = localStorage.getItem('token');

            if (storedUser && storedToken) {
                setUser(JSON.parse(storedUser));
                setToken(storedToken);
            }
        } catch (error) {
            console.error('Error loading auth data:', error);

            localStorage.removeItem('user');
            localStorage.removeItem('token');
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Login user
     */
    const login = useCallback((userData, authToken) => {
        console.log('🟢 Login called');
        console.log('User:', userData);

        setUser(userData);
        setToken(authToken);

        localStorage.setItem(
            'user',
            JSON.stringify(userData)
        );

        localStorage.setItem(
            'token',
            authToken
        );
    }, []);

    /**
     * Logout user
     */
    const logout = useCallback(() => {
        console.log('🔴 Logout called');

        setUser(null);
        setToken(null);

        localStorage.removeItem('user');
        localStorage.removeItem('token');
    }, []);

    /**
     * Authentication status
     */
    const isAuthenticated = !!user && !!token;

    /**
     * Role check
     * IMPORTANT: Backend returns "role"
     * not "Role"
     */
    const hasRole = useCallback(
        (role) => {
            return user?.role === role;
        },
        [user]
    );

    /**
     * Context value
     */
    const value = useMemo(
        () => ({
            user,
            token,
            loading,
            isAuthenticated,
            login,
            logout,
            hasRole,
        }),
        [
            user,
            token,
            loading,
            isAuthenticated,
            login,
            logout,
            hasRole,
        ]
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;