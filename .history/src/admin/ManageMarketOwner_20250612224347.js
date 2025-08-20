import React, { useState, useEffect } from 'react';
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_BASE_URL = 'http://localhost:8080/api/market-owners';

const ManageMarketOwners = () => {
    const [marketOwners, setMarketOwners] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const navigate = useNavigate();

    useEffect(() => {
        fetchMarketOwners();
    }, []);

    const fetchMarketOwners = async () => {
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

    const handleNavigateToAddOwner = () => {
        navigate('/add-market-owner');
    };

    const handleViewDetails = (ownerId) => {
        navigate(`/market-owners/${ownerId}`);
    };

    const handleEditOwner = (ownerId) => {
        navigate(`/edit-market-owner/${ownerId}`);
    };

    const handleToggleStatus = async (ownerId, currentStatus) => {
        const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
        if (window.confirm(`Change status to ${newStatus}?`)) {
            try {
                const response = await axios.patch(`${API_BASE_URL}/${ownerId}/status`, { status: newStatus });
                setMarketOwners(marketOwners.map(owner => 
                    owner.id === ownerId ? response.data : owner
                ));
            } catch (err) {
                console.error("Error updating status:", err);
                alert("Failed to update status");
            }
        }
    };

    const handleDeleteOwner = async (ownerId) => {
        if (window.confirm("Are you sure you want to delete this market owner?")) {
            try {
                await axios.delete(`${API_BASE_URL}/${ownerId}`);
                setMarketOwners(marketOwners.filter(owner => owner.id !== ownerId));
            } catch (err) {
                console.error("Error deleting owner:", err);
                alert("Failed to delete market owner");
            }
        }
    };

    const filteredMarketOwners = marketOwners.filter(owner => {
        const matchesSearch = searchTerm === '' ||
            owner.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            owner.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            owner.phone?.includes(searchTerm) ||
            owner.market?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = filterStatus === 'All' || owner.status === filterStatus;

        return matchesSearch && matchesStatus;
    });

    if (loading) return <div className="text-center py-5">Loading...</div>;
    if (error) return <div className="alert alert-danger">{error}</div>;

    return (
        <div className="d-flex flex-column min-vh-100">
            <Header />
            <div className="d-flex flex-grow-1">
                <Sidebar userRole="Admin" />
                <main className="flex-grow-1 p-3">
                    <div className="container-fluid">
                        <div className="card shadow mb-4">
                            <div className="card-header py-3 d-flex justify-content-between align-items-center">
                                <h5 className="m-0 font-weight-bold">Market Owners</h5>
                                <button className="btn btn-primary" onClick={handleNavigateToAddOwner}>
                                    Add Market Owner
                                </button>
                            </div>
                            <div className="card-body">
                                <div className="row mb-3">
                                    <div className="col-md-6">
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Search..."
                                            value={searchTerm}
                                            onChange={handleSearchChange}
                                        />
                                    </div>
                                    <div className="col-md-3">
                                        <select
                                            className="form-control"
                                            value={filterStatus}
                                            onChange={handleStatusFilterChange}
                                        >
                                            <option value="All">All Statuses</option>
                                            <option value="Active">Active</option>
                                            <option value="Inactive">Inactive</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="table-responsive">
                                    <table className="table table-bordered">
                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                <th>Email</th>
                                                <th>Phone</th>
                                                <th>Market</th>
                                                <th>Status</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredMarketOwners.map(owner => (
                                                <tr key={owner.id}>
                                                    <td>{owner.name}</td>
                                                    <td>{owner.email}</td>
                                                    <td>{owner.phone}</td>
                                                    <td>{owner.market}</td>
                                                    <td>
                                                        <span className={`badge ${owner.status === 'Active' ? 'bg-success' : 'bg-danger'}`}>
                                                            {owner.status}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <button 
                                                            className="btn btn-sm btn-info mr-2"
                                                            onClick={() => handleViewDetails(owner.id)}
                                                        >
                                                            View
                                                        </button>
                                                        <button 
                                                            className="btn btn-sm btn-primary mr-2"
                                                            onClick={() => handleEditOwner(owner.id)}
                                                        >
                                                            Edit
                                                        </button>
                                                        <button 
                                                            className="btn btn-sm btn-warning mr-2"
                                                            onClick={() => handleToggleStatus(owner.id, owner.status)}
                                                        >
                                                            {owner.status === 'Active' ? 'Deactivate' : 'Activate'}
                                                        </button>
                                                        <button 
                                                            className="btn btn-sm btn-danger"
                                                            onClick={() => handleDeleteOwner(owner.id)}
                                                        >
                                                            Delete
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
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