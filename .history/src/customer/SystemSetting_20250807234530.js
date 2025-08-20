import React, { useState } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { useEffect } from 'react'; 

const SystemSetting = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  const customerId = user?.id;

  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    images: null, // ✅ changed from image to images
  });
  useEffect(() => {
  const fetchCustomer = async () => {
    if (!customerId) return;

    try {
      const res = await fetch(`http://localhost:8080/api/customers/${customerId}`);
      const data = await res.json();

      setFormData(prev => ({
        ...prev,
        fullname: data.fullname || '',
        email: data.email || '',
        phone: data.phone || '',
        address: data.address || '',
        images: null, // Image file won't be set here
      }));
    } catch (error) {
      console.error("Error fetching customer:", error);
    }
  };

  fetchCustomer();
}, [customerId]);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'file' ? files[0] : value,
    });
  };
const handleSubmit = async (e) => {
  e.preventDefault();

  if (!customerId) {
    alert("Customer not logged in.");
    return;
  }

  const formDataToSend = new FormData();
  formDataToSend.append('fullname', formData.fullname);
  formDataToSend.append('email', formData.email);
  formDataToSend.append('phone', formData.phone || '');
  formDataToSend.append('address', formData.address || '');
  if (formData.password && formData.password.trim()) {
    formDataToSend.append('password', formData.password);
  }
  if (formData.images) {
    formDataToSend.append('image', formData.images); // ✅ match backend param
  }

  try {
    const response = await fetch(`http://localhost:8080/api/customers/update/${customerId}`, {
      method: 'PUT', // ✅ Match backend
      body: formDataToSend,
    });

    const result = await response.text();

    if (response.ok) {
      alert("Settings updated successfully!");
    } else {
      alert("Failed to update settings: " + result);
    }
  } catch (error) {
    console.error("Error submitting form:", error);
    alert("Error occurred while updating settings.");
  }
};

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-4" style={{ backgroundColor: '#f8f9fa' }}>
          <h2>System Settings</h2>
          <p>Update your system configuration and personal details here.</p>

          <form onSubmit={handleSubmit} className="mb-4 p-4 border rounded bg-white">
            <h4>General Settings</h4>

            <div className="row mb-3">
              <div className="col-md-6">
                <label htmlFor="fullname" className="form-label">Name</label>
                <input
                  type="text"
                  id="fullname"
                  fullname="fullname"
                  className="form-control"
                  value={formData.fullname}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="username" className="form-label">Username</label>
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
                <label htmlFor="email" className="form-label">Email</label>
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
                <label htmlFor="phone" className="form-label">Phone</label>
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
                <label htmlFor="address" className="form-label">Address</label>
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
                <label htmlFor="password" className="form-label">Password</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  className="form-control"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-md-6">
                <label htmlFor="images" className="form-label">Profile Image</label>
                <input
                  type="file"
                  id="images"
                  name="images"
                  className="form-control"
                  onChange={handleChange}
                  accept="image/*"
                />
              </div>
            </div>

            <div className="d-flex justify-content-end mt-4">
              <button type="submit" className="btn btn-primary">Save Settings</button>
            </div>
          </form>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default SystemSetting;
