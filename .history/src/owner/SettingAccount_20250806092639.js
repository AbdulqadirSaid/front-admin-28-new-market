import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';

const SettingAccount = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user')) || {};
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
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!marketOwnerId) {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        console.log('Fetching data for market owner:', marketOwnerId);
        const res = await axios.get(
          `http://localhost:8080/api/market-owners/${marketOwnerId}`,
          {
            headers: {
              'Authorization': `Bearer ${user.token}`
            }
          }
        );

        console.log('Response data:', res.data);
        
        if (!res.data) {
          throw new Error('No data received from server');
        }

        setFormData({
          name: res.data.name || '',
          username: res.data.username || '',
          email: res.data.email || '',
          phone: res.data.phone || '',
          address: res.data.address || '',
          password: '',
          status: res.data.status || 'Active',
          images: null,
          previewImage: res.data.images 
            ? `data:image/jpeg;base64,${res.data.images}` 
            : '',
        });
      } catch (err) {
        console.error('Detailed fetch error:', {
          message: err.message,
          response: err.response,
          stack: err.stack
        });
        setError(`Failed to load account details: ${err.response?.data?.message || err.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [marketOwnerId, navigate, user.token]);

  // ... rest of your component code remains the same ...
};

export default SettingAccount;