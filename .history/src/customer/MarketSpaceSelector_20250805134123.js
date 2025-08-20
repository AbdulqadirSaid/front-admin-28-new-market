import React from "react";
import axios from "axios";
import { Card, Button, Badge } from "react-bootstrap";

const MarketSpaceSelector = ({ marketId, onSpaceSelected, bookedSpaces }) => {
  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (marketId) {
      axios
        .get(`http://localhost:8080/api/market-spaces/by-market/${marketId}`)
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
    return bookedSpaces.some(booking => booking.marketSpace.id === spaceId);
  };

  if (loading) return <div>Loading spaces...</div>;
  if (error) return <div className="text-danger">{error}</div>;

  return (
    <div className="market-spaces-container">
      <h4>Available Spaces</h4>
      <div className="row">
        {spaces.map((space) => (
          <div key={space.id} className="col-md-4 mb-3">
            <Card
              className={`h-100 ${isSpaceBooked(space.id) ? "border-danger" : ""}`}
            >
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
                  <strong>Price:</strong> TZS {space.price.toLocaleString()} per day<br />
                  <strong>Total Spaces:</strong> {space.totalSpaces}<br />
                  <strong>Dimensions:</strong> {space.dimensions}<br />
                  <strong>Features:</strong> {space.features}
                </Card.Text>
                <Button
                  variant={isSpaceBooked(space.id) ? "outline-danger" : "primary"}
                  onClick={() => !isSpaceBooked(space.id) && onSpaceSelected(space)}
                  disabled={isSpaceBooked(space.id)}
                >
                  {isSpaceBooked(space.id) ? "Unavailable" : "Select Space"}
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