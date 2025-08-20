import React, { useEffect, useState } from 'react';
import axios from 'axios';

import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';

const BookingInfo = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch bookings from backend
  useEffect(() => {
    axios.get('http://localhost:8080/api/bookings')
      .then(response => {
        setBookings(response.data);
        setLoading(false);
      })
      .catch(error => {
        console.error("Error fetching bookings:", error);
        setLoading(false);
      });
  }, []);

  // Cancel booking and update in database
  const handleCancelBooking = (id) => {
    const bookingToUpdate = bookings.find(b => b.id === id);

    if (!bookingToUpdate) return;

    const updatedBooking = { ...bookingToUpdate, status: 'Cancelled' };

    axios.put(`http://localhost:8080/api/bookings/${id}`, updatedBooking)
      .then(response => {
        setBookings(prev =>
          prev.map(b =>
            b.id === id ? response.data : b
          )
        );
        alert("Booking cancelled successfully.");
      })
      .catch(error => {
        console.error("Failed to cancel booking:", error);
        alert("Failed to cancel booking. Please try again.");
      });
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4" style={{ backgroundColor: '#f8f9fa' }}>
          <h2>Booking Information</h2>
          <p>Details of available markets and their current status.</p>

          {loading ? (
            <p>Loading bookings...</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped table-hover">
                <thead className="thead-dark">
                  <tr>
                    <th>Booking ID</th>
                    <th>Market Name</th>
                    <th>Market Space Type</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>{`B-${String(booking.id).padStart(3, '0')}`}</td>
                      <td>{booking.market?.name || 'N/A'}</td>
                      <td>{booking.marketSpace?.type || 'N/A'}</td>
                      <td>{booking.startDate}</td>
                      <td>{booking.endDate}</td>
                      <td>
                        <span className={`badge ${
                          booking.status === 'Active' ? 'bg-success' :
                          booking.status === 'Booked' ? 'bg-info' :
                          'bg-danger'
                        }`}>
                          {booking.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleCancelBooking(booking.id)}
                          disabled={booking.status === 'Cancelled'}
                        >
                          Cancel
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default BookingInfo;
