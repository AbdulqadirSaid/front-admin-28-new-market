import React, { useState, useEffect } from "react";
import axios from "axios";
import { Card, Button, Badge, Spinner, Alert, Row, Col, Image } from "react-bootstrap";

const MarketSpaceSelector = ({ marketId, onSpaceSelected, bookedSpaces, selectedStartDate, selectedEndDate }) => {
  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [floors, setFloors] = useState([]);
  const [floorImages, setFloorImages] = useState({});

  useEffect(() => {
    if (marketId) {
      // Fetch market spaces
      axios.get(`http://localhost:8080/api/market-spaces/by-market/${marketId}`)
        .then((res) => {
          setSpaces(res.data);
          
          // Extract unique floors and their images
          const uniqueFloors = [...new Set(res.data.map(space => space.floor))];
          setFloors(uniqueFloors);
          
          // Create floor images mapping (assuming each space has floorImage property)
          const images = {};
          res.data.forEach(space => {
            if (space.floorImage && !images[space.floor]) {
              images[space.floor] = space.floorImage;
            }
          });
          setFloorImages(images);
          
          setLoading(false);
        })
        .catch((err) => {
          setError("Failed to load market spaces");
          setLoading(false);
        });
    }
  }, [marketId]);

  const calculateAvailableSpaces = (space) => {
    if (!selectedStartDate || !selectedEndDate) {
      return space.totalSpaces;
    }
    
    const overlappingBookings = bookedSpaces.filter(booking => {
      return (
        booking.marketSpace.id === space.id &&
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
          <div className="d-flex align-items-center mb-3">
            <h4 className="mb-0 me-3">Floor {floor}</h4>
            {floorImages[floor] && (
              <Image 
                src={floorImages[floor]} 
                alt={`Floor ${floor}`}
                rounded
                style={{ width: "100px", height: "60px", objectFit: "cover" }}
              />
            )}
          </div>
          
          <Row>
            {getSpacesByFloor(floor).map((space) => {
              const available = calculateAvailableSpaces(space);
              const isAvailable = available > 0;
              
              return (
                <Col key={space.id} md={4} className="mb-3">
                  <Card className={`h-100 ${!isAvailable ? "border-danger" : "border-success"}`}>
                    {space.images?.length > 0 && (
                      <Image 
                        src={space.images[0]} 
                        alt={space.name}
                        className="card-img-top"
                        style={{ height: "180px", objectFit: "cover" }}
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
                        <strong>Size:</strong> {space.dimensions}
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