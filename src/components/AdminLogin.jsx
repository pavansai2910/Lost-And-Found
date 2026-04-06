import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Login.css';

const AdminLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const response = await axios.post('http://localhost:5000/api/auth/admin-login', {
                email,
                password
            });

            // Save token and admin user data
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));

            // Redirect to admin home on success
            navigate('/admin-home');
        } catch (err) {
            console.error('Login error details:', err);
            setError(err.response?.data?.message || 'Admin login failed. Please check server connection.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-container">
            <h1 className="app-title">LOST AND FOUND</h1>
            <h2 style={{ textAlign: 'center', color: 'var(--primary-color)', marginBottom: '20px' }}>Admin Portal</h2>
            <div className="login-card">
                <div className="login-header">
                    <h2>Admin Sign In</h2>
                    <p>Access restricted to authorized personnel</p>
                    {error && <div className="error-message">{error}</div>}
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    <div className="form-group">
                        <label htmlFor="email">Admin Email</label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter admin email"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <div className="password-input-wrapper">
                            <input
                                type={showPassword ? "text" : "password"}
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter password"
                                required
                            />
                            <button
                                type="button"
                                className="password-toggle-btn"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                    </div>

                    <button type="submit" className={`login-button ${isLoading ? 'loading' : ''}`} disabled={isLoading}>
                        {isLoading ? 'Authenticating...' : 'Sign In as Admin'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AdminLogin;
