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
          <div key={space.id} className="col-md-4 mb-4"> {/* More width for bigger image */}
            <div
              className="card h-100 shadow-sm border-0"
              style={{
                cursor: space.available ? "pointer" : "not-allowed",
                transform: selectedSpaceId === space.id ? "scale(1.07)" : "scale(1)",
                transition: "transform 0.25s ease-in-out, box-shadow 0.25s ease-in-out",
                boxShadow:
                  selectedSpaceId === space.id
                    ? "0 0 20px 4px rgba(0,123,255,0.7)"
                    : "0 1px 6px rgba(0,0,0,0.1)",
                borderRadius: "12px",
                filter: space.available ? "none" : "grayscale(80%)",
                opacity: space.available ? 1 : 0.6,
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
                  style={{
                    height: "250px",  // increased size
                    objectFit: "cover",
                    borderTopLeftRadius: "12px",
                    borderTopRightRadius: "12px",
                  }}
                />
              ) : (
                <div
                  style={{
                    height: "250px",
                    backgroundColor: "#e9ecef",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    color: "#6c757d",
                    fontSize: "16px",
                    borderRadius: "12px",
                  }}
                >
                  No Image
                </div>
              )}

              <div className="card-body text-center">
                <h5 className="card-title mb-1 fw-bold">{space.name || `Space ${space.number}`}</h5>
                <span className="badge bg-secondary mb-2 px-3 py-2" style={{ fontSize: "0.9rem" }}>
                  {space.type}
                </span>
                <p className="card-text text-muted mb-3" style={{ fontSize: "1rem" }}>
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
          <span className="badge bg-success me-3">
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
