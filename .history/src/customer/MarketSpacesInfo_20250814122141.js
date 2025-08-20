import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';

// Msimbo msaidizi wa kubadilisha byte array ya picha kuwa URL
const createObjectUrl = (buffer) => {
    let bytes;
    if (buffer && buffer.data) {
        bytes = new Uint8Array(buffer.data);
    } else if (buffer instanceof Uint8Array || Array.isArray(buffer)) {
        bytes = new Uint8Array(buffer);
    } else {
        return '';
    }

    const blob = new Blob([bytes], { type: 'image/jpeg' });
    return URL.createObjectURL(blob);
};

const MarketSpacesInfo = () => {
    const [marketSpaces, setMarketSpaces] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedSpace, setSelectedSpace] = useState(null);
    const [selectedSpaceNumber, setSelectedSpaceNumber] = useState(null);
    const [bookingDate, setBookingDate] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [bookingError, setBookingError] = useState('');
    const [bookingSuccess, setBookingSuccess] = useState('');
    const [bookingLoading, setBookingLoading] = useState(false);
    const [imageUrls, setImageUrls] = useState({});

    const query = new URLSearchParams(useLocation().search);
    const floorId = query.get('floor');
    const navigate = useNavigate();

    const storedUser = localStorage.getItem('user');
    const customerId = storedUser ? JSON.parse(storedUser).id : null;

    // Kazi ya kupakia data za nafasi za soko na picha zake
    const fetchMarketSpaces = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(`http://localhost:8080/api/market-spaces/by-floor/${floorId}`);
            setMarketSpaces(response.data);

            const newImageUrls = {};
            response.data.forEach(space => {
                if (space.image?.data) {
                    newImageUrls[space.id] = createObjectUrl(space.image);
                }
            });
            setImageUrls(newImageUrls);
        } catch (err) {
            setError('Failed to fetch market spaces: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!floorId) {
            setError('Floor ID not provided.');
            setLoading(false);
            return;
        }
        fetchMarketSpaces();

        // Kazi ya kusafisha Object URLs pindi component inapotoka
        return () => {
            Object.values(imageUrls).forEach(URL.revokeObjectURL);
        };
    }, [floorId]);

    // Kupanga nafasi kwa kutumia aina (type) yake
    const groupedSpaces = useMemo(() => {
        const grouped = marketSpaces.reduce((acc, space) => {
            const { type, totalSpaces, ...rest } = space;
            if (!acc[type]) {
                acc[type] = { totalSpaces: 0, spaces: [] };
            }
            acc[type].totalSpaces = totalSpaces;
            acc[type].spaces.push(rest);
            return acc;
        }, {});
        return grouped;
    }, [marketSpaces]);

    const todayISO = new Date().toISOString().split('T')[0];

    const openBookingForm = (space, spaceNumber) => {
        setSelectedSpace(space);
        setSelectedSpaceNumber(spaceNumber);
        setBookingDate(todayISO);
        setStartDate('');
        setEndDate('');
        setQuantity(1);
        setBookingError('');
        setBookingSuccess('');
    };

    const closeBookingForm = () => {
        setSelectedSpace(null);
        setSelectedSpaceNumber(null);
        setBookingError('');
        setBookingSuccess('');
        setBookingLoading(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setBookingError('');
        setBookingSuccess('');
        setBookingLoading(true);

        if (!bookingDate || !startDate || !endDate) {
            setBookingError('Please fill all date fields.');
            setBookingLoading(false);
            return;
        }

        if (new Date(startDate) > new Date(endDate)) {
            setBookingError('Start date cannot be after end date.');
            setBookingLoading(false);
            return;
        }

        const diffDays = (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24);

        if (diffDays < 30) {
            setBookingError('The booking period must be at least 30 days.');
            setBookingLoading(false);
            return;
        }

        if (quantity < 1 || quantity > selectedSpace.availableSpaces) {
            setBookingError(`Quantity must be between 1 and ${selectedSpace.availableSpaces}`);
            setBookingLoading(false);
            return;
        }

        if (!customerId) {
            setBookingError('You must be logged in to make a booking.');
            setBookingLoading(false);
            return;
        }

        const bookingData = {
            customer: { id: customerId },
            marketSpace: { id: selectedSpace.id },
            bookingDate,
            totalPrice: selectedSpace.price * quantity,
            status: 'PENDING',
            startDate,
            endDate,
            quantity,
            space_number: selectedSpaceNumber,
            statusUpdatedAt: new Date().toISOString(),
        };

        try {
            await axios.post('http://localhost:8080/api/bookings', bookingData);
            setBookingSuccess('Booking successful!');
            await fetchMarketSpaces();
            const updatedSpace = marketSpaces.find(s => s.id === selectedSpace.id);
            if (updatedSpace) setSelectedSpace(updatedSpace);
            setTimeout(() => closeBookingForm(), 2000);
        } catch (err) {
            setBookingError('Booking failed: ' + err.message);
        } finally {
            setBookingLoading(false);
        }
    };

    const getBookedSpaces = (bookings) => {
        const bookedSpacesWithStatus = new Map();
        bookings.forEach(booking => {
            if (booking.space_number !== null) {
                if (booking.status !== 'CANCELLED') {
                    bookedSpacesWithStatus.set(booking.space_number, booking.status);
                }
            }
        });
        return bookedSpacesWithStatus;
    };

    return (
        <div className="d-flex flex-column min-vh-100">
            <Header />
            <div className="d-flex flex-grow-1">
                <Sidebar />
                <main className="flex-grow-1" style={{ backgroundColor: '#f8f9fa' }}>
                    <div className="container py-5">
                        <button className="btn btn-secondary mb-4" onClick={() => navigate(-1)}>
                            &larr; Back
                        </button>

                        <div className="mb-4">
                            <h5>Color Legend:</h5>
                            <div className="d-flex align-items-center gap-3">
                                <span style={{ width: '20px', height: '20px', backgroundColor: '#0d6efd', display: 'inline-block' }}></span>
                                <span>Available</span>
                                <span style={{ width: '20px', height: '20px', backgroundColor: 'grey', display: 'inline-block' }}></span>
                                <span>Waiting for payment</span>
                                <span style={{ width: '20px', height: '20px', backgroundColor: 'green', display: 'inline-block' }}></span>
                                <span>Booked</span>
                            </div>
                        </div>

                        {loading && <div>Loading market spaces...</div>}
                        {error && <div className="alert alert-danger">{error}</div>}
                        {!loading && !error && Object.keys(groupedSpaces).length === 0 && (
                            <div>No market spaces found for this floor.</div>
                        )}
                        {!loading && !error && Object.keys(groupedSpaces).length > 0 && (
                            <>
                                <h2>Market Spaces for Floor {floorId}</h2>
                                <div className="mt-3">
                                    {Object.entries(groupedSpaces).map(([type, group]) => {
                                        const spaces = group.spaces;
                                        const totalSpaces = group.totalSpaces;
                                        const bookedSpacesWithStatus = getBookedSpaces(spaces.flatMap(s => s.bookings));
                                        const singleSpace = spaces[0];

                                        return (
                                            <div key={type} className="mb-4 p-3 border rounded shadow-sm">
                                                <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center mb-3">
                                                    {singleSpace.image?.data && imageUrls[singleSpace.id] && (
                                                        <img
                                                            src={imageUrls[singleSpace.id]}
                                                            alt={singleSpace.title}
                                                            className="market-space-image rounded me-md-3 mb-3 mb-md-0"
                                                        />
                                                    )}
                                                    <div>
                                                        <h4 className="mb-1">{singleSpace.title} ({type})</h4>
                                                        <p className="mb-1">Price: ${singleSpace.price}</p>
                                                        <p className="mb-0">Total Spaces: {totalSpaces}</p>
                                                    </div>
                                                </div>
                                                <div className="d-flex flex-wrap gap-2">
                                                    {[...Array(totalSpaces)].map((_, index) => {
                                                        const displayIndex = index + 1;
                                                        const bookingStatus = bookedSpacesWithStatus.get(displayIndex);
                                                        const isBooked = !!bookingStatus;
                                                        const isClickable = !isBooked;

                                                        let backgroundColor;
                                                        if (bookingStatus === 'PENDING') {
                                                            backgroundColor = 'grey';
                                                        } else if (bookingStatus === 'APPROVED') {
                                                            backgroundColor = 'green';
                                                        } else {
                                                            backgroundColor = '#0d6efd';
                                                        }

                                                        return (
                                                            <div
                                                                key={`${type}-${displayIndex}`}
                                                                className={`space-item d-flex flex-column align-items-center justify-content-center p-2 rounded text-center`}
                                                                style={{
                                                                    width: '50px',
                                                                    height: '50px',
                                                                    backgroundColor: backgroundColor,
                                                                    color: 'white',
                                                                    cursor: isClickable ? 'pointer' : 'not-allowed',
                                                                    opacity: isBooked ? 0.9 : 1,
                                                                    fontSize: '0.8rem',
                                                                }}
                                                                onClick={() => isClickable && openBookingForm(singleSpace, displayIndex)}
                                                                title={
                                                                    isBooked
                                                                        ? `${type} - Space ${displayIndex} is ${bookingStatus}`
                                                                        : `${type} - Space ${displayIndex} is available`
                                                                }
                                                            >
                                                                <span>{displayIndex}</span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </>
                        )}

                        {selectedSpace && (
                            <div
                                className="modal d-block"
                                tabIndex={-1}
                                role="dialog"
                                style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
                            >
                                <div className="modal-dialog">
                                    <div className="modal-content">
                                        <form onSubmit={handleSubmit}>
                                            <div className="modal-header">
                                                <h5 className="modal-title">Book: {selectedSpace.title}</h5>
                                                <button type="button" className="btn-close" onClick={closeBookingForm}></button>
                                            </div>
                                            <div className="modal-body">
                                                {bookingError && <div className="alert alert-danger">{bookingError}</div>}
                                                {bookingSuccess && <div className="alert alert-success">{bookingSuccess}</div>}

                                                {selectedSpace.image?.data && imageUrls[selectedSpace.id] && (
                                                    <div className="mb-3 text-center">
                                                        <img
                                                            src={imageUrls[selectedSpace.id]}
                                                            alt={selectedSpace.title}
                                                            className="img-fluid rounded"
                                                        />
                                                    </div>
                                                )}

                                                <div className="mb-3">
                                                    <label htmlFor="spaceNumber" className="form-label">
                                                        Selected Space Number
                                                    </label>
                                                    <input
                                                        type="text"
                                                        id="spaceNumber"
                                                        className="form-control"
                                                        value={selectedSpaceNumber}
                                                        disabled
                                                    />
                                                </div>

                                                <div className="mb-3" style={{ display: 'none' }}>
                                                    <label htmlFor="bookingDate" className="form-label">
                                                        Booking Date
                                                    </label>
                                                    <input
                                                        type="date"
                                                        id="bookingDate"
                                                        className="form-control"
                                                        value={bookingDate}
                                                        onChange={(e) => setBookingDate(e.target.value)}
                                                        min={todayISO}
                                                        required
                                                    />
                                                </div>
                                                <div className="mb-3">
                                                    <label htmlFor="startDate" className="form-label">
                                                        Start Date
                                                    </label>
                                                    <input
                                                        type="date"
                                                        id="startDate"
                                                        className="form-control"
                                                        value={startDate}
                                                        onChange={(e) => setStartDate(e.target.value)}
                                                        min={todayISO}
                                                        required
                                                    />
                                                </div>
                                                <div className="mb-3">
                                                    <label htmlFor="endDate" className="form-label">
                                                        End Date
                                                    </label>
                                                    <input
                                                        type="date"
                                                        id="endDate"
                                                        className="form-control"
                                                        value={endDate}
                                                        onChange={(e) => setEndDate(e.target.value)}
                                                        min={startDate || todayISO}
                                                        required
                                                    />
                                                </div>
                                                <div className="mb-3" style={{ display: 'none' }}>
                                                    <label htmlFor="quantity" className="form-label">
                                                        Quantity
                                                    </label>
                                                    <input
                                                        type="number"
                                                        id="quantity"
                                                        className="form-control"
                                                        value={1}
                                                        readOnly
                                                    />
                                                </div>

                                                {bookingSuccess && (
                                                    <div className="alert alert-info mt-2" style={{ fontSize: '0.9rem' }}>
                                                        Remaining spaces: {selectedSpace.availableSpaces}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="modal-footer">
                                                <button type="button" className="btn btn-secondary" onClick={closeBookingForm}>
                                                    Close
                                                </button>
                                                <button type="submit" className="btn btn-primary" disabled={bookingLoading || bookingSuccess !== ''}>
                                                    {bookingLoading ? 'Booking...' : 'Confirm Booking'}
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </main>
            </div>
            <Footer />
            <style>{`
                @media (max-width: 576px) {
                    .space-item {
                        width: 60px !important;
                        height: 60px !important;
                        font-size: 0.7rem !important;
                    }
                    .modal-content {
                        font-size: 0.9rem;
                    }
                }
                .market-space-image {
                    width: 150px;
                    height: 150px;
                    object-fit: cover;
                }
            `}</style>
        </div>
    );
};

export default MarketSpacesInfo;