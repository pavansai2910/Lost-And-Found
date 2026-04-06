import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Login.css';

const ItemMatches = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [zoneFilter, setZoneFilter] = useState('All');

    useEffect(() => {
        fetchMatches();
    }, [id, zoneFilter]);

    const fetchMatches = async () => {
        setLoading(true);
        try {
            const queryParams = new URLSearchParams();
            if (zoneFilter && zoneFilter !== 'All') {
                queryParams.append('zone', zoneFilter);
            }

            const response = await axios.get(`http://localhost:5000/api/items/${id}/matches?${queryParams.toString()}`);
            setMatches(response.data);
        } catch (error) {
            console.error('Error fetching matches:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleContactRequest = async (recipientId, itemId) => {
        try {
            const token = localStorage.getItem('token');
            const targetId = typeof recipientId === 'object' ? recipientId._id : recipientId;
            await axios.post('http://localhost:5000/api/chat/request', { recipientId: targetId, itemId }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('Contact request sent!');
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to send request');
        }
    };

    const handleReport = async (itemId) => {
        const reason = window.prompt("Reason for reporting:");
        if (!reason) return;

        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5000/api/moderation/report', { itemId, reason }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('Item reported successfully.');
        } catch (error) {
            alert('Failed to report item');
        }
    };

    return (
        <div className="home-container" style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h1 className="app-title" style={{ margin: 0 }}>POTENTIAL MATCHES</h1>
                <div style={{ display: 'flex', gap: '15px' }}>
                    <button onClick={() => navigate('/messages')} className="login-button secondary" style={{ width: 'auto', padding: '10px 20px', background: 'var(--primary-color)', color: '#fff', border: 'none' }}>
                        Messages
                    </button>
                    <button onClick={() => navigate('/home')} className="login-button secondary" style={{ width: 'auto', padding: '10px 20px', background: 'rgba(255, 255, 255, 0.1)', color: 'var(--text-main)', border: '1px solid var(--input-border)' }}>
                        Back to Home
                    </button>
                </div>
            </header>

            <section className="filters" style={{ display: 'flex', gap: '15px', marginBottom: '30px', alignItems: 'center' }}>
                <label style={{ fontWeight: 'bold' }}>Filter by Zone:</label>
                <select 
                    value={zoneFilter} 
                    onChange={(e) => setZoneFilter(e.target.value)} 
                    style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--input-border)', background: 'var(--card-bg)', color: 'var(--text-main)', minWidth: '150px' }}
                >
                    <option value="All">All Zones</option>
                    <option value="North Campus">North Campus</option>
                    <option value="South Campus">South Campus</option>
                    <option value="East Campus">East Campus</option>
                    <option value="West Campus">West Campus</option>
                    <option value="Central">Central</option>
                    <option value="Other">Other</option>
                </select>
            </section>

            {loading ? (
                <p style={{ textAlign: 'center', fontSize: '1.2rem' }}>Loading matches...</p>
            ) : matches.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '50px', background: 'var(--card-bg)', borderRadius: '15px' }}>
                    <h3>No matches found</h3>
                    <p>We couldn't find any potential matches right now. Check back later!</p>
                </div>
            ) : (
                <div className="items-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                    {matches.map(item => (
                        <div key={item._id} className="item-card" style={{ background: 'var(--card-bg)', borderRadius: '15px', overflow: 'hidden', boxShadow: '0 4px 15px var(--shadow-color)', display: 'flex', flexDirection: 'column' }}>
                            {item.imageUrl && (
                                <img src={`http://localhost:5000${item.imageUrl}`} alt={item.itemName} style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
                            )}
                            <div style={{ padding: '15px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                    <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold', background: item.type === 'lost' ? '#fed7d7' : '#c6f6d5', color: item.type === 'lost' ? '#9b2c2c' : '#22543d', textTransform: 'uppercase' }}>
                                        {item.type}
                                    </span>
                                    <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold', background: item.matchScore > 0.6 ? '#c6f6d5' : '#feebc8', color: item.matchScore > 0.6 ? '#22543d' : '#9c4221' }}>
                                        {Math.round(item.matchScore * 100)}% Match
                                    </span>
                                </div>
                                <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem' }}>{item.itemName}</h3>
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '0 0 10px 0' }}>{item.description}</p>
                                <div style={{ fontSize: '0.9rem', marginBottom: '10px' }}>
                                    <strong>Loc:</strong> {item.location} {item.zone && item.zone !== 'Other' ? `(${item.zone})` : ''}
                                </div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '15px' }}>
                                    {item.tags.map((tag, idx) => (
                                        <span key={idx} style={{ background: 'var(--input-bg)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem' }}>#{tag}</span>
                                    ))}
                                </div>
                                <div style={{ display: 'flex', gap: '10px', marginTop: 'auto' }}>
                                    <button 
                                        onClick={() => handleContactRequest(item.user, item._id)}
                                        style={{ flex: 1, padding: '8px', background: '#4299e1', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '0.85rem' }}>
                                        Contact
                                    </button>
                                    <button 
                                        onClick={() => handleReport(item._id)}
                                        style={{ flex: 1, padding: '8px', background: '#f56565', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '0.85rem' }}>
                                        Report
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ItemMatches;
