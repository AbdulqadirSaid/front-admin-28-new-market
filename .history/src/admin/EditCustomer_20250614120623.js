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
    password: '',
    status: '',
    joinedDate: '',
    role: '',
    images: '',
  });

  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        const res = await axios.get(`${API_URL}/${id}`);
        // Fill formData with backend data, only needed fields
        const data = res.data;

        setFormData({
          name: data.name || '',
          username: data.username || '',
          email: data.email || '',
          phone: data.phone || '',
          address: data.address || '',
          password: '', // leave password empty for edit, unless changing
          status: data.status || 'Active',
          joinedDate: data.joinedDate ? data.joinedDate.substring(0, 10) : '',
          role: data.role || '',
          images: data.images || '',
        });
        setImagePreview(data.images || null);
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
      setFormData((prev) => ({ ...prev, images: reader.result }));
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Build payload for update
      const payload = {
        name: formData.name,
        username: formData.username,
        email: formData.email,
        phone: formData.phone || undefined,
        address: formData.address || undefined,
        // Only send password if changed
        ...(formData.password ? { password: formData.password } : {}),
        status: formData.status || 'Active',
        joinedDate: formData.joinedDate || undefined,
        role: formData.role || undefined,
        images: formData.images || undefined,
      };

      await axios.put(`${API_URL}/${id}`, payload);
      alert('Customer updated successfully!');
      navigate('/manage-customers');
    } catch (err) {
      console.error('Error updating customer:', err);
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
              type={field === 'password' ? 'password' : 'text'}
              className="form-control"
              name={field}
              value={formData[field] || ''}
              onChange={handleChange}
              required={field !== 'phone' && field !== 'address' && field !== 'password'}
              placeholder={field === 'password' ? 'Leave blank to keep unchanged' : ''}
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
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Role</label>
          <input
            type="text"
            className="form-control"
            name="role"
            value={formData.role}
            onChange={handleChange}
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
