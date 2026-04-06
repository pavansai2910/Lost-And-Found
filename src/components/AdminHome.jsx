import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Login.css';

const AdminHome = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('approvals');
    const [pendingUsers, setPendingUsers] = useState([]);
    const [items, setItems] = useState([]);
    const [reports, setReports] = useState([]);
    const [metrics, setMetrics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/admin');
            return;
        }
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            if (activeTab === 'approvals') {
                const res = await axios.get('http://localhost:5000/api/auth/pending-users', { headers });
                setPendingUsers(res.data);
            } else if (activeTab === 'items') {
                const res = await axios.get('http://localhost:5000/api/admin/items', { headers });
                setItems(res.data);
            } else if (activeTab === 'reports') {
                const res = await axios.get('http://localhost:5000/api/admin/reports', { headers });
                setReports(res.data);
            } else if (activeTab === 'metrics') {
                const res = await axios.get('http://localhost:5000/api/admin/metrics', { headers });
                setMetrics(res.data);
            }
            setLoading(false);
        } catch (err) {
            console.error('Error fetching data:', err);
            setError('Failed to load data.');
            setLoading(false);
        }
    };

    const handleApproveUser = async (userId) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5000/api/auth/approve/${userId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPendingUsers(pendingUsers.filter(u => u._id !== userId));
            alert('User approved successfully!');
        } catch (err) {
            alert('Failed to approve user.');
        }
    };

    const handleDeleteItem = async (itemId) => {
        if (!window.confirm('Delete this item?')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5000/api/admin/items/${itemId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setItems(items.filter(i => i._id !== itemId));
        } catch (err) {
            alert('Failed to delete item.');
        }
    };

    const handleResolveReport = async (reportId) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5000/api/admin/reports/${reportId}`, { status: 'resolved' }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchData();
        } catch (err) {
            alert('Failed to resolve report.');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/');
    };

    return (
        <div className="login-container" style={{ padding: '2rem' }}>
            <h1 className="app-title">LOST AND FOUND</h1>
            <h2 style={{ textAlign: 'center', color: 'var(--primary-color)', marginBottom: '20px' }}>Admin Dashboard</h2>
            
            <div className="login-card" style={{ maxWidth: '1000px', width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        {['approvals', 'items', 'reports', 'metrics'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                style={{
                                    padding: '10px 15px',
                                    background: activeTab === tab ? 'var(--primary-color)' : 'transparent',
                                    color: activeTab === tab ? '#fff' : 'var(--text-main)',
                                    border: '1px solid var(--input-border)',
                                    borderRadius: '5px',
                                    cursor: 'pointer',
                                    textTransform: 'capitalize'
                                }}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                    <button onClick={handleLogout} className="login-button secondary" style={{ width: 'auto', padding: '10px 20px' }}>
                        Sign Out
                    </button>
                </div>

                {loading ? <p>Loading...</p> : error ? <p className="error-message">{error}</p> : (
                    <div style={{ background: 'var(--input-bg)', padding: '20px', borderRadius: '8px', color: 'var(--text-main)' }}>
                        
                        {/* APPROVALS TAB */}
                        {activeTab === 'approvals' && (
                            <div>
                                <h3>Pending Signups</h3>
                                {pendingUsers.length === 0 ? <p>No pending users.</p> : (
                                    <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', marginTop: '10px' }}>
                                        <thead><tr style={{ borderBottom: '1px solid var(--input-border)' }}><th>Name</th><th>Email</th><th>Action</th></tr></thead>
                                        <tbody>
                                            {pendingUsers.map(u => (
                                                <tr key={u._id} style={{ borderBottom: '1px solid #333' }}>
                                                    <td style={{ padding: '10px 0' }}>{u.name}</td>
                                                    <td>{u.email}</td>
                                                    <td><button onClick={() => handleApproveUser(u._id)} style={{ background: '#48bb78', color: '#fff', border: 'none', padding: '5px 10px', borderRadius: '4px' }}>Approve</button></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        )}

                        {/* ITEMS TAB */}
                        {activeTab === 'items' && (
                            <div>
                                <h3>All Items</h3>
                                {items.length === 0 ? <p>No items found.</p> : (
                                    <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', marginTop: '10px' }}>
                                        <thead><tr style={{ borderBottom: '1px solid var(--input-border)' }}><th>Item</th><th>Type</th><th>Flagged</th><th>Action</th></tr></thead>
                                        <tbody>
                                            {items.map(i => (
                                                <tr key={i._id} style={{ borderBottom: '1px solid #333' }}>
                                                    <td style={{ padding: '10px 0' }}>{i.itemName}</td>
                                                    <td>{i.type}</td>
                                                    <td style={{ color: i.isFlagged ? 'red' : 'inherit' }}>{i.isFlagged ? 'Yes' : 'No'}</td>
                                                    <td><button onClick={() => handleDeleteItem(i._id)} style={{ background: '#f56565', color: '#fff', border: 'none', padding: '5px 10px', borderRadius: '4px' }}>Delete</button></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        )}

                        {/* REPORTS TAB */}
                        {activeTab === 'reports' && (
                            <div>
                                <h3>Flagged Content</h3>
                                {reports.length === 0 ? <p>No open reports.</p> : (
                                    <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', marginTop: '10px' }}>
                                        <thead><tr style={{ borderBottom: '1px solid var(--input-border)' }}><th>Reason</th><th>Status</th><th>Item ID</th><th>Action</th></tr></thead>
                                        <tbody>
                                            {reports.map(r => (
                                                <tr key={r._id} style={{ borderBottom: '1px solid #333' }}>
                                                    <td style={{ padding: '10px 0' }}>{r.reason}</td>
                                                    <td>{r.status}</td>
                                                    <td>{r.reportedItem?._id || 'N/A'}</td>
                                                    <td>
                                                        {r.status !== 'resolved' && (
                                                            <button onClick={() => handleResolveReport(r._id)} style={{ background: '#4299e1', color: '#fff', border: 'none', padding: '5px 10px', borderRadius: '4px' }}>Resolve</button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        )}

                        {/* METRICS TAB */}
                        {activeTab === 'metrics' && metrics && (
                            <div>
                                <h3>Platform Analytics</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
                                    <div style={{ background: 'var(--card-bg)', padding: '20px', borderRadius: '8px', border: '1px solid var(--input-border)' }}>
                                        <h4>Total Items</h4>
                                        <p style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--primary-color)' }}>{metrics.totalItems}</p>
                                    </div>
                                    <div style={{ background: 'var(--card-bg)', padding: '20px', borderRadius: '8px', border: '1px solid var(--input-border)' }}>
                                        <h4>Recovered Items</h4>
                                        <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#48bb78' }}>{metrics.recoveredItems}</p>
                                    </div>
                                    <div style={{ background: 'var(--card-bg)', padding: '20px', borderRadius: '8px', border: '1px solid var(--input-border)' }}>
                                        <h4>Active Users (30d)</h4>
                                        <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#4299e1' }}>{metrics.activeUsersCount}</p>
                                    </div>
                                    <div style={{ background: 'var(--card-bg)', padding: '20px', borderRadius: '8px', border: '1px solid var(--input-border)' }}>
                                        <h4>Messages Sent</h4>
                                        <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#ed8936' }}>{metrics.messageVolume}</p>
                                    </div>
                                    <div style={{ background: 'var(--card-bg)', padding: '20px', borderRadius: '8px', border: '1px solid var(--input-border)' }}>
                                        <h4>Total Reports</h4>
                                        <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#f56565' }}>{metrics.totalReports}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminHome;
