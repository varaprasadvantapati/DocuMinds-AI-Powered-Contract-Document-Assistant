import React, { useState } from 'react';
import { User, Mail, LogOut, Shield, ShieldCheck, Clock, Edit2, Check, X } from 'lucide-react';

const Profile = ({ onLogout }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState(localStorage.getItem('user_name') || 'User Name');
    const [email, setEmail] = useState(localStorage.getItem('user_email') || 'user@example.com');
    const [tempName, setTempName] = useState(name);
    const [tempEmail, setTempEmail] = useState(email);

    const handleEdit = () => {
        setTempName(name);
        setTempEmail(email);
        setIsEditing(true);
    };

    const handleSave = () => {
        setName(tempName);
        setEmail(tempEmail);
        localStorage.setItem('user_name', tempName);
        localStorage.setItem('user_email', tempEmail);
        window.dispatchEvent(new Event('profileUpdate'));
        setIsEditing(false);
    };

    const handleCancel = () => {
        setIsEditing(false);
    };

    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 20px' }}>
            <div className="glass-panel" style={{ padding: '40px', position: 'relative', overflow: 'hidden' }}>
                {/* Background Decoration */}
                <div style={{
                    position: 'absolute',
                    top: '-50px',
                    right: '-50px',
                    width: '200px',
                    height: '200px',
                    backgroundColor: 'rgba(251, 191, 36, 0.05)',
                    borderRadius: '50%',
                    filter: 'blur(40px)'
                }}></div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '32px', marginBottom: '40px', position: 'relative' }}>
                    <div style={{
                        width: '100px',
                        height: '100px',
                        borderRadius: '24px',
                        background: 'linear-gradient(135deg, var(--primary), #fb923c)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#111827',
                        fontSize: '2.5rem',
                        fontWeight: 800,
                        boxShadow: '0 10px 25px -5px rgba(251, 191, 36, 0.3)',
                        flexShrink: 0
                    }}>
                        {initials || 'U'}
                    </div>
                    <div style={{ flex: 1 }}>
                        {isEditing ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div style={{ position: 'relative' }}>
                                    <User size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                    <input
                                        type="text"
                                        value={tempName}
                                        onChange={(e) => setTempName(e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '8px 12px 8px 36px',
                                            background: 'rgba(0,0,0,0.2)',
                                            border: '1px solid var(--glass-border)',
                                            borderRadius: '8px',
                                            color: 'var(--text-main)',
                                            fontSize: '1.25rem',
                                            fontWeight: 600,
                                            outline: 'none'
                                        }}
                                    />
                                </div>
                                <div style={{ position: 'relative' }}>
                                    <Mail size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                    <input
                                        type="email"
                                        value={tempEmail}
                                        onChange={(e) => setTempEmail(e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '8px 12px 8px 36px',
                                            background: 'rgba(0,0,0,0.2)',
                                            border: '1px solid var(--glass-border)',
                                            borderRadius: '8px',
                                            color: 'var(--text-muted)',
                                            fontSize: '0.9rem',
                                            outline: 'none'
                                        }}
                                    />
                                </div>
                                <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                                    <button onClick={handleSave} className="btn-primary" style={{ padding: '6px 16px', fontSize: '0.85rem' }}>
                                        <Check size={16} /> Save Changes
                                    </button>
                                    <button onClick={handleCancel} style={{
                                        padding: '6px 16px',
                                        fontSize: '0.85rem',
                                        background: 'rgba(255,255,255,0.05)',
                                        border: '1px solid var(--glass-border)',
                                        borderRadius: '8px',
                                        color: 'var(--text-muted)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        cursor: 'pointer'
                                    }}>
                                        <X size={16} /> Cancel
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '8px' }}>
                                    <h1 style={{ fontSize: '2.5rem', margin: 0, fontWeight: 700 }}>{name}</h1>
                                    <button
                                        onClick={handleEdit}
                                        style={{
                                            padding: '8px',
                                            borderRadius: '50%',
                                            background: 'rgba(255,191,36,0.1)',
                                            border: 'none',
                                            color: 'var(--primary)',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            transition: 'transform 0.2s'
                                        }}
                                    >
                                        <Edit2 size={18} />
                                    </button>
                                </div>
                                <p style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '1.1rem', margin: 0 }}>
                                    <Mail size={18} />
                                    {email}
                                </p>
                            </>
                        )}
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                    <div style={{ padding: '24px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '16px', border: '1px solid var(--card-border)' }}>
                        <div style={{ color: 'var(--primary)', marginBottom: '12px' }}><ShieldCheck size={28} /></div>
                        <h4 style={{ marginBottom: '4px' }}>Account Status</h4>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Active • Free Tier</p>
                    </div>
                    <div style={{ padding: '24px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '16px', border: '1px solid var(--card-border)' }}>
                        <div style={{ color: '#60a5fa', marginBottom: '12px' }}><Clock size={28} /></div>
                        <h4 style={{ marginBottom: '4px' }}>Last Activity</h4>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Today at {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                </div>

                <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h3 style={{ marginBottom: '8px' }}>Security</h3>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Your data is stored locally in your browser.</p>
                    </div>
                    <button
                        onClick={onLogout}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            backgroundColor: 'rgba(239, 68, 68, 0.1)',
                            color: '#ef4444',
                            border: '1px solid rgba(239, 68, 68, 0.2)',
                            padding: '12px 24px',
                            borderRadius: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                    >
                        <LogOut size={20} />
                        Log Out Account
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Profile;
