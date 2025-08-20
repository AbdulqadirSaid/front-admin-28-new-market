import React, { useEffect, useState } from "react";
import axios from "axios";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const API_BASE_URL = "http://localhost:8080/api";

const BookingInfo = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [bookingDetails, setBookingDetails] = useState({});

    const customerId = localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user")).id
        : null;

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);
                
                // Fetch bookings
                const bookingsResponse = await axios.get(`${API_BASE_URL}/bookings`);
                const filteredBookings = bookingsResponse.data.filter(
                    (booking) => booking.customer?.id === customerId
                );
                setBookings(filteredBookings);

                // Fetch details for each booking
                const detailsPromises = filteredBookings.map(async (booking) => {
                    try {
                        // Fetch market space details
                        const spaceResponse = await axios.get(
                            `${API_BASE_URL}/market-spaces/${booking.marketSpace?.id}`
                        );
                        const spaceData = spaceResponse.data;
                        
                        // Fetch market info
                        const marketResponse = await axios.get(
                            `${API_BASE_URL}/markets/${spaceData.market?.id}`
                        );
                        
                        return {
                            bookingId: booking.id,
                            space: spaceData,
                            market: marketResponse.data
                        };
                    } catch (err) {
                        console.error(`Error fetching details for booking ${booking.id}:`, err);
                        return null;
                    }
                });

                const detailsResults = await Promise.all(detailsPromises);
                const newDetails = {};
                detailsResults.forEach((result) => {
                    if (result) {
                        newDetails[result.bookingId] = {
                            space: result.space,
                            market: result.market
                        };
                    }
                });
                setBookingDetails(newDetails);

            } catch (err) {
                console.error("Error fetching data:", err);
                setError("Failed to load bookings. Please try again later.");
            } finally {
                setLoading(false);
            }
        };

        if (customerId) {
            fetchData();
        }
    }, [customerId]);

    const handleCancelBooking = async (id) => {
        try {
            const bookingToCancel = bookings.find(b => b.id === id);
            
            if (!bookingToCancel) {
                alert("Booking not found");
                return;
            }
            
            if (bookingToCancel.status !== "PENDING") {
                alert("Only pending bookings can be cancelled");
                return;
            }

            await axios.put(`${API_BASE_URL}/bookings/${id}/cancel`);
            
            // Update local state
            setBookings(prev => 
                prev.map(b => b.id === id ? { ...b, status: "CANCELLED" } : b)
            );
            
            alert("Booking cancelled successfully");
        } catch (error) {
            console.error("Failed to cancel booking:", error);
            alert(error.response?.data?.message || "Failed to cancel booking");
        }
    };

    const getStatusBadgeClass = (status) => {
        switch (status?.toUpperCase()) {
            case "PENDING": return "bg-warning text-dark";
            case "APPROVED": return "bg-success";
            case "REJECTED": return "bg-danger";
            case "CANCELLED": return "bg-secondary";
            case "COMPLETED": return "bg-info text-dark";
            default: return "bg-light text-dark";
        }
    };

    if (!customerId) {
        return (
            <div className="alert alert-danger">
                Please login to view your bookings
            </div>
        );
    }

    if (error) {
        return (
            <div className="alert alert-danger">
                {error}
            </div>
        );
    }

    return (
        <div className="d-flex flex-column min-vh-100">
            <Header />
            <div className="d-flex flex-grow-1">
                <Sidebar />
                <main className="flex-grow-1 p-4" style={{ backgroundColor: "#f8f9fa" }}>
                    <h2 className="text-center mb-4">Your Bookings</h2>
                    
                    {loading ? (
                        <div className="text-center">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                            <p>Loading bookings...</p>
                        </div>
                    ) : bookings.length === 0 ? (
                        <div className="alert alert-info text-center">
                            No bookings found for your account.
                        </div>
                    ) : (
                        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
                            {bookings.map((booking) => (
                                <div className="col" key={booking.id}>
                                    <div className="card h-100">
                                        <div className="card-body d-flex flex-column">
                                            <h5 className="card-title">
                                                Booking #{booking.id}
                                                <span className={`badge ${getStatusBadgeClass(booking.status)} ms-2`}>
                                                    {booking.status}
                                                </span>
                                            </h5>
                                            
                                            <div className="mb-3">
                                                <h6>{bookingDetails[booking.id]?.market?.name || "Unknown Market"}</h6>
                                                <p className="text-muted mb-1">
                                                    {bookingDetails[booking.id]?.market?.location || "Unknown Location"}
                                                </p>
                                                <p className="mb-1">
                                                    <strong>Space:</strong> {bookingDetails[booking.id]?.space?.name || "N/A"}
                                                </p>
                                                <p className="mb-1">
                                                    <strong>Product:</strong> {bookingDetails[booking.id]?.space?.product?.name || "N/A"}
                                                </p>
                                                <p className="mb-1">
                                                    <strong>Floor:</strong> {bookingDetails[booking.id]?.space?.floor || "N/A"}
                                                </p>
                                                <p className="mb-1">
                                                    <strong>Dates:</strong> {new Date(booking.startDate).toLocaleDateString()} to {new Date(booking.endDate).toLocaleDateString()}
                                                </p>
                                                <p className="mb-1">
                                                    <strong>Quantity:</strong> {booking.quantity}
                                                </p>
                                                <p className="mb-1">
                                                    <strong>Total Price:</strong> {booking.totalPrice ? `TZS ${booking.totalPrice.toLocaleString()}` : "N/A"}
                                                </p>
                                            </div>
                                            
                                            <div className="mt-auto">
                                                <button
                                                    className={`btn btn-sm w-100 ${
                                                        booking.status === "PENDING" ? "btn-danger" : "btn-outline-secondary"
                                                    }`}
                                                    onClick={() => handleCancelBooking(booking.id)}
                                                    disabled={booking.status !== "PENDING"}
                                                    title={
                                                        booking.status !== "PENDING" 
                                                            ? "Only pending bookings can be cancelled" 
                                                            : "Cancel this booking"
                                                    }
                                                >
                                                    {booking.status === "CANCELLED" ? "Cancelled" : "Cancel Booking"}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </main>
            </div>
            <Footer />
        </div>
    );
};

export default BookingInfo;