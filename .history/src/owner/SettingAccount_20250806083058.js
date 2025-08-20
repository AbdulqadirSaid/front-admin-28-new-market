import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';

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
      navigate('/');
      return;
    }

    const fetchData = async () => {
      try {
        const res = await axios.get(`http://localhost:8080/api/market-owners/${marketOwnerId}`);
        const data = res.data;

        setFormData({
          name: data.name || '',
          username: data.username || '',
          email: data.email || '',
          phone: data.phone || '',
          address: data.address || '',
          password: '',
          status: data.status || 'Active',
          images: null,
          previewImage: data.images ? `data:image/jpeg;base64,${data.images}` : '',
        });
        setLoading(false);
      } catch (err) {
        setError('Failed to load account details.');
        setLoading(false);
      }
    };

    fetchData();
  }, [marketOwnerId, navigate]);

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

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('username', formData.username);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('phone', formData.phone);
      formDataToSend.append('address', formData.address);
      formDataToSend.append('password', formData.password);
      formDataToSend.append('status', formData.status);
      if (formData.images) {
        formDataToSend.append('images', formData.images);
      }

      const response = await axios.put(
        `http://localhost:8080/api/market-owners/${marketOwnerId}`,
        formDataToSend,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      // Update local storage if username/email changed
      if (response.data) {
        const updatedUser = {
          ...user,
          name: formData.name,
          username: formData.username,
          email: formData.email,
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }

      alert('Account updated successfully!');
    } catch (err) {
      console.error('Update error:', err);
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
          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={handleSubmit} className="mt-4">
            {/* Form fields remain the same as your original */}
            <div className="mb-3">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-control"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            {/* Add other fields similarly */}

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Updating...' : 'Update Account'}
            </button>
          </form>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default SettingAccount;