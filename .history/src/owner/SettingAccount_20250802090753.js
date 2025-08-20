import React, { useState, useEffect } from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import axios from "axios";
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const SettingAccount = () => {
    const [marketOwner, setMarketOwner] = useState({
        id: '',
        name: '',
        username: '',
        email: '',
        phone: '',
        address: '',
        password: '',
        status: '',
        images: null,
        previewImage: ''
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const navigate = useNavigate();

    // Fetch current market owner data
    useEffect(() => {
        const fetchMarketOwner = async () => {
            try {
                // Assuming you have the owner ID stored or you can get it from auth context
                const ownerId = localStorage.getItem('marketOwnerId'); // Or from your auth context
                if (!ownerId) {
                    navigate('/login');
                    return;
                }

                const response = await axios.get(`/api/market-owners/${ownerId}`);
                const data = response.data;

                setMarketOwner({
                    ...data,
                    password: '', // Don't display password hash
                    previewImage: data.images ? `data:image/jpeg;base64,${arrayBufferToBase64(data.images)}` : ''
                });
            } catch (err) {
                setError('Failed to fetch account details');
                toast.error('Failed to load account information');
            } finally {
                setLoading(false);
            }
        };

        fetchMarketOwner();
    }, [navigate]);

    // Helper function to convert ArrayBuffer to base64
    const arrayBufferToBase64 = (buffer) => {
        let binary = '';
        const bytes = new Uint8Array(buffer);
        const len = bytes.byteLength;
        for (let i = 0; i < len; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return window.btoa(binary);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setMarketOwner(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setMarketOwner(prev => ({
                    ...prev,
                    images: file,
                    previewImage: reader.result
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        try {
            const formData = new FormData();
            formData.append('name', marketOwner.name);
            formData.append('username', marketOwner.username);
            formData.append('email', marketOwner.email);
            formData.append('phone', marketOwner.phone);
            formData.append('address', marketOwner.address);
            formData.append('password', marketOwner.password);
            formData.append('status', marketOwner.status);
            if (marketOwner.images instanceof File) {
                formData.append('images', marketOwner.images);
            }

            const response = await axios.patch(
                `/api/market-owners/update/${marketOwner.id}`,
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );

            toast.success('Account updated successfully!');
            // Optionally refresh the data
            const updatedResponse = await axios.get(`/api/market-owners/${marketOwner.id}`);
            setMarketOwner({
                ...updatedResponse.data,
                password: '',
                previewImage: updatedResponse.data.images 
                    ? `data:image/jpeg;base64,${arrayBufferToBase64(updatedResponse.data.images)}` 
                    : ''
            });
        } catch (err) {
            console.error('Update error:', err);
            setError(err.response?.data?.message || 'Failed to update account');
            toast.error(error || 'Update failed');
        } finally {
            setLoading(false);
        }
    };

    const toggleSidebar = () => {
        setSidebarOpen(!sidebarOpen);
    };

    return (
        <div className="flex flex-col min-h-screen">
            <Header toggleSidebar={toggleSidebar} />
            
            <div className="flex flex-1">
                <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
                
                <main className="flex-1 p-6 bg-gray-50">
                    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
                        <h2 className="text-2xl font-bold mb-6 text-gray-800">Account Settings</h2>
                        
                        {error && (
                            <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                                {error}
                            </div>
                        )}

                        {loading ? (
                            <div className="text-center py-10">Loading account details...</div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="flex flex-col md:flex-row gap-6">
                                    {/* Left column - Image upload */}
                                    <div className="w-full md:w-1/3">
                                        <div className="mb-4">
                                            <label className="block text-gray-700 mb-2">Profile Image</label>
                                            <div className="flex items-center space-x-4">
                                                <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-200">
                                                    {marketOwner.previewImage ? (
                                                        <img 
                                                            src={marketOwner.previewImage} 
                                                            alt="Profile" 
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-gray-500">
                                                            No Image
                                                        </div>
                                                    )}
                                                </div>
                                                <div>
                                                    <input
                                                        type="file"
                                                        id="images"
                                                        name="images"
                                                        onChange={handleImageChange}
                                                        accept="image/*"
                                                        className="hidden"
                                                    />
                                                    <label
                                                        htmlFor="images"
                                                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 cursor-pointer"
                                                    >
                                                        Change Image
                                                    </label>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right column - Form fields */}
                                    <div className="w-full md:w-2/3 space-y-4">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label htmlFor="name" className="block text-gray-700 mb-1">
                                                    Full Name
                                                </label>
                                                <input
                                                    type="text"
                                                    id="name"
                                                    name="name"
                                                    value={marketOwner.name}
                                                    onChange={handleChange}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                    required
                                                />
                                            </div>

                                            <div>
                                                <label htmlFor="username" className="block text-gray-700 mb-1">
                                                    Username
                                                </label>
                                                <input
                                                    type="text"
                                                    id="username"
                                                    name="username"
                                                    value={marketOwner.username}
                                                    onChange={handleChange}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label htmlFor="email" className="block text-gray-700 mb-1">
                                                Email
                                            </label>
                                            <input
                                                type="email"
                                                id="email"
                                                name="email"
                                                value={marketOwner.email}
                                                onChange={handleChange}
                                                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label htmlFor="phone" className="block text-gray-700 mb-1">
                                                    Phone Number
                                                </label>
                                                <input
                                                    type="tel"
                                                    id="phone"
                                                    name="phone"
                                                    value={marketOwner.phone || ''}
                                                    onChange={handleChange}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                />
                                            </div>

                                            <div>
                                                <label htmlFor="address" className="block text-gray-700 mb-1">
                                                    Address
                                                </label>
                                                <input
                                                    type="text"
                                                    id="address"
                                                    name="address"
                                                    value={marketOwner.address || ''}
                                                    onChange={handleChange}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label htmlFor="password" className="block text-gray-700 mb-1">
                                                New Password (leave blank to keep current)
                                            </label>
                                            <input
                                                type="password"
                                                id="password"
                                                name="password"
                                                value={marketOwner.password}
                                                onChange={handleChange}
                                                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="Enter new password"
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor="status" className="block text-gray-700 mb-1">
                                                Account Status
                                            </label>
                                            <select
                                                id="status"
                                                name="status"
                                                value={marketOwner.status}
                                                onChange={handleChange}
                                                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            >
                                                <option value="Active">Active</option>
                                                <option value="Inactive">Inactive</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-end space-x-4 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => navigate(-1)}
                                        className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-100"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-blue-400"
                                    >
                                        {loading ? 'Saving...' : 'Save Changes'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </main>
            </div>
            
            <Footer />
        </div>
    );
};

export default SettingAccount;