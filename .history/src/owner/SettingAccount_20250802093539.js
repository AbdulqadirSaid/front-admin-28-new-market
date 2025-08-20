import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const SettingAccount = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const marketOwnerId = user?.id;

  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    status: 'Active',
    images: null,
    previewImage: '',
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!marketOwnerId) {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const res = await axios.get(`/api/market-owners/${marketOwnerId}`);
        const data = res.data;

        // If images stored as byte[], convert to base64 for preview
        let preview = '';
        if (data.images) {
          // assuming data.images is an array of bytes or base64 string
          if (typeof data.images === 'string') {
            preview = `data:image/jpeg;base64,${data.images}`;
          } else {
            // Convert byte array to base64 string
            const base64 = arrayBufferToBase64(data.images);
            preview = `data:image/jpeg;base64,${base64}`;
          }
        }

        setFormData({
          name: data.name || '',
          username: data.username || '',
          email: data.email || '',
          phone: data.phone || '',
          address: data.address || '',
          password: '',
          status: data.status || 'Active',
          images: null,
          previewImage: preview,
        });
        setLoading(false);
      } catch (err) {
        setError('Failed to load account details.');
        setLoading(false);
      }
    };

    fetchData();
  }, [marketOwnerId, navigate]);

  // Helper to convert byte array to base64 string
  const arrayBufferToBase64 = (buffer) => {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    bytes.forEach((b) => (binary += String.fromCharCode(b)));
    return window.btoa(binary);
  };

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === 'file') {
      const file = files[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFormData((prev) => ({
            ...prev,
            images: file,
            previewImage: reader.result,
          }));
        };
        reader.readAsDataURL(file);
      }
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!marketOwnerId) {
      alert('User not logged in');
      setLoading(false);
      return;
    }

    try {
      const dataToSend = new FormData();
      dataToSend.append('name', formData.name);
      dataToSend.append('username', formData.username);
      dataToSend.append('email', formData.email);
      dataToSend.append('phone', formData.phone || '');
      dataToSend.append('address', formData.address || '');
      dataToSend.append('status', formData.status);
      if (formData.password) dataToSend.append('password', formData.password);
      if (formData.images) dataToSend.append('images', formData.images);

      await axios.put(`/api/market-owners/${marketOwnerId}`, dataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      alert('Account updated successfully!');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to update account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4" style={{ backgroundColor: '#f8f9fa' }}>
          <h2>Account Settings</h2>
          <p>Update your account details and profile image.</p>

          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          {loading ? (
            <div>Loading...</div>
          ) : (
            <form onSubmit={handleSubmit} className="mb-4 p-4 border rounded bg-white">
              <div className="row mb-3">
                <div className="col-md-6">
                  <label htmlFor="name" className="form-label">
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    className="form-control"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label htmlFor="username" className="form-label">
                    Username
                  </label>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    className="form-control"
                    value={formData.username}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <label htmlFor="email" className="form-label">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    className="form-control"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label htmlFor="phone" className="form-label">
                    Phone
                  </label>
                  <input
                    type="text"
                    id="phone"
                    name="phone"
                    className="form-control"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <label htmlFor="address" className="form-label">
                    Address
                  </label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    className="form-control"
                    value={formData.address}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label htmlFor="password" className="form-label">
                    New Password (leave blank to keep current)
                  </label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    className="form-control"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter new password"
                  />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <label htmlFor="image" className="form-label">
                    Profile Image
                  </label>
                  {formData.previewImage && (
                    <div className="mb-2">
                      <img
                        src={formData.previewImage}
                        alt="Profile Preview"
                        style={{ width: '150px', height: '150px', objectFit: 'cover', borderRadius: '50%' }}
                      />
                    </div>
                  )}
                  <input
                    type="file"
                    id="image"
                    name="image"
                    className="form-control"
                    onChange={handleChange}
                    accept="image/*"
                  />
                </div>

                <div className="col-md-6">
                  <label htmlFor="status" className="form-label">
                    Account Status
                  </label>
                  <select
                    id="status"
                    name="status"
                    className="form-select"
                    value={formData.status}
                    onChange={handleChange}
                    required
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="d-flex justify-content-end mt-4">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default SettingAccount;
