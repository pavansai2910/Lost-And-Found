import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Login.css';

const ItemForm = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        itemName: '',
        description: '',
        date: '',
        location: '',
        zone: 'Other',
        type: 'lost',
        category: 'electronics',
        tags: '',
    });
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e) => {
        setImage(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        const token = localStorage.getItem('token');
        const user = JSON.parse(localStorage.getItem('user'));
        if (!token || !user) {
            setMessage('Please login first');
            setLoading(false);
            return;
        }

        const data = new FormData();
        data.append('itemName', formData.itemName);
        data.append('description', formData.description);
        data.append('date', formData.date);
        data.append('location', formData.location);
        data.append('zone', formData.zone);
        data.append('type', formData.type);
        data.append('category', formData.category);
        data.append('userId', user.id);

        const tagsArray = formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
        data.append('tags', JSON.stringify(tagsArray));

        if (image) {
            data.append('image', image);
        }

        try {
            await axios.post('http://localhost:5000/api/items', data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                }
            });
            setMessage('Item reported successfully!');
            setTimeout(() => navigate('/home'), 2000);
        } catch (error) {
            console.error('Submission error:', error);
            setMessage('Failed to report item. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <h1 className="app-title">REPORT ITEM</h1>
            <div className="login-card" style={{ maxWidth: '600px' }}>
                <div className="login-header">
                    <h2>Lost or Found Something?</h2>
                    <p>Provide details to help us find a match.</p>
                </div>
                {message && <p className={`message ${message.includes('success') ? 'success' : 'error'}`} style={{ textAlign: 'center', marginBottom: '15px', color: message.includes('success') ? '#48bb78' : '#f56565' }}>{message}</p>}
                <form onSubmit={handleSubmit} className="login-form">
                    <div className="input-group">
                        <label>Item Name</label>
                        <input type="text" name="itemName" value={formData.itemName} onChange={handleChange} required placeholder="What did you lose/find?" />
                    </div>
                    <div className="input-group">
                        <label>Description</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} required placeholder="Detailed description (color, brand, etc.)" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--input-border)', background: 'var(--input-bg)', color: 'var(--text-main)', minHeight: '100px' }} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        <div className="input-group">
                            <label>Date</label>
                            <input type="date" name="date" value={formData.date} onChange={handleChange} required />
                        </div>
                        <div className="input-group">
                            <label>Exact Location</label>
                            <input type="text" name="location" value={formData.location} onChange={handleChange} required placeholder="Where exactly?" />
                        </div>
                    </div>
                    <div className="input-group">
                        <label>Campus Zone</label>
                        <select name="zone" value={formData.zone} onChange={handleChange} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--input-border)', background: 'var(--input-bg)', color: 'var(--text-main)' }}>
                            <option value="North Campus">North Campus</option>
                            <option value="South Campus">South Campus</option>
                            <option value="East Campus">East Campus</option>
                            <option value="West Campus">West Campus</option>
                            <option value="Central">Central</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        <div className="input-group">
                            <label>Type</label>
                            <select name="type" value={formData.type} onChange={handleChange} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--input-border)', background: 'var(--input-bg)', color: 'var(--text-main)' }}>
                                <option value="lost">Lost</option>
                                <option value="found">Found</option>
                            </select>
                        </div>
                        <div className="input-group">
                            <label>Category</label>
                            <select name="category" value={formData.category} onChange={handleChange} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--input-border)', background: 'var(--input-bg)', color: 'var(--text-main)' }}>
                                <option value="electronics">Electronics</option>
                                <option value="documents">Documents</option>
                                <option value="clothing">Clothing</option>
                                <option value="books">Books</option>
                                <option value="accessories">Accessories</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                    </div>
                    <div className="input-group">
                        <label>Tags (comma separated)</label>
                        <input type="text" name="tags" value={formData.tags} onChange={handleChange} placeholder="e.g. blue, samsung, wallet" />
                    </div>
                    <div className="input-group">
                        <label>Upload Image</label>
                        <input type="file" onChange={handleImageChange} accept="image/*" />
                    </div>
                    <button type="submit" className="login-button" disabled={loading}>
                        {loading ? 'Submitting...' : 'Report Item'}
                    </button>
                    <button type="button" onClick={() => navigate('/home')} className="login-button secondary" style={{ marginTop: '10px', background: 'transparent', color: 'var(--text-main)', border: '1px solid var(--input-border)' }}>
                        Cancel
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ItemForm;
