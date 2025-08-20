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
    const [selectedSpace, setSelectedSpace] = useState(null);
    const [formData, setFormData] = useState({
        marketSpaceId: "",
        quantity: 1,
        startDate: "",
        endDate: "",
    });
    const [totalPrice, setTotalPrice] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const MINIMUM_BOOKING_DAYS = 30;
    const location = useLocation();
    const navigate = useNavigate();
    const selectedMarketId = new URLSearchParams(location.search).get("market");
    const customerId = localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")).id : null;

    useEffect(() => {
        if (selectedMarketId) {
            axios
                .get(`http://localhost:8080/api/markets/${selectedMarketId}`)
                .then((res) => {
                    setMarketName(`${res.data.name} - ${res.data.location}`);
                })
                .catch(() => {
                    setErrorMessage("Failed to fetch market details.");
                });

            axios
                .get(`http://localhost:8080/api/market-spaces/by-market/${selectedMarketId}`)
                .then((res) => {
                    setMarketSpaces(res.data);
                })
                .catch(() => {
                    setErrorMessage("Failed to fetch market spaces.");
                });
        }
    }, [selectedMarketId]);

    const calculateTotalPrice = (startDate, endDate, quantity, pricePerDay) => {
        if (startDate && endDate && pricePerDay) {
            const start = new Date(startDate);
            const end = new Date(endDate);
            const dayDiff = Math.ceil((end - start) / (1000 * 3600 * 24)) + 1; // Include both start and end dates
            
            if (dayDiff > 0 && quantity > 0 && pricePerDay > 0) {
                return dayDiff * pricePerDay * quantity;
            }
        }
        return 0;
    };

    const handleSpaceSelected = (space) => {
        setSelectedSpace(space);
        setFormData(prev => ({
            ...prev,
            marketSpaceId: space.id
        }));
        // Recalculate price when space changes
        const newTotalPrice = calculateTotalPrice(
            formData.startDate,
            formData.endDate,
            formData.quantity,
            space.price
        );
        setTotalPrice(newTotalPrice);
    };

    const handleQuantityChange = (e) => {
        const quantity = parseInt(e.target.value) || 0;
        setFormData(prev => ({ ...prev, quantity }));
        
        if (selectedSpace) {
            const newTotalPrice = calculateTotalPrice(
                formData.startDate,
                formData.endDate,
                quantity,
                selectedSpace.price
            );
            setTotalPrice(newTotalPrice);
        }
    };

    const handleDateChange = (e) => {
        const { name, value } = e.target;
        const startDate = name === "startDate" ? value : formData.startDate;
        const endDate = name === "endDate" ? value : formData.endDate;
        
        setFormData(prev => ({ ...prev, [name]: value }));
        
        // Clear previous messages
        setErrorMessage("");
        setSuccessMessage("");
        
        // Validate dates
        if (name === "startDate" && value) {
            const today = new Date().toISOString().split('T')[0];
            if (value < today) {
                setErrorMessage("Start date cannot be in the past");
                return;
            }
        }
        
        if (startDate && endDate) {
            const start = new Date(startDate);
            const end = new Date(endDate);
            const dayDiff = Math.ceil((end - start) / (1000 * 3600 * 24)) + 1;
            
            if (endDate < startDate) {
                setErrorMessage("End date must be after start date");
                return;
            }
            
            if (dayDiff < MINIMUM_BOOKING_DAYS) {
                setErrorMessage(`Minimum booking period is ${MINIMUM_BOOKING_DAYS} days`);
                return;
            }
        }
        
        if (selectedSpace) {
            const newTotalPrice = calculateTotalPrice(
                startDate,
                endDate,
                formData.quantity,
                selectedSpace.price
            );
            setTotalPrice(newTotalPrice);
        }
    };

    const isFormValid = () => {
        const { marketSpaceId, quantity, startDate, endDate } = formData;
        return (
            marketSpaceId &&
            quantity > 0 &&
            startDate &&
            endDate &&
            new Date(endDate) >= new Date(startDate) &&
            !errorMessage
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!isFormValid()) {
            setErrorMessage("Please fill all required fields correctly");
            return;
        }

        if (!customerId) {
            setErrorMessage("Please log in to make a booking");
            return;
        }

        try {
            setSubmitting(true);
            const payload = {
                customer: { id: customerId },
                marketSpace: { id: parseInt(formData.marketSpaceId) },
                quantity: parseInt(formData.quantity),
                startDate: formData.startDate,
                endDate: formData.endDate,
                totalPrice: totalPrice
            };

            const response = await axios.post("http://localhost:8080/api/bookings", payload);
            
            setSuccessMessage("Booking created successfully!");
            setErrorMessage("");
            
            // Reset form
            setFormData({
                marketSpaceId: "",
                quantity: 1,
                startDate: "",
                endDate: "",
            });
            setSelectedSpace(null);
            setTotalPrice(0);
            
        } catch (error) {
            const errorMsg = error.response?.data?.message || "Failed to create booking";
            setErrorMessage(errorMsg);
            setSuccessMessage("");
        } finally {
            setSubmitting(false);
        }
    };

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
                                    <label className="form-label">Selected Space</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={selectedSpace?.name || ""}
                                        readOnly
                                    />
                                </div>

                                <div className="row mb-3">
                                    <div className="col-md-6">
                                        <label className="form-label">Start Date</label>
                                        <input
                                            type="date"
                                            name="startDate"
                                            className="form-control"
                                            value={formData.startDate}
                                            onChange={handleDateChange}
                                            required
                                            min={new Date().toISOString().split('T')[0]}
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label">End Date</label>
                                        <input
                                            type="date"
                                            name="endDate"
                                            className="form-control"
                                            value={formData.endDate}
                                            onChange={handleDateChange}
                                            required
                                            min={formData.startDate || new Date().toISOString().split('T')[0]}
                                        />
                                    </div>
                                </div>

                                <div className="row mb-3">
                                    <div className="col-md-6">
                                        <label className="form-label">Quantity</label>
                                        <input
                                            type="number"
                                            name="quantity"
                                            className="form-control"
                                            min="1"
                                            value={formData.quantity}
                                            onChange={handleQuantityChange}
                                            required
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Price per Unit</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={selectedSpace ? `TZS ${selectedSpace.price.toLocaleString()}` : "N/A"}
                                            readOnly
                                        />
                                    </div>
                                </div>

                                <div className="row mb-3">
                                    <div className="col-md-12">
                                        <div className="alert alert-info">
                                            <h5 className="mb-0">Total Amount: TZS {totalPrice.toLocaleString()}</h5>
                                            {formData.startDate && formData.endDate && (
                                                <small>
                                                    {Math.ceil(
                                                        (new Date(formData.endDate) - new Date(formData.startDate)) / 
                                                        (1000 * 3600 * 24)
                                                    ) + 1} days
                                                </small>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {marketSpaces.length === 0 && (
                                    <div className="alert alert-warning">
                                        No available market spaces at this market.
                                    </div>
                                )}

                                {errorMessage && (
                                    <div className="alert alert-danger">
                                        {errorMessage}
                                    </div>
                                )}

                                {successMessage && (
                                    <div className="alert alert-success">
                                        {successMessage}
                                    </div>
                                )}

                                <div className="d-flex justify-content-between">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => navigate("/browse-market")}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={submitting || !isFormValid()}
                                    >
                                        {submitting ? "Submitting..." : "Submit Booking"}
                                    </button>
                                </div>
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