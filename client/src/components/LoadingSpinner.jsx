import React from 'react';
import { Spinner, Container, Row, Col } from 'react-bootstrap';

const LoadingSpinner = ({ size, message = 'Loading...' }) => {
  return (
    <Container className="page-container">
      <Row className="justify-content-center" style={{ minHeight: '50vh' }}>
        <Col md={6} className="text-center d-flex flex-column justify-content-center">
          <Spinner animation="border" role="status" size={size || undefined}>
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          {message && <p className="mt-3 text-muted">{message}</p>}
        </Col>
      </Row>
    </Container>
  );
};

export default LoadingSpinner;
