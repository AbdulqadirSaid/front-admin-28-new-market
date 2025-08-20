import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';

const SystemSetting = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  const customerId = user?.id;

  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    image: null,
    previewImage: null,
  });

  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Optional: Load existing customer data
  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        const res = await fetch(`http://localhost:8080/api/customers/${customerId}`);
        const data = await res.json();

        setFormData(prev => ({
          ...prev,
          fullname: data.fullname || '',
          email: data.email || '',
          phone: data.phone || '',
          address: data.address || '',
        }));
      } catch (err) {
        setError("Failed to load customer data.");
      }
    };

    if (customerId) {
      fetchCustomer();
    }
  }, [customerId]);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;

    if (type === 'file') {
      const file = files[0];
      if (file && file.size > 2 * 1024 * 1024) {
        setError("Image size should be less than 2MB");
        return;
      }
      setFormData(prev => ({
        ...prev,
        image: file,
        previewImage: URL.createObjectURL(file),
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }));
    }

    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!customerId) {
      alert("User not logged in.");
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append('fullname', formData.fullname);
    formDataToSend.append('email', formData.email);
    formDataToSend.append('phone', formData.phone);
    formDataToSend.append('address', formData.address);
    if (formData.password.trim()) {
      formDataToSend.append('password', formData.password);
    }
    if (formData.image) {
      formDataToSend.append('image', formData.image);
    }

    try {
      const response = await fetch(`http://localhost:8080/api/customers/update/${customerId}`, {
        method: 'PUT',
        body: formDataToSend,
      });

      const result = await response.text();

      if (response.ok) {
        setSuccess("Account updated successfully!");
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError("Failed to update account: " + result);
      }
    } catch (err) {
      setError("Error while submitting form.");
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4" style={{ backgroundColor: '#f8f9fa' }}>
          <h2>System Settings</h2>

          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <form onSubmit={handleSubmit} className="p-4 bg-white border rounded shadow-sm">
            <div className="mb-3">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                className="form-control"
                name="fullname"
                value={formData.fullname}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Email *</label>
              <input
                type="email"
                className="form-control"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Phone</label>
              <input
                type="text"
                className="form-control"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Address *</label>
              <input
                type="text"
                className="form-control"
                name="address"
                value={formData.address}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">New Password (leave blank to keep current)</label>
              <input
                type="password"
                className="form-control"
                name="password"
                value={formData.password}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Profile Image</label>
              <input
                type="file"
                className="form-control"
                name="image"
                accept="image/*"
                onChange={handleChange}
              />
              {formData.previewImage && (
                <img
                  src={formData.previewImage}
                  alt="Preview"
                  className="mt-2 rounded"
                  style={{ width: '120px', height: '120px', objectFit: 'cover' }}
                />
              )}
            </div>

            <div className="d-flex justify-content-end">
              <button type="submit" className="btn btn-primary px-4">
                Update Account
              </button>
            </div>
          </form>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default SystemSetting;
