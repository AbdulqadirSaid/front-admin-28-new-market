import React, { useState, useEffect } from "react";
import axios from "axios";
import { Card, Button, Badge, Spinner, Alert, Row, Col, Image } from "react-bootstrap";

const MarketSpaceSelector = ({ marketId, onSpaceSelected, bookedSpaces, selectedStartDate, selectedEndDate }) => {
  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [floors, setFloors] = useState([]);

  useEffect(() => {
    if (marketId) {
      setLoading(true);
      axios.get(`http://localhost:8080/api/market-spaces/by-market/${marketId}`)
        .then((res) => {
          setSpaces(res.data);
          
          // Extract unique floors
          const uniqueFloors = [...new Set(res.data.map(space => space.floor))];
          setFloors(uniqueFloors);
          setLoading(false);
        })
        .catch((err) => {
          setError("Failed to load market spaces");
          setLoading(false);
        });
    }
  }, [marketId]);

  const calculateAvailableSpaces = (space) => {
    // Find all overlapping bookings for this space
    const overlappingBookings = bookedSpaces.filter(booking => {
      return (
        booking.marketSpace.id === space.id &&
        (!selectedStartDate || !selectedEndDate || 
         !(new Date(booking.endDate) < new Date(selectedStartDate) || 
         new Date(booking.startDate) > new Date(selectedEndDate))
      );
    });

    const bookedQuantity = overlappingBookings.reduce(
      (sum, booking) => sum + booking.quantity, 0
    );

    return space.totalSpaces - bookedQuantity;
  };

  const getSpacesByFloor = (floor) => {
    return spaces.filter(space => space.floor === floor);
  };

  if (loading) return <Spinner animation="border" />;
  if (error) return <Alert variant="danger">{error}</Alert>;
  if (spaces.length === 0) return <Alert variant="info">No spaces available in this market</Alert>;

  return (
    <div className="market-spaces-container">
      {floors.map(floor => (
        <div key={floor} className="mb-4">
          <h4 className="mb-3">Floor {floor}</h4>
          <Row>
            {getSpacesByFloor(floor).map((space) => {
              const available = calculateAvailableSpaces(space);
              const isAvailable = available > 0;
              
              return (
                <Col key={space.id} md={4} className="mb-3">
                  <Card className={`h-100 ${!isAvailable ? "border-danger" : "border-success"}`}>
                    {space.images && (
                      <Card.Img 
                        variant="top" 
                        src={space.images} 
                        style={{ height: "180px", objectFit: "cover" }}
                        onError={(e) => e.target.src = '/placeholder-image.jpg'}
                      />
                    )}
                    <Card.Body>
                      <Card.Title>
                        {space.name}
                        <Badge 
                          bg={isAvailable ? "success" : "danger"} 
                          className="ms-2"
                        >
                          {isAvailable ? `${available} Available` : "Fully Booked"}
                        </Badge>
                      </Card.Title>
                      <Card.Text>
                        <strong>Type:</strong> {space.type}<br />
                        <strong>Price:</strong> TZS {space.price.toLocaleString()} per day<br />
                        <strong>Capacity:</strong> {space.totalSpaces} units total<br />
                        <strong>Size:</strong> {space.dimensions || "N/A"}
                      </Card.Text>
                      <Button
                        variant={isAvailable ? "primary" : "outline-danger"}
                        onClick={() => isAvailable && onSpaceSelected(space)}
                        disabled={!isAvailable}
                      >
                        {isAvailable ? "Select This Space" : "Not Available"}
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
              );
            })}
          </Row>
        </div>
      ))}
    </div>
  );
};

export default MarketSpaceSelector;