import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';

const SystemSetting = () => {
  // Get user object from localStorage
  const user = JSON.parse(localStorage.getItem("user"));
  const customerIdFromStorage = user?.id;

  const [customerId, setCustomerId] = useState(null);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    phone: '',
    address: '',
    password: '',
  });

  useEffect(() => {
    const fetchCustomer = async () => {
      if (!customerIdFromStorage) return;

      setLoading(true);
      try {
        const res = await fetch(`http://localhost:8080/api/customers/${customerIdFromStorage}`);
        if (!res.ok) throw new Error("Failed to fetch customer");
        const data = await res.json();

        setCustomerId(data.id);

        setFormData({
          fullname: data.fullName || '',
          email: data.email || '',
          phone: data.phone || '',
          address: data.address || '',
          password: '', // password not fetched/displayed for security reasons
        });
      } catch (error) {
        console.error("Error fetching customer:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomer();
  }, [customerIdFromStorage]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!customerId) {
      alert("Customer not logged in or data not loaded.");
      return;
    }

    // Prepare JSON payload (no image now)
    const payload = {
      fullName: formData.fullname,
      email: formData.email,
      phone: formData.phone || '',
      address: formData.address || '',
      // Don't send password if empty or manage password separately
    };

    try {
      const response = await fetch(`http://localhost:8080/api/customers/update/${customerId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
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

  if (loading) {
    return (
      <div className="d-flex flex-column min-vh-100">
        <Header />
        <div className="d-flex flex-grow-1">
          <Sidebar />
          <main className="flex-grow-1 p-4" style={{ backgroundColor: '#f8f9fa' }}>
            <div className="text-center mt-5">
              <div className="spinner-border text-primary" role="status"></div>
              <p>Loading customer data...</p>
            </div>
          </main>
        </div>
        <Footer />
      </div>
    );
  }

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
