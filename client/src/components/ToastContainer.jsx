import React from 'react';
import { Toast } from 'react-bootstrap';
import useToast from '../hooks/useToast';

const ToastContainer = () => {
    const { toasts = [], removeToast } = useToast();

    return (
        <div
            className="position-fixed"
            style={{
                top: '20px',
                right: '20px',
                zIndex: 9999,
                width: '350px',
            }}
        >
            {toasts.map((toast) => (
                <Toast
                    key={toast.id}
                    show
                    autohide
                    delay={5000}
                    onClose={() => removeToast(toast.id)}
                    className="mb-2"
                    bg={
                        toast.type === 'success'
                            ? 'success'
                            : toast.type === 'error'
                                ? 'danger'
                                : 'info'
                    }
                >
                    <Toast.Header>
                        <strong className="me-auto">
                            {toast.title || 'Notification'}
                        </strong>
                    </Toast.Header>

                    <Toast.Body
                        className={
                            toast.type === 'success' || toast.type === 'error'
                                ? 'text-white'
                                : ''
                        }
                    >
                        {toast.message}
                    </Toast.Body>
                </Toast>
            ))}
        </div>
    );
};

export default ToastContainer;