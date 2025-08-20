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

  // Split spaces into rows of 4 for seat layout
  const seatsPerRow = 4;
  const rows = [];
  for (let i = 0; i < spaces.length; i += seatsPerRow) {
    rows.push(spaces.slice(i, i + seatsPerRow));
  }

  return (
    <div>
      <h5 className="mb-3">Select a Market Space</h5>
      <div className="container">
        {rows.map((row, idx) => (
          <div key={idx} className="d-flex justify-content-center mb-3">
            {row.map((space) => (
              <button
                key={space.id}
                type="button"
                className={`btn mx-1 ${
                  !space.available
                    ? "btn-danger"
                    : selectedSpaceId === space.id
                    ? "btn-primary"
                    : "btn-outline-success"
                }`}
                style={{ width: "60px", height: "60px", borderRadius: "8px" }}
                disabled={!space.available}
                onClick={() => handleSelect(space)}
                title={
                  space.name
                    ? `${space.name} - TZS ${space.price.toLocaleString()}`
                    : `Space ${space.number}`
                }
              >
                {space.number}
              </button>
            ))}
          </div>
        ))}

        <div className="text-center mt-3">
          <small>
            <span
              className="btn btn-outline-success btn-sm me-2"
              style={{ pointerEvents: "none" }}
            ></span>{" "}
            Available{" "}
            <span
              className="btn btn-danger btn-sm ms-3 me-2"
              style={{ pointerEvents: "none" }}
            ></span>{" "}
            Booked/Unavailable
          </small>
        </div>
      </div>
    </div>
  );
};

export default MarketSpaceSelector;
