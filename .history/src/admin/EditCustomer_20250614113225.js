import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:8080/api/customers';

const EditCustomer = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    address: '',
    password: '',   // You may want to keep it blank for security reasons
    status: 'Active',
    joinedDate: '',
    lastLogin: '',
    role: '',
    image: '',      // Use singular 'image' to match AddCustomer
  });

  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Format date as yyyy-MM-dd for input type="date"
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const d = new Date(dateString);
    if (isNaN(d)) return '';
    return d.toISOString().slice(0, 10);
  };

  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        const res = await axios.get(`${API_URL}/${id}`);

        // Format joinedDate for date input
        const customer = {
          ...res.data,
          joinedDate: formatDate(res.data.joinedDate),
          lastLogin: formatDate(res.data.lastLogin),
          password: '',  // Do not prefill password for security reasons
          image: res.data.image || '',
        };

        setFormData(customer);
        setImagePreview(customer.image);
      } catch (err) {
        setError('Failed to load customer data.');
        console.error(err);
      }
    };
    fetchCustomer();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, image: reader.result }));
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // If password field is empty, remove it from payload to avoid overwriting with blank
      const payload = { ...formData };
      if (!payload.password) {
        delete payload.password;
      }

      await axios.put(`${API_URL}/${id}`, payload);
      alert('Customer updated successfully!');
      navigate('/manage-customers');
    } catch (err) {
      console.error(err);
      setError('Failed to update customer.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (window.confirm('Discard changes and return?')) {
      navigate('/manage-customers');
    }
  };

  return (
    <div className="container my-4">
      <h2>Edit Customer</h2>
      <form onSubmit={handleSubmit} className="card p-4 shadow-sm bg-white rounded">
        {['name', 'username', 'email', 'phone', 'address', 'password'].map((field) => (
          <div className="mb-3" key={field}>
            <label className="form-label">{field.charAt(0).toUpperCase() + field.slice(1)}</label>
            <input
              type={field === 'password' ? 'password' : field === 'email' ? 'email' : 'text'}
              className="form-control"
              name={field}
              value={formData[field] || ''}
              onChange={handleChange}
              required={field !== 'password'} // password not required when editing
              minLength={field === 'password' ? 6 : undefined}
              autoComplete={field === 'password' ? 'new-password' : undefined}
            />
          </div>
        ))}

        <div className="mb-3">
          <label className="form-label">Status</label>
          <select
            className="form-select"
            name="status"
            value={formData.status}
            onChange={handleChange}
            required
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label">Joined Date</label>
          <input
            type="date"
            className="form-control"
            name="joinedDate"
            value={formData.joinedDate}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Upload Image</label>
          <input
            type="file"
            accept="image/*"
            className="form-control"
            onChange={handleImageChange}
          />
          {imagePreview && (
            <img
              src={imagePreview}
              alt="Preview"
              className="img-thumbnail mt-2"
              style={{ maxWidth: '150px' }}
            />
          )}
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <div className="d-flex justify-content-between">
          <button type="button" className="btn btn-secondary" onClick={handleCancel}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Updating...' : 'Update'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditCustomer;
