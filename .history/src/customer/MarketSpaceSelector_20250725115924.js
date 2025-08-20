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
          <div key={space.id} className="col-md-6 mb-4"> {/* 2 per row, bigger cards */}
            <div
              className="card h-100 shadow-sm border-0"
              style={{
                cursor: space.available ? "pointer" : "not-allowed",
                transform: selectedSpaceId === space.id ? "scale(1.08)" : "scale(1)",
                transition: "transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out",
                boxShadow:
                  selectedSpaceId === space.id
                    ? "0 0 25px 6px rgba(0,123,255,0.8)"
                    : "0 1px 8px rgba(0,0,0,0.1)",
                borderRadius: "14px",
                filter: space.available ? "none" : "grayscale(85%)",
                opacity: space.available ? 1 : 0.5,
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
                    height: "350px",  // increased height again
                    objectFit: "cover",
                    borderTopLeftRadius: "14px",
                    borderTopRightRadius: "14px",
                  }}
                />
              ) : (
                <div
                  style={{
                    height: "350px",
                    backgroundColor: "#e9ecef",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    color: "#6c757d",
                    fontSize: "18px",
                    borderRadius: "14px",
                  }}
                >
                  No Image
                </div>
              )}

              <div className="card-body text-center">
                <h4 className="card-title mb-2 fw-bold">{space.name || `Space ${space.number}`}</h4>
                <span className="badge bg-secondary mb-3 px-4 py-2" style={{ fontSize: "1rem" }}>
                  {space.type}
                </span>
                <p className="card-text text-muted mb-4" style={{ fontSize: "1.1rem" }}>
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
                  style={{ fontSize: "1.05rem", padding: "10px 0" }}
                >
                  {space.available ? (
                    <>
                      <i className="fas fa-check-circle me-2"></i>Select
                    </>
                  ) : (
                    <>
                      <i className="fas fa-ban me-2"></i>Booked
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
