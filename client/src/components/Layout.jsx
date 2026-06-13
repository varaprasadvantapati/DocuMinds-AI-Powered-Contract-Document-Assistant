import React from 'react';
import { Bot, FileText, ShieldAlert } from 'lucide-react';

const Layout = ({ children, onNavigate }) => {
    return (
        <div className="layout">
            <header className="glass-panel" style={{
                position: 'sticky',
                top: 20,
                margin: '20px',
                padding: '16px 24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                zIndex: 100
            }}>
                <div
                    style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
                    onClick={() => onNavigate('dashboard')}
                >
                    <div style={{
                        background: 'linear-gradient(135deg, #6366f1, #ec4899)',
                        padding: '8px',
                        borderRadius: '12px',
                        display: 'flex'
                    }}>
                        <Bot size={24} color="white" />
                    </div>
                    <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>DocuMinds</h1>
                </div>
                <nav style={{ display: 'flex', gap: '20px', color: 'var(--text-muted)' }}>
                    <button onClick={() => onNavigate('dashboard')} style={{ background: 'none', border: 'none', color: 'inherit', fontSize: '1rem', cursor: 'pointer', padding: 0 }}>Dashboard</button>
                    <button onClick={() => onNavigate('history')} style={{ background: 'none', border: 'none', color: 'inherit', fontSize: '1rem', cursor: 'pointer', padding: 0 }}>History</button>
                    <button onClick={() => onNavigate('settings')} style={{ background: 'none', border: 'none', color: 'inherit', fontSize: '1rem', cursor: 'pointer', padding: 0 }}>Settings</button>
                </nav>
            </header>

            <main style={{ padding: '0 20px 40px', maxWidth: '1400px', margin: '0 auto' }}>
                {children}
            </main>
        </div>
    );
};

export default Layout;
