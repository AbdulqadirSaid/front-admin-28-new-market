import React, { useState, useEffect } from "react";
import axios from "axios";
import { Card, Button, Badge, Spinner, Alert } from "react-bootstrap";

const MarketSpaceSelector = ({ marketId, onSpaceSelected, bookedSpaces }) => {
  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (marketId) {
      axios.get(`http://localhost:8080/api/market-spaces/by-market/${marketId}`)
        .then((res) => {
          setSpaces(res.data);
          setLoading(false);
        })
        .catch((err) => {
          setError("Failed to load market spaces");
          setLoading(false);
        });
    }
  }, [marketId]);

  const isSpaceBooked = (spaceId) => {
    return bookedSpaces.some(booking => 
      booking.marketSpace.id === spaceId && 
      booking.status === "APPROVED"
    );
  };

  if (loading) return <Spinner animation="border" />;
  if (error) return <Alert variant="danger">{error}</Alert>;
  if (spaces.length === 0) return <Alert variant="info">No spaces available in this market</Alert>;

  return (
    <div>
      <h4 className="mb-3">Available Spaces</h4>
      <div className="row">
        {spaces.map((space) => (
          <div key={space.id} className="col-md-4 mb-3">
            <Card className={`h-100 ${isSpaceBooked(space.id) ? "border-danger" : "border-primary"}`}>
              <Card.Body>
                <Card.Title>
                  {space.name}
                  {isSpaceBooked(space.id) && (
                    <Badge bg="danger" className="ms-2">
                      Booked
                    </Badge>
                  )}
                </Card.Title>
                <Card.Text>
                  <strong>Type:</strong> {space.type}<br />
                  <strong>Price:</strong> TZS {space.price.toLocaleString()} per day<br />
                  <strong>Capacity:</strong> {space.totalSpaces} units available<br />
                  <strong>Size:</strong> {space.dimensions}<br />
                  <small className="text-muted">{space.description}</small>
                </Card.Text>
                <Button
                  variant={isSpaceBooked(space.id) ? "outline-danger" : "primary"}
                  onClick={() => !isSpaceBooked(space.id) && onSpaceSelected(space)}
                  disabled={isSpaceBooked(space.id)}
                >
                  {isSpaceBooked(space.id) ? "Already Booked" : "Select This Space"}
                </Button>
              </Card.Body>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MarketSpaceSelector;