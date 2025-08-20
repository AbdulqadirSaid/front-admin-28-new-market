import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import { useLocation, useNavigate } from "react-router-dom";
import MarketSpaceSelector from "./MarketSpaceSelector";
import "react-toastify/dist/ReactToastify.css";

const BookingForm = () => {
    const [marketName, setMarketName] = useState("");
    const [marketSpaces, setMarketSpaces] = useState([]);
    const [selectedSpacePrice, setSelectedSpacePrice] = useState(0);
    const [selectedSpaceDetails, setSelectedSpaceDetails] = useState(null);
    const [formData, setFormData] = useState({
        marketSpaceId: "",
        quantity: 1,
        startDate: "",
        endDate: "",
    });
    const [totalAmount, setTotalAmount] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const location = useLocation();
    const navigate = useNavigate();
    const selectedMarketId = new URLSearchParams(location.search).get("market");
    const customerId = localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")).id : null;

    // Helper function to format floor display
    const formatFloor = (floorNumber) => {
        switch(floorNumber) {
            case 0: return 'Ground Floor';
            case 1: return 'First Floor';
            case 2: return 'Second Floor';
            default: return `${floorNumber}th Floor`;
        }
    };

    // Helper function to format product display
    const formatProduct = (productType) => {
        const productMap = {
            'CLOTHING': 'Clothing',
            'FRUITS': 'Fruits',
            'VEGETABLES': 'Vegetables',
            'MEAT': 'Meat',
            'DAIRY': 'Dairy',
            'GRAINS': 'Grains'
        };
        return productMap[productType] || productType;
    };

    useEffect(() => {
        if (selectedMarketId) {
            axios.get(`http://localhost:8080/api/markets/${selectedMarketId}`)
                .then((res) => {
                    setMarketName(`${res.data.name} - ${res.data.location}`);
                })
                .catch(() => {
                    setErrorMessage("Failed to fetch market details.");
                });

            axios.get(`http://localhost:8080/api/market-spaces/by-market/${selectedMarketId}`)
                .then((res) => {
                    setMarketSpaces(res.data);
                })
                .catch(() => {
                    setErrorMessage("Failed to fetch market spaces.");
                });
        }
    }, [selectedMarketId]);

    // ... (keep all other existing functions like calculateTotalAmount, handleSpaceSelected, etc.)

    return (
        <div className="d-flex flex-column min-vh-100">
            <Header />
            <div className="d-flex flex-grow-1">
                <Sidebar />
                <main className="flex-grow-1 p-4" style={{ backgroundColor: "#f8f9fa" }}>
                    <h2>
                        Book Space for: <span className="text-primary">{marketName}</span>
                    </h2>

                    <form onSubmit={handleSubmit}>
                        <div className="mb-4">
                            <MarketSpaceSelector
                                marketId={selectedMarketId}
                                onSpaceSelected={handleSpaceSelected}
                            />
                        </div>

                        {formData.marketSpaceId && (
                            <>
                                <div className="mb-3">
                                    <label className="form-label">Selected Space Details</label>
                                    <div className="card p-3">
                                        <h5>{selectedSpaceDetails?.name || "No space selected"}</h5>
                                        <p><strong>Product Type:</strong> {formatProduct(selectedSpaceDetails?.productType)}</p>
                                        <p><strong>Floor:</strong> {formatFloor(selectedSpaceDetails?.floor)}</p>
                                        <p><strong>Price:</strong> TZS {selectedSpacePrice.toLocaleString()} per unit</p>
                                    </div>
                                </div>

                                {/* ... (rest of the form remains the same) */}
                            </>
                        )}
                    </form>
                </main>
            </div>
            <Footer />
        </div>
    );
};

export default BookingForm;