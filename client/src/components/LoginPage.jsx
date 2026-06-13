import React, { useState } from 'react';
import { LogIn, User, Mail, Sparkles } from 'lucide-react';

const LoginPage = ({ onLogin }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (name && email) {
            localStorage.setItem('user_name', name);
            localStorage.setItem('user_email', email);
            onLogin(name, email);
        }
    };

    return (
        <div style={{
            height: '100vh',
            width: '100vw',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'radial-gradient(circle at top right, #334155, #0f172a)',
            position: 'fixed',
            top: 0,
            left: 0,
            zIndex: 1000
        }}>
            <div className="glass-panel" style={{
                padding: '48px',
                width: '100%',
                maxWidth: '480px',
                textAlign: 'center',
                animation: 'fadeUp 0.6s ease-out'
            }}>
                <div style={{
                    backgroundColor: 'var(--primary)',
                    borderRadius: '12px',
                    width: '48px',
                    height: '48px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 24px'
                }}>
                    <Sparkles size={24} color="#111827" />
                </div>

                <h1 style={{ fontSize: '2rem', marginBottom: '8px', fontWeight: 700 }}>Welcome to DocuMinds</h1>
                <p style={{ color: 'var(--text-muted)', marginBottom: '40px' }}>Sign in to start analyzing your documents</p>

                <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Full Name</label>
                        <div style={{ position: 'relative' }}>
                            <User size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your full name"
                                style={{
                                    width: '100%',
                                    padding: '12px 12px 12px 42px',
                                    background: 'rgba(0,0,0,0.2)',
                                    border: '1px solid var(--glass-border)',
                                    borderRadius: '10px',
                                    color: 'var(--text-main)',
                                    outline: 'none',
                                    fontSize: '1rem'
                                }}
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: '32px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Email Address</label>
                        <div style={{ position: 'relative' }}>
                            <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="name@example.com"
                                style={{
                                    width: '100%',
                                    padding: '12px 12px 12px 42px',
                                    background: 'rgba(0,0,0,0.2)',
                                    border: '1px solid var(--glass-border)',
                                    borderRadius: '10px',
                                    color: 'var(--text-main)',
                                    outline: 'none',
                                    fontSize: '1rem'
                                }}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        style={{
                            width: '100%',
                            background: 'var(--primary)',
                            color: '#111827',
                            border: 'none',
                            padding: '14px',
                            borderRadius: '10px',
                            fontWeight: 600,
                            fontSize: '1rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            cursor: 'pointer',
                            transition: 'transform 0.2s'
                        }}
                    >
                        <LogIn size={20} />
                        Enter Application
                    </button>
                </form>

                <p style={{ marginTop: '32px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Your details are stored locally for a personalized experience.
                </p>
            </div>

            <style>{`
                @keyframes fadeUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

export default LoginPage;
