
import React from 'react';
import PropTypes from 'prop-types';

const Settings = ({ currentTheme, onThemeChange }) => {
    const [apiKey, setApiKey] = React.useState(localStorage.getItem('gemini_api_key') || '');
    const [name, setName] = React.useState(localStorage.getItem('user_name') || '');
    const [email, setEmail] = React.useState(localStorage.getItem('user_email') || '');

    React.useEffect(() => {
        const updateFromProfile = () => {
            setName(localStorage.getItem('user_name') || '');
            setEmail(localStorage.getItem('user_email') || '');
        };
        window.addEventListener('profileUpdate', updateFromProfile);
        return () => window.removeEventListener('profileUpdate', updateFromProfile);
    }, []);

    const handleSave = () => {
        localStorage.setItem('gemini_api_key', apiKey);
        localStorage.setItem('user_name', name);
        localStorage.setItem('user_email', email);

        // Dispatch custom event to notify Sidebar (or other components)
        window.dispatchEvent(new Event('profileUpdate'));

        alert('Settings & Profile Saved!');
    };

    return (
        <div className="glass-panel" style={{ padding: '32px', maxWidth: '600px', margin: '0 auto' }}>
            <h2 style={{ marginBottom: '24px' }}>Settings & Profile</h2>

            <div style={{ marginBottom: '32px', paddingBottom: '24px', borderBottom: '1px solid var(--glass-border)' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '16px', color: 'var(--primary)' }}>Profile Details</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Full Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="John Doe"
                            style={{
                                width: '100%',
                                padding: '12px',
                                background: 'rgba(0,0,0,0.2)',
                                border: '1px solid var(--glass-border)',
                                borderRadius: '8px',
                                color: 'var(--text-main)',
                                outline: 'none'
                            }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="john@example.com"
                            style={{
                                width: '100%',
                                padding: '12px',
                                background: 'rgba(0,0,0,0.2)',
                                border: '1px solid var(--glass-border)',
                                borderRadius: '8px',
                                color: 'var(--text-main)',
                                outline: 'none'
                            }}
                        />
                    </div>
                </div>
            </div>

            <div style={{ marginBottom: '24px' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '16px', color: 'var(--primary)' }}>App Settings</h3>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Gemini API Key</label>
                <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Enter your Gemini API Key"
                    style={{
                        width: '100%',
                        padding: '12px',
                        background: 'rgba(0,0,0,0.2)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: '8px',
                        color: 'var(--text-main)',
                        outline: 'none'
                    }}
                />
            </div>

            <div style={{ marginBottom: '32px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Theme</label>
                <select
                    value={currentTheme}
                    onChange={(e) => onThemeChange(e.target.value)}
                    style={{
                        width: '100%',
                        padding: '12px',
                        background: 'rgba(0,0,0,0.2)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: '8px',
                        color: 'var(--text-main)',
                        outline: 'none'
                    }}
                >
                    <option value="dark">Dark Glass (Default)</option>
                    <option value="light">Light Glass</option>
                </select>
            </div>

            <button
                onClick={handleSave}
                style={{
                    background: 'var(--primary)',
                    color: '#111827',
                    border: 'none',
                    padding: '14px 24px',
                    width: '100%',
                    borderRadius: '8px',
                    fontWeight: 600,
                    cursor: 'pointer'
                }}>
                Save All Changes
            </button>
        </div>
    );
};

Settings.propTypes = {
    currentTheme: PropTypes.string.isRequired,
    onThemeChange: PropTypes.func.isRequired
};

export default Settings;
