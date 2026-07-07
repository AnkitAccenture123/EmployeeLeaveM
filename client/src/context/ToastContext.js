import React, { createContext, useCallback, useState } from 'react';

export const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, []);

    const showToast = useCallback(
        ({
            title = '',
            message = '',
            type = 'info',
            duration = 5000,
        }) => {
            const id = `${Date.now()}-${Math.random()
                .toString(36)
                .substring(2, 9)}`;

            const toast = {
                id,
                title,
                message,
                type,
            };

            setToasts((prev) => [toast, ...prev]);

            if (duration > 0) {
                setTimeout(() => {
                    removeToast(id);
                }, duration);
            }

            return id;
        },
        [removeToast]
    );

    const value = {
        toasts,
        showToast,
        removeToast,
    };

    return (
        <ToastContext.Provider value={value}>
            {children}
        </ToastContext.Provider>
    );
};

export default ToastProvider;