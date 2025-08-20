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
        } else {
            setErrorMessage("No market selected.");
        }
    }, [selectedMarketId]);

    const calculateTotalAmount = (startDate, endDate, quantity, pricePerDay) => {
        if (startDate && endDate) {
            const start = new Date(startDate);
            const end = new Date(endDate);
            const timeDiff = end - start;
            const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

            if (dayDiff > 0 && quantity > 0 && pricePerDay > 0) {
                setTotalAmount(dayDiff * pricePerDay * quantity);
            } else {
                setTotalAmount(0);
            }
        } else {
            setTotalAmount(0);
        }
    };

    const handleSpaceSelected = (space) => {
        const { startDate, endDate, quantity } = formData;
        setFormData((prev) => ({
            ...prev,
            marketSpaceId: space.id,
        }));
        setSelectedSpacePrice(space.price);
        setSelectedSpaceDetails(space);
        calculateTotalAmount(startDate, endDate, quantity, space.price);
    };

    const handleQuantityChange = (e) => {
        const quantity = parseInt(e.target.value) || 0;
        const { startDate, endDate } = formData;
        setFormData((prev) => ({ ...prev, quantity }));
        calculateTotalAmount(startDate, endDate, quantity, selectedSpacePrice);
    };

    const handleDateChange = (e) => {
        const { name, value } = e.target;
        const startDate = name === "startDate" ? value : formData.startDate;
        const endDate = name === "endDate" ? value : formData.endDate;
        setFormData((prev) => ({ ...prev, [name]: value }));
        calculateTotalAmount(startDate, endDate, formData.quantity, selectedSpacePrice);
    };

    const isFormValid =
        formData.marketSpaceId &&
        formData.quantity > 0 &&
        formData.startDate &&
        formData.endDate &&
        new Date(formData.startDate) <= new Date(formData.endDate);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const { marketSpaceId, quantity, startDate, endDate } = formData;

        if (!isFormValid) {
            setErrorMessage("Please fill all required fields correctly.");
            return;
        }

        if (!customerId) {
            setErrorMessage("Customer not logged in.");
            return;
        }

        try {
            setSubmitting(true);
            const payload = {
                customer: { id: parseInt(customerId) },
                marketSpace: { id: parseInt(marketSpaceId) },
                quantity: parseInt(quantity),
                startDate,
                endDate,
                totalPrice: totalAmount,
            };

            await axios.post("http://localhost:8080/api/bookings", payload);
            setErrorMessage("");
            alert("Booking submitted successfully!");

            setFormData({
                marketSpaceId: "",
                quantity: 1,
                startDate: "",
                endDate: "",
            });
            setSelectedSpacePrice(0);
            setSelectedSpaceDetails(null);
            setTotalAmount(0);
        } catch (error) {
            if (error.response && error.response.data && error.response.data.message) {
                setErrorMessage(error.response.data.message);
            } else {
                setErrorMessage("Failed to submit booking.");
            }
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
                                    <label className="form-label">Selected Space Details</label>
                                    <div className="card p-3">
                                        <h5>{selectedSpaceDetails?.name || "No space selected"}</h5>
                                        <p><strong>Product:</strong> {selectedSpaceDetails?.product?.name || "N/A"}</p>
                                        <p><strong>Floor:</strong> {selectedSpaceDetails?.floor || "N/A"}</p>
                                        <p><strong>Price:</strong> TZS {selectedSpacePrice.toLocaleString()} per unit</p>
                                    </div>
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
                                            value={`TZS ${selectedSpacePrice.toLocaleString()}`}
                                            readOnly
                                        />
                                    </div>
                                </div>

                                <div className="row mb-3">
                                    <div className="col-md-12">
                                        <div className="alert alert-info">
                                            <h5 className="mb-0">Total Amount: TZS {totalAmount.toLocaleString()}</h5>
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

                                <div className="d-flex justify-content-between">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => {
                                            if (window.confirm("Are you sure you want to cancel this booking?")) {
                                                navigate("/browse-market");
                                            }
                                        }}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={submitting || !isFormValid}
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