import React, { useState } from 'react';
import axios from 'axios';

const CustomerForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    status: 'active',
    role: 'CUSTOMER',
    joinedDate: new Date().toISOString().split('T')[0],
    images: '',
  });

  const [imagePreview, setImagePreview] = useState(null);
  const [message, setMessage] = useState('');

  // Convert image file to base64
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData({ ...formData, images: reader.result });
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:8080/api/customers', formData);
      setMessage('Customer created successfully!');
      setFormData({
        name: '',
        username: '',
        email: '',
        phone: '',
        address: '',
        password: '',
        status: 'active',
        role: 'CUSTOMER',
        joinedDate: new Date().toISOString().split('T')[0],
        images: '',
      });
      setImagePreview(null);
    } catch (error) {
      console.error(error);
      setMessage('Failed to create customer.');
    }
  };

  return (
    <div className="container">
      <h2>Create New Customer</h2>
      <form onSubmit={handleSubmit}>
        <input name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required />
        <input name="username" placeholder="Username" value={formData.username} onChange={handleChange} required />
        <input name="email" type="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
        <input name="phone" placeholder="Phone" value={formData.phone} onChange={handleChange} />
        <input name="address" placeholder="Address" value={formData.address} onChange={handleChange} />
        <input name="password" type="password" placeholder="Password" value={formData.password} onChange={handleChange} required />

        <input type="file" accept="image/*" onChange={handleImageChange} />
        {imagePreview && <img src={imagePreview} alt="Preview" style={{ width: '150px', marginTop: '10px' }} />}

        <button type="submit">Create Customer</button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
};

export default CustomerForm;
