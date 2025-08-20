import React, { useState, useEffect } from 'react';
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; // Import useNavigate

const API_BASE_URL = 'http://localhost:8080/api/market-owners';

const ManageMarketOwners = () => {
    const [marketOwners, setMarketOwners] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const navigate = useNavigate(); // Initialize useNavigate

    useEffect(() => {
        fetchMarketOwners();
    }, []);

    const fetchMarketOwners = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(API_BASE_URL);
            setMarketOwners(response.data);
        } catch (err) {
            console.error("Error fetching market owners:", err);
            setError("Failed to fetch market owners. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
    };

    const handleStatusFilterChange = (e) => {
        setFilterStatus(e.target.value);
    };

    // New function to navigate to the Add Market Owner form
    const handleNavigateToAddOwner = () => {
        navigate('/add-market-owner'); // Navigate to the route defined in App.js
    };

    const handleViewDetails = (ownerId) => {
        alert(`Viewing details for market owner ID: ${ownerId}`);
    };

    const handleEditOwner = async (ownerId) => {
        const ownerToEdit = marketOwners.find(owner => owner.id === ownerId);
        if (!ownerToEdit) return;

        const updatedName = prompt(`Enter new name for ${ownerToEdit.name}:`, ownerToEdit.name);
        if (updatedName === null || updatedName.trim() === "") {
            return;
        }

        const updatedOwner = { ...ownerToEdit, name: updatedName };

        try {
            const response = await axios.put(`${API_BASE_URL}/${ownerId}`, updatedOwner);
            setMarketOwners(marketOwners.map(owner =>
                owner.id === ownerId ? response.data : owner
            ));
            alert(`Market owner ${updatedName} updated successfully!`);
        } catch (err) {
            console.error("Error updating market owner:", err);
            alert("Failed to update market owner.");
        }
    };

    const handleToggleStatus = async (ownerId, currentStatus) => {
        const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
        if (window.confirm(`Are you sure you want to ${newStatus.toLowerCase()} market owner ${ownerId}?`)) {
            try {
                const ownerToUpdate = marketOwners.find(owner => owner.id === ownerId);
                if (!ownerToUpdate) {
                    alert("Owner not found for status update.");
                    return;
                }
                const updatedOwner = { ...ownerToUpdate, status: newStatus };
                const response = await axios.put(`${API_BASE_URL}/${ownerId}`, updatedOwner);

                setMarketOwners(marketOwners.map(owner =>
                    owner.id === ownerId ? response.data : owner
                ));
                alert(`Market owner ${ownerId} status changed to ${newStatus}.`);
            } catch (err) {
                console.error("Error toggling status:", err);
                alert("Failed to update market owner status.");
            }
        }
    };

    const filteredMarketOwners = marketOwners.filter(owner => {
        const matchesSearch = searchTerm === '' ||
            owner.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            owner.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
            owner.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            owner.phone.includes(searchTerm) ||
            owner.market.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = filterStatus === 'All' || owner.status === filterStatus;

        return matchesSearch && matchesStatus;
    });

    if (loading) {
        return (
            <div className="d-flex flex-column min-vh-100 justify-content-center align-items-center">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-3">Loading market owners...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="d-flex flex-column min-vh-100 justify-content-center align-items-center text-danger">
                <i className="bi bi-exclamation-triangle fs-1"></i>
                <p className="mt-3">{error}</p>
                <button className="btn btn-primary mt-2" onClick={fetchMarketOwners}>Retry</button>
            </div>
        );
    }

    return (
        <div className="d-flex flex-column min-vh-100" style={{ backgroundColor: "#f5f7fa" }}>
            <Header />
            <div className="d-flex flex-grow-1">
                <Sidebar userRole="Admin" />
                <main className="flex-grow-1 overflow-auto p-3" style={{ backgroundColor: "#f8f9fa" }}>
                    <div className="container-fluid mt-4">
                        <div className="card shadow-lg p-4 bg-white border-0 rounded-4">
                            <h2 className="mb-4 text-primary fw-bold"><i className="bi bi-shop-window me-3"></i>Manage Market Owners</h2>
                            <p className="mb-4 text-muted lead">View, search, and manage all market owner accounts in the system. You can update their profiles or change their access status, and see which market they manage.</p>

                            <div className="card shadow-sm p-3 mb-4 bg-light rounded-3">
                                <div className="row g-3 align-items-center">
                                    <div className="col-md-6">
                                        <div className="input-group">
                                            <span className="input-group-text bg-white border-end-0"><i className="bi bi-search"></i></span>
                                            <input
                                                type="text"
                                                className="form-control border-start-0"
                                                placeholder="Search by name, market, email, or phone..."
                                                value={searchTerm}
                                                onChange={handleSearchChange}
                                            />
                                        </div>
                                    </div>
                                    <div className="col-md-3">
                                        <select
                                            className="form-select"
                                            value={filterStatus}
                                            onChange={handleStatusFilterChange}
                                        >
                                            <option value="All">All Statuses</option>
                                            <option value="Active">Active</option>
                                            <option value="Inactive">Inactive</option>
                                        </select>
                                    </div>
                                    <div className="col-md-3 text-end">
                                        <button className="btn btn-success" onClick={handleNavigateToAddOwner}> {/* Changed onClick handler */}
                                            <i className="bi bi-person-add me-2"></i>Add New Market Owner
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="card shadow-lg p-4 bg-white rounded-3">
                                <div className="table-responsive">
                                    <table className="table table-hover table-striped align-middle">
                                        <thead className="table-dark">
                                            <tr>
                                                <th scope="col">#</th>
                                                <th scope="col">Full Name</th>
                                                <th scope="col">Username</th>
                                                <th scope="col">Email</th>
                                                <th scope="col">Phone</th>
                                                <th scope="col">Managed Market</th>
                                                <th scope="col">Status</th>
                                                <th scope="col">Joined Date</th>
                                                <th scope="col">Last Login</th>
                                                <th scope="col" className="text-center">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredMarketOwners.length > 0 ? (
                                                filteredMarketOwners.map((owner, index) => (
                                                    <tr key={owner.id}>
                                                        <td>{index + 1}</td>
                                                        <td>{owner.name}</td>
                                                        <td>{owner.username}</td>
                                                        <td>{owner.email}</td>
                                                        <td>{owner.phone}</td>
                                                        <td>{owner.market}</td>
                                                        <td>
                                                            <span className={`badge ${owner.status === 'Active' ? 'bg-success' : 'bg-danger'}`}>
                                                                {owner.status}
                                                            </span>
                                                        </td>
                                                        <td>{owner.joinedDate}</td>
                                                        <td>{new Date(owner.lastLogin).toLocaleString()}</td>
                                                        <td className="text-center">
                                                            <div className="d-flex justify-content-center gap-2">
                                                                <button
                                                                    className="btn btn-sm btn-outline-info"
                                                                    onClick={() => handleViewDetails(owner.id)}
                                                                    title="View Owner Details"
                                                                >
                                                                    <i className="bi bi-eye"></i>
                                                                </button>
                                                                <button
                                                                    className="btn btn-sm btn-outline-primary"
                                                                    onClick={() => handleEditOwner(owner.id)}
                                                                    title="Edit Owner Profile"
                                                                >
                                                                    <i className="bi bi-pencil"></i>
                                                                </button>
                                                                <button
                                                                    className={`btn btn-sm ${owner.status === 'Active' ? 'btn-outline-danger' : 'btn-outline-success'}`}
                                                                    onClick={() => handleToggleStatus(owner.id, owner.status)}
                                                                    title={owner.status === 'Active' ? 'Deactivate Owner' : 'Activate Owner'}
                                                                >
                                                                    <i className={`bi ${owner.status === 'Active' ? 'bi-person-x' : 'bi-person-check'}`}></i>
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="10" className="text-center py-4 text-muted">No market owners found matching your criteria.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                <nav aria-label="Market owner pagination" className="mt-4">
                                    <ul className="pagination justify-content-center">
                                        <li className="page-item disabled">
                                            <a className="page-link" href="#!" role="button" aria-label="Previous">
                                                <span aria-hidden="true">&laquo;</span>
                                            </a>
                                        </li>
                                        <li className="page-item active">
                                            <a className="page-link" href="#!" role="button">1</a>
                                        </li>
                                        <li className="page-item">
                                            <a className="page-link" href="#!" role="button">2</a>
                                        </li>
                                        <li className="page-item">
                                            <a className="page-link" href="#!" role="button">3</a>
                                        </li>
                                        <li className="page-item">
                                            <a className="page-link" href="#!" role="button" aria-label="Next">
                                                <span aria-hidden="true">&raquo;</span>
                                            </a>
                                        </li>
                                    </ul>
                                </nav>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
            <Footer />
        </div>
    );
};

export default ManageMarketOwners;