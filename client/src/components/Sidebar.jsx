import React from 'react';
import { LayoutGrid, FileText, Search, Settings, UploadCloud, AlertTriangle } from 'lucide-react';
import SidebarCalendar from './SidebarCalendar';

const Sidebar = ({ currentView, onNavigate }) => {
    const [profile, setProfile] = React.useState({
        name: localStorage.getItem('user_name') || 'User Name',
        email: localStorage.getItem('user_email') || 'user@example.com'
    });

    React.useEffect(() => {
        const updateProfile = () => {
            setProfile({
                name: localStorage.getItem('user_name') || 'User Name',
                email: localStorage.getItem('user_email') || 'user@example.com'
            });
        };

        window.addEventListener('profileUpdate', updateProfile);
        return () => window.removeEventListener('profileUpdate', updateProfile);
    }, []);

    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
        { id: 'history', label: 'Documents', icon: FileText },
        { id: 'search', label: 'Search', icon: Search },
        { id: 'settings', label: 'Settings', icon: Settings },
    ];

    const initials = profile.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);

    return (
        <aside style={{
            width: 'var(--sidebar-width)',
            height: '100vh',
            position: 'fixed',
            left: 0,
            top: 0,
            backgroundColor: 'var(--bg-color)',
            borderRight: '1px solid var(--card-border)',
            display: 'flex',
            flexDirection: 'column',
            padding: '24px',
            zIndex: 50
        }}>
            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
                <div style={{
                    backgroundColor: 'var(--primary)',
                    borderRadius: '8px',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <div style={{ width: '16px', height: '16px', border: '2px solid #111827', borderRadius: '4px' }}></div>
                </div>
                <div>
                    <h1 style={{ fontSize: '1.25rem', margin: 0 }}>DocuMinds</h1>
                    <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>AI Document Assistant</p>
                </div>
            </div>

            {/* Profile Header */}
            <button
                onClick={() => onNavigate('profile')}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '16px',
                    background: currentView === 'profile' ? 'rgba(251, 191, 36, 0.1)' : 'rgba(255,255,255,0.03)',
                    borderRadius: '12px',
                    border: currentView === 'profile' ? '1px solid var(--primary)' : '1px solid var(--card-border)',
                    marginBottom: '24px',
                    width: '100%',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    outline: 'none'
                }}
            >
                <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--primary), #fb923c)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#111827',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    flexShrink: 0
                }}>
                    {initials || 'U'}
                </div>
                <div style={{ overflow: 'hidden' }}>
                    <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600, color: currentView === 'profile' ? 'var(--primary)' : 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {profile.name}
                    </p>
                    <p style={{ margin: 0, fontSize: '0.7rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {profile.email}
                    </p>
                </div>
            </button>

            {/* CTA */}
            <button
                className="btn-primary"
                onClick={() => onNavigate('dashboard')}
                style={{ width: '100%', justifyContent: 'center', marginBottom: '32px' }}
            >
                <UploadCloud size={18} />
                Upload Document
            </button>

            {/* Navigation */}
            <nav style={{ flex: 1, overflowY: 'auto', marginBottom: '16px' }}>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                    {navItems.map((item) => (
                        <li key={item.id} style={{ marginBottom: '8px' }}>
                            <button
                                onClick={() => onNavigate(item.id)}
                                style={{
                                    width: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    padding: '10px 12px',
                                    borderRadius: '8px',
                                    color: currentView === item.id ? 'var(--primary)' : 'var(--text-muted)',
                                    backgroundColor: currentView === item.id ? 'rgba(251, 191, 36, 0.1)' : 'transparent',
                                    fontWeight: currentView === item.id ? 500 : 400
                                }}
                            >
                                <item.icon size={20} />
                                {item.label}
                            </button>
                        </li>
                    ))}
                </ul>
            </nav>

            {/* Calendar */}
            <SidebarCalendar />

            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', gap: '8px', alignItems: 'flex-start', paddingTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <AlertTriangle size={12} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>This AI assistant is not a lawyer and does not provide legal advice.</span>
            </div>
        </aside>
    );
};

export default Sidebar;
