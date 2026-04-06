import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './Login.css';

const Messaging = () => {
    const [requestsReceived, setRequestsReceived] = useState([]);
    const [requestsSent, setRequestsSent] = useState([]);
    const [conversations, setConversations] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('chats'); // 'chats' or 'requests'
    
    const messagesEndRef = useRef(null);

    useEffect(() => {
        fetchData();
        const interval = setInterval(() => {
            if (activeChat) fetchMessages(activeChat.id, false);
        }, 5000); // Polling every 5 seconds
        return () => clearInterval(interval);
    }, [activeChat, activeTab]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            if (activeTab === 'requests') {
                const reqRes = await axios.get('http://localhost:5000/api/chat/requests', { headers });
                setRequestsReceived(reqRes.data.received);
                setRequestsSent(reqRes.data.sent);
            } else {
                const convRes = await axios.get('http://localhost:5000/api/chat/conversations', { headers });
                setConversations(convRes.data);
            }
        } catch (err) {
            setError('Failed to fetch data');
        }
    };

    const fetchMessages = async (userId, setLoad = true) => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`http://localhost:5000/api/chat/messages/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessages(res.data);
        } catch (err) {
            console.error('Failed to fetch messages');
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeChat) return;

        try {
            const token = localStorage.getItem('token');
            const res = await axios.post('http://localhost:5000/api/chat/messages', {
                receiverId: activeChat.id,
                content: newMessage
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessages([...messages, res.data]);
            setNewMessage('');
        } catch (err) {
            setError('Failed to send message');
        }
    };

    const handleRequestAction = async (id, status) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5000/api/chat/request/${id}`, { status }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchData();
        } catch (err) {
            setError('Failed to update request');
        }
    };

    const myUserId = JSON.parse(localStorage.getItem('user'))?.id;

    return (
        <div className="login-container" style={{ padding: '2rem' }}>
            <h1 className="app-title">LOST AND FOUND</h1>
            <h2 style={{ textAlign: 'center', color: 'var(--primary-color)', marginBottom: '20px' }}>Messages</h2>

            <div className="login-card" style={{ maxWidth: '900px', width: '100%', display: 'flex', height: '600px', padding: 0, overflow: 'hidden' }}>
                
                {/* Sidebar */}
                <div style={{ width: '300px', borderRight: '1px solid var(--input-border)', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', borderBottom: '1px solid var(--input-border)' }}>
                        <button 
                            onClick={() => { setActiveTab('chats'); setActiveChat(null); }} 
                            style={{ flex: 1, padding: '15px', background: activeTab === 'chats' ? 'var(--input-bg)' : 'transparent', border: 'none', color: 'var(--text-main)', cursor: 'pointer' }}>
                            Chats
                        </button>
                        <button 
                            onClick={() => { setActiveTab('requests'); setActiveChat(null); }} 
                            style={{ flex: 1, padding: '15px', background: activeTab === 'requests' ? 'var(--input-bg)' : 'transparent', border: 'none', color: 'var(--text-main)', cursor: 'pointer' }}>
                            Requests
                        </button>
                    </div>

                    <div style={{ flex: 1, overflowY: 'auto' }}>
                        {activeTab === 'chats' ? (
                            conversations.length === 0 ? <p style={{ padding: '20px', color: 'var(--text-muted)' }}>No active conversations.</p> :
                            conversations.map(c => (
                                <div key={c.id} 
                                    onClick={() => { setActiveChat(c); fetchMessages(c.id); }}
                                    style={{ padding: '15px', borderBottom: '1px solid #333', cursor: 'pointer', background: activeChat?.id === c.id ? 'var(--primary-color)' : 'transparent', color: activeChat?.id === c.id ? '#fff' : 'var(--text-main)' }}>
                                    <strong>{c.name}</strong>
                                </div>
                            ))
                        ) : (
                            <div style={{ padding: '15px' }}>
                                <h4 style={{ color: 'var(--text-main)', marginBottom: '10px' }}>Received</h4>
                                {requestsReceived.length === 0 ? <p style={{ fontSize: '14px', color: 'gray' }}>No pending requests.</p> : 
                                    requestsReceived.map(r => (
                                        <div key={r._id} style={{ background: 'var(--input-bg)', padding: '10px', borderRadius: '5px', marginBottom: '10px' }}>
                                            <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-main)' }}>From: {r.requester.name}</p>
                                            <p style={{ margin: '5px 0', fontSize: '12px', color: 'gray' }}>Item: {r.item?.itemName}</p>
                                            {r.status === 'pending' ? (
                                                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                                    <button onClick={() => handleRequestAction(r._id, 'accepted')} style={{ flex: 1, padding: '5px', background: '#48bb78', color: 'white', border: 'none', borderRadius: '3px' }}>Accept</button>
                                                    <button onClick={() => handleRequestAction(r._id, 'rejected')} style={{ flex: 1, padding: '5px', background: '#f56565', color: 'white', border: 'none', borderRadius: '3px' }}>Reject</button>
                                                </div>
                                            ) : (
                                                <p style={{ margin: 0, fontSize: '12px', color: r.status === 'accepted' ? '#48bb78' : '#f56565' }}>Status: {r.status}</p>
                                            )}
                                        </div>
                                    ))
                                }

                                <h4 style={{ color: 'var(--text-main)', margin: '20px 0 10px 0' }}>Sent</h4>
                                {requestsSent.length === 0 ? <p style={{ fontSize: '14px', color: 'gray' }}>No requests sent.</p> :
                                    requestsSent.map(r => (
                                        <div key={r._id} style={{ background: 'var(--input-bg)', padding: '10px', borderRadius: '5px', marginBottom: '10px' }}>
                                            <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-main)' }}>To: {r.recipient.name}</p>
                                            <p style={{ margin: '5px 0', fontSize: '12px', color: 'gray' }}>Item: {r.item?.itemName}</p>
                                            <p style={{ margin: 0, fontSize: '12px', color: r.status === 'accepted' ? '#48bb78' : (r.status === 'rejected' ? '#f56565' : '#ecc94b') }}>Status: {r.status}</p>
                                        </div>
                                    ))
                                }
                            </div>
                        )}
                    </div>
                </div>

                {/* Main Chat Area */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--card-bg)' }}>
                    {activeChat ? (
                        <>
                            <div style={{ padding: '20px', borderBottom: '1px solid var(--input-border)', background: 'var(--input-bg)' }}>
                                <h3 style={{ margin: 0, color: 'var(--text-main)' }}>{activeChat.name}</h3>
                            </div>
                            <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {messages.map(m => {
                                    const isMine = m.sender === myUserId;
                                    return (
                                        <div key={m._id} style={{ alignSelf: isMine ? 'flex-end' : 'flex-start', maxWidth: '70%' }}>
                                            <div style={{ background: isMine ? 'var(--primary-color)' : '#4a5568', color: '#fff', padding: '10px 15px', borderRadius: '15px', borderBottomRightRadius: isMine ? '2px' : '15px', borderBottomLeftRadius: !isMine ? '2px' : '15px' }}>
                                                {m.content}
                                            </div>
                                            <small style={{ color: 'gray', fontSize: '10px', display: 'block', textAlign: isMine ? 'right' : 'left', marginTop: '3px' }}>
                                                {new Date(m.timestamp).toLocaleTimeString()}
                                            </small>
                                        </div>
                                    );
                                })}
                                <div ref={messagesEndRef} />
                            </div>
                            <form onSubmit={handleSendMessage} style={{ padding: '15px', borderTop: '1px solid var(--input-border)', display: 'flex', gap: '10px' }}>
                                <input 
                                    type="text" 
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Type a message..."
                                    style={{ flex: 1, padding: '10px', borderRadius: '20px', border: '1px solid var(--input-border)', background: 'var(--input-bg)', color: 'var(--text-main)', outline: 'none' }}
                                />
                                <button type="submit" style={{ background: 'var(--primary-color)', color: '#fff', border: 'none', borderRadius: '50%', width: '40px', height: '40px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    ➤
                                </button>
                            </form>
                        </>
                    ) : (
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                            <p>Select a conversation or check requests.</p>
                        </div>
                    )}
                </div>
            </div>
            {error && <p style={{ color: 'red', textAlign: 'center', marginTop: '10px' }}>{error}</p>}
        </div>
    );
};

export default Messaging;
