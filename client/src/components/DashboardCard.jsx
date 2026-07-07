import React from 'react';
import { Card } from 'react-bootstrap';

const DashboardCard = ({
    title = 'Metric',
    value = 0,
    color,
    children,
}) => {
    const defaultColor =
        'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';

    return (
        <Card className="h-100 border-0 shadow-sm">
            <Card.Body
                className="d-flex flex-column justify-content-center text-white p-4"
                style={{
                    background: color || defaultColor,
                    minHeight: '150px',
                    borderRadius: '8px',
                }}
            >
                <Card.Title className="mb-3 opacity-75">
                    {title}
                </Card.Title>

                <div className="display-5 fw-bold mb-2">
                    {value ?? 0}
                </div>

                {children && <div className="mt-auto">{children}</div>}
            </Card.Body>
        </Card>
    );
};

export default DashboardCard;