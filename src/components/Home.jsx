import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Login.css';

const Home = () => {
    const navigate = useNavigate();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        type: '',
        category: '',
        tag: ''
    });

    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        fetchItems();
    }, [filters]);

    const fetchItems = async () => {
        setLoading(true);
        try {
            const queryParams = new URLSearchParams();
            if (filters.type) queryParams.append('type', filters.type);
            if (filters.category) queryParams.append('category', filters.category);
            if (filters.tag) queryParams.append('tag', filters.tag);

            const response = await axios.get(`http://localhost:5000/api/items?${queryParams.toString()}`);
            setItems(response.data);
        } catch (error) {
            console.error('Error fetching items:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/');
    };

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    return (
        <div className="home-container" style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h1 className="app-title" style={{ margin: 0 }}>LOST AND FOUND</h1>
                <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Welcome, {user?.name}</span>
                    <button onClick={() => navigate('/report-item')} className="login-button" style={{ width: 'auto', padding: '10px 20px' }}>Report Item</button>
                    <button onClick={handleLogout} className="login-button secondary" style={{ width: 'auto', padding: '10px 20px', background: 'rgba(255, 255, 255, 0.1)', color: 'var(--text-main)', border: '1px solid var(--input-border)' }}>Sign Out</button>
                </div>
            </header>

            <section className="filters" style={{ display: 'flex', gap: '15px', marginBottom: '30px', flexWrap: 'wrap' }}>
                <select name="type" value={filters.type} onChange={handleFilterChange} style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--input-border)', background: 'var(--card-bg)', color: 'var(--text-main)' }}>
                    <option value="">All Types</option>
                    <option value="lost">Lost</option>
                    <option value="found">Found</option>
                </select>
                <select name="category" value={filters.category} onChange={handleFilterChange} style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--input-border)', background: 'var(--card-bg)', color: 'var(--text-main)' }}>
                    <option value="">All Categories</option>
                    <option value="electronics">Electronics</option>
                    <option value="documents">Documents</option>
                    <option value="clothing">Clothing</option>
                    <option value="books">Books</option>
                    <option value="accessories">Accessories</option>
                    <option value="other">Other</option>
                </select>
                <input
                    type="text"
                    name="tag"
                    placeholder="Search by tag..."
                    value={filters.tag}
                    onChange={handleFilterChange}
                    style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--input-border)', background: 'var(--card-bg)', color: 'var(--text-main)' }}
                />
            </section>

            {loading ? (
                <p style={{ textAlign: 'center', fontSize: '1.2rem' }}>Loading items...</p>
            ) : items.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '50px', background: 'var(--card-bg)', borderRadius: '15px' }}>
                    <h3>No items found</h3>
                    <p>Be the first to report something!</p>
                </div>
            ) : (
                <div className="items-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                    {items.map(item => (
                        <div key={item._id} className="item-card" style={{ background: 'var(--card-bg)', borderRadius: '15px', overflow: 'hidden', boxShadow: '0 4px 15px var(--shadow-color)', display: 'flex', flexDirection: 'column' }}>
                            {item.imageUrl && (
                                <img src={`http://localhost:5000${item.imageUrl}`} alt={item.itemName} style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
                            )}
                            <div style={{ padding: '15px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                    <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold', background: item.type === 'lost' ? '#fed7d7' : '#c6f6d5', color: item.type === 'lost' ? '#9b2c2c' : '#22543d', textTransform: 'uppercase' }}>
                                        {item.type}
                                    </span>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{new Date(item.date).toLocaleDateString()}</span>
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
                                <button onClick={() => navigate(`/items/${item._id}/matches`)} className="login-button secondary" style={{ padding: '8px', fontSize: '0.9rem', marginTop: 'auto', background: 'transparent', color: 'var(--accent-color)', border: '1px solid var(--accent-color)' }}>
                                    Find Matches
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Home;

