import React, { useEffect, useState } from "react";
import axios from "axios";

const MarketSpaceSelector = ({ marketId, onSpaceSelected }) => {
  const [spaces, setSpaces] = useState([]);
  const [selectedSpaceId, setSelectedSpaceId] = useState(null);

  useEffect(() => {
    if (marketId) {
      axios
        .get(`http://localhost:8080/api/market-spaces/by-market/${marketId}`)
        .then((res) => setSpaces(res.data))
        .catch((err) => console.error(err));
    }
  }, [marketId]);

  const handleSelect = (space) => {
    if (space.available) {
      setSelectedSpaceId(space.id);
      onSpaceSelected(space);
    }
  };

  return (
    <div className="container">
      <h5 className="mb-4">Select a Market Space</h5>
      <div className="row">
        {spaces.map((space) => (
          <div key={space.id} className="col-md-3 mb-4">
            <div
              className="card h-100 shadow-sm border-0"
              style={{
                cursor: space.available ? "pointer" : "not-allowed",
                transform: selectedSpaceId === space.id ? "scale(1.05)" : "scale(1)",
                transition: "transform 0.2s ease-in-out",
                boxShadow: selectedSpaceId === space.id ? "0 0 15px rgba(0,123,255,0.6)" : "",
              }}
              onClick={() => handleSelect(space)}
              title={
                space.available
                  ? `${space.name} - TZS ${space.price.toLocaleString()}`
                  : "Not available"
              }
            >
              {space.images ? (
                <img
                  src={
                    space.images.startsWith("data:image")
                      ? space.images
                      : `data:image/jpeg;base64,${space.images}`
                  }
                  alt="Market Space"
                  className="card-img-top"
                  style={{ height: "160px", objectFit: "cover" }}
                />
              ) : (
                <div
                  style={{
                    height: "160px",
                    backgroundColor: "#e9ecef",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    color: "#6c757d",
                    fontSize: "14px",
                  }}
                >
                  No Image
                </div>
              )}

              <div className="card-body text-center">
                <h6 className="card-title mb-1">{space.name || `Space ${space.number}`}</h6>
                <span className="badge bg-secondary mb-2">{space.type}</span>

                {/* Floor display */}
                {space.floor && (
                  <p className="card-text text-muted mb-1">
                    <strong>Floor:</strong> {space.floor}
                  </p>
                )}

                <p className="card-text text-muted mb-2">
                  <strong>Price:</strong> TZS {space.price.toLocaleString()}
                </p>

                <button
                  className={`btn btn-sm w-100 ${
                    !space.available
                      ? "btn-danger"
                      : selectedSpaceId === space.id
                      ? "btn-primary"
                      : "btn-outline-success"
                  }`}
                  disabled={!space.available}
                >
                  {space.available ? (
                    <>
                      <i className="fas fa-check-circle me-1"></i>Select
                    </>
                  ) : (
                    <>
                      <i className="fas fa-ban me-1"></i>Booked
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center mt-4">
        <small>
          <span className="badge bg-success me-2">
            <i className="fas fa-check-circle me-1"></i>Available
          </span>
          <span className="badge bg-danger">
            <i className="fas fa-ban me-1"></i>Booked
          </span>
        </small>
      </div>
    </div>
  );
};

export default MarketSpaceSelector;
