import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';

// Helper function to convert the image byte array to a Blob URL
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
    }, [floorId]);

    useEffect(() => {
        return () => {
            Object.values(imageUrls).forEach(URL.revokeObjectURL);
        };
    }, [imageUrls]);

    const TZS_CONVERSION_RATE = 2500;
    const formatPriceInTZS = (price) => {
        const tzsPrice = price * TZS_CONVERSION_RATE;
        return tzsPrice.toLocaleString('en-TZ', {
            style: 'currency',
            currency: 'TZS',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        });
    };

    const groupedSpaces = useMemo(() => {
        const grouped = marketSpaces.reduce((acc, space) => {
            const { type, ...rest } = space;
            if (!acc[type]) {
                acc[type] = { totalSpaces: 0, spaces: [], singleSpace: null };
            }
            // Sum the totalSpaces for all spaces of this type
            acc[type].totalSpaces = rest.totalSpaces;
            // Use the first space to represent the type
            if (!acc[type].singleSpace) {
                acc[type].singleSpace = rest;
            }
            return acc;
        }, {});
        return grouped;
    }, [marketSpaces]);

    const openBookingForm = (space) => {
        setSelectedSpace(space);
        setBookingDate(new Date().toISOString().split('T')[0]);
        setStartDate('');
        setEndDate('');
        setQuantity(1);
        setBookingError('');
        setBookingSuccess('');
    };

    const closeBookingForm = () => {
        setSelectedSpace(null);
        setBookingError('');
        setBookingSuccess('');
        setBookingLoading(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setBookingError('');
        setBookingSuccess('');
        setBookingLoading(true);

        if (!startDate || !endDate) {
            setBookingError('Please fill all date fields.');
            setBookingLoading(false);
            return;
        }

        const diffDays = (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24);
        if (diffDays < 30) {
            setBookingError('The booking period must be at least 30 days.');
            setBookingLoading(false);
            return;
        }

        if (quantity < 1 || quantity > selectedSpace.totalSpaces) {
            setBookingError(`Quantity must be between 1 and ${selectedSpace.totalSpaces}`);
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
            bookingDate: new Date().toISOString().split('T')[0],
            totalPrice: selectedSpace.price * quantity,
            status: 'PENDING',
            startDate,
            endDate,
            quantity,
        };

        try {
            await axios.post('http://localhost:8080/api/bookings', bookingData);
            setBookingSuccess('Booking successful!');
            await fetchMarketSpaces(); // Re-fetch the data to get the updated space count
            setTimeout(() => closeBookingForm(), 2000);
        } catch (err) {
            setBookingError('Booking failed: ' + err.message);
        } finally {
            setBookingLoading(false);
        }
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
                                        const singleSpace = group.singleSpace;
                                        const totalSpaces = group.totalSpaces;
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
                                                        <p className="mb-1">Price: {formatPriceInTZS(singleSpace.price)}</p>
                                                        <p className="mb-0">Total Spaces: {totalSpaces}</p>
                                                        {totalSpaces > 0 ? (
                                                            <button
                                                                className="btn btn-primary mt-2"
                                                                onClick={() => openBookingForm(singleSpace)}
                                                            >
                                                                Book a Space
                                                            </button>
                                                        ) : (
                                                            <div className="mt-2 text-danger">Sold Out</div>
                                                        )}
                                                    </div>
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
                                                    <label htmlFor="quantity" className="form-label">Quantity</label>
                                                    <input
                                                        type="number"
                                                        id="quantity"
                                                        className="form-control"
                                                        value={quantity}
                                                        onChange={(e) => setQuantity(Number(e.target.value))}
                                                        min="1"
                                                        max={selectedSpace.totalSpaces}
                                                        required
                                                    />
                                                </div>
                                                <div className="mb-3">
                                                    <label htmlFor="startDate" className="form-label">Start Date</label>
                                                    <input
                                                        type="date"
                                                        id="startDate"
                                                        className="form-control"
                                                        value={startDate}
                                                        onChange={(e) => setStartDate(e.target.value)}
                                                        min={new Date().toISOString().split('T')[0]}
                                                        required
                                                    />
                                                </div>
                                                <div className="mb-3">
                                                    <label htmlFor="endDate" className="form-label">End Date</label>
                                                    <input
                                                        type="date"
                                                        id="endDate"
                                                        className="form-control"
                                                        value={endDate}
                                                        onChange={(e) => setEndDate(e.target.value)}
                                                        min={startDate || new Date().toISOString().split('T')[0]}
                                                        required
                                                    />
                                                </div>
                                                {bookingSuccess && (
                                                    <div className="alert alert-info mt-2" style={{ fontSize: '0.9rem' }}>
                                                        Remaining spaces: {selectedSpace.totalSpaces - quantity}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="modal-footer">
                                                <button type="button" className="btn btn-secondary" onClick={closeBookingForm}>Close</button>
                                                <button type="submit" className="btn btn-primary" disabled={bookingLoading || bookingSuccess !== '' || quantity < 1 || quantity > selectedSpace.totalSpaces}>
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