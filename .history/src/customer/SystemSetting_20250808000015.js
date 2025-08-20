import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';

const SystemSetting = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  const emailFromUser = user?.email;

  const [customerId, setCustomerId] = useState(null);
  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    images: null, // For file input
  });

  // Fetch customer data by email on mount
  useEffect(() => {
    const fetchCustomer = async () => {
      if (!emailFromUser) return;

      try {
        const res = await fetch(`http://localhost:8080/api/customers/by-email/${emailFromUser}`);
        if (!res.ok) throw new Error("Failed to fetch customer");
        const data = await res.json();

        setCustomerId(data.id); // Save ID for updates

        setFormData({
          fullname: data.fullname || '',
          email: data.email || '',
          phone: data.phone || '',
          address: data.address || '',
          password: '',
          images: null,
        });
      } catch (error) {
        console.error("Error fetching customer:", error);
      }
    };

    fetchCustomer();
  }, [emailFromUser]);

  // Handle input changes (including file)
  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'file' ? files[0] : value,
    }));
  };

  // Submit update form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!customerId) {
      alert("Customer not logged in or data not loaded.");
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append('fullname', formData.fullname);
    formDataToSend.append('email', formData.email);
    formDataToSend.append('phone', formData.phone || '');
    formDataToSend.append('address', formData.address || '');
    if (formData.password?.trim()) {
      formDataToSend.append('password', formData.password);
    }
    if (formData.images) {
      formDataToSend.append('image', formData.images);
    }

    try {
      const response = await fetch(`http://localhost:8080/api/customers/update/${customerId}`, {
        method: 'PUT',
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

          <form onSubmit={handleSubmit} className="mb-4 p-4 border rounded bg-white" encType="multipart/form-data">
            <h4>General Settings</h4>

            <div className="row mb-3">
              <div className="col-md-6">
                <label htmlFor="fullname" className="form-label">Full Name</label>
                <input
                  type="text"
                  id="fullname"
                  name="fullname"
                  className="form-control"
                  value={formData.fullname}
                  onChange={handleChange}
                  required
                />
              </div>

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
            </div>

            <div className="row mb-3">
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
            </div>

            <div className="row mb-3">
              <div className="col-md-6">
                <label htmlFor="password" className="form-label">Password</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  className="form-control"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Leave blank to keep current password"
                />
              </div>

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
