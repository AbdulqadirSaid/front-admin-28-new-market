import React from "react";
import { Card, Button, Badge, Image } from "react-bootstrap";

const MarketSpaceSelector = ({ marketId, onSpaceSelected, bookedSpaces }) => {
  // ... (hifadhi vigezo vyako vya awali)

  return (
    <div className="market-spaces-container">
      <h4>Available Spaces</h4>
      <div className="row">
        {spaces.map((space) => (
          <div key={space.id} className="col-md-4 mb-3">
            <Card className={`h-100 ${isSpaceBooked(space.id) ? "border-danger" : ""}`}>
              {space.images?.length > 0 && (
                <Image 
                  src={space.images[0].url} 
                  alt={space.name}
                  className="card-img-top"
                  style={{ height: "200px", objectFit: "cover" }}
                />
              )}
              <Card.Body>
                <Card.Title>
                  {space.name}
                  {isSpaceBooked(space.id) && (
                    <Badge bg="danger" className="ms-2">
                      Booked
                    </Badge>
                  )}
                </Card.Title>
                {/* ... (hifadhi maelezo mengine ya space) */}
              </Card.Body>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MarketSpaceSelector;