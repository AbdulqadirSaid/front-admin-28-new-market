import React, { useEffect, useState } from "react";
import axios from "axios";
import "./SeatMap.css"; // optional if you want custom styling

const MarketSpaceSeatMap = ({ marketId, onSpaceSelected }) => {
  const [spaces, setSpaces] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    if (marketId) {
      axios
        .get(`http://localhost:8080/api/market-spaces/by-market/${marketId}`)
        .then((res) => setSpaces(res.data))
        .catch((err) => console.error(err));
    }
  }, [marketId]);

  const handleClick = (space) => {
    if (space.available) {
      setSelectedId(space.id);
      onSpaceSelected(space);
    }
  };

  const seatsPerRow = 4;
  const rows = [];
  for (let i = 0; i < spaces.length; i += seatsPerRow) {
    rows.push(spaces.slice(i, i + seatsPerRow));
  }

  return (
    <div className="container">
      <h5 className="mb-3">Select Your Market Space</h5>
      {rows.map((row, rowIndex) => (
        <div className="d-flex justify-content-center mb-3" key={rowIndex}>
          {row.map((space) => (
            <div
              key={space.id}
              className="text-center mx-2 seat-card"
              style={{ width: "110px" }}
            >
              <div
                className={`card shadow-sm ${
                  selectedId === space.id
                    ? "border-primary"
                    : !space.available
                    ? "border-danger opacity-50"
                    : "border-success"
                }`}
                style={{
                  cursor: space.available ? "pointer" : "not-allowed",
                }}
                onClick={() => handleClick(space)}
              >
                {space.images && (
                  <img
                    src={
                      space.images.startsWith("data:image")
                        ? space.images
                        : `data:image/jpeg;base64,${space.images}`
                    }
                    alt="Market Space"
                    className="card-img-top"
                    style={{ height: "80px", objectFit: "cover" }}
                  />
                )}
                <div className="card-body p-2">
                  <h6 className="mb-1" style={{ fontSize: "14px" }}>
                    {space.number}
                  </h6>
                  <small className="text-muted d-block">
                    TZS {space.price.toLocaleString()}
                  </small>
                  <span
                    className={`badge mt-1 ${
                      space.available ? "bg-success" : "bg-danger"
                    }`}
                  >
                    {space.available ? "Available" : "Booked"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

export default MarketSpaceSeatMap;
