
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import UploadZone from './components/UploadZone';
import DocumentViewer from './components/DocumentViewer';
import History from './components/History';
import Settings from './components/Settings';
import ChatBot from './components/ChatBot';
import LoginPage from './components/LoginPage';
import Profile from './components/Profile';
import { Sparkles, Shield, MessageSquare, Search } from 'lucide-react';

function App() {
    const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('user_name'));
    const [currentView, setCurrentView] = useState('dashboard');
    const [currentDoc, setCurrentDoc] = useState(null);

    const handleLogin = (name, email) => {
        setIsLoggedIn(true);
        window.dispatchEvent(new Event('profileUpdate'));
    };

    const handleLogout = () => {
        localStorage.removeItem('user_name');
        localStorage.removeItem('user_email');
        setIsLoggedIn(false);
        setCurrentView('dashboard');
        window.dispatchEvent(new Event('profileUpdate'));
    };

    const handleNavigate = (view) => {
        setCurrentView(view);
        if (view !== 'viewer') setCurrentDoc(null);
    };

    const handleUploadComplete = (doc) => {
        setCurrentDoc(doc);
        setCurrentView('viewer');
    };

    const handleSelectDoc = (doc) => {
        setCurrentDoc(doc);
        setCurrentView('viewer');
    }

    const renderContent = () => {
        if (!isLoggedIn) return <LoginPage onLogin={handleLogin} />;

        switch (currentView) {
            case 'history': return <History onSelectDoc={handleSelectDoc} />;
            case 'settings': return <Settings />;
            case 'profile': return <Profile onLogout={handleLogout} />;
            case 'viewer': return currentDoc ? <DocumentViewer documentId={currentDoc._id} /> : <div style={{ padding: '40px' }}><UploadZone onUploadComplete={handleUploadComplete} /></div>;
            case 'dashboard':
            default:
                return (
                    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '60px 20px', textAlign: 'center' }}>

                        <div style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '6px 12px',
                            borderRadius: '20px',
                            border: '1px solid var(--primary)',
                            color: 'var(--primary)',
                            fontSize: '0.8rem',
                            marginBottom: '24px'
                        }}>
                            <Sparkles size={14} />
                            <span>AI-Powered Analysis</span>
                        </div>

                        <h1 style={{ fontSize: '3.5rem', fontWeight: 700, marginBottom: '16px', lineHeight: '1.2' }}>
                            Upload Your Document
                        </h1>
                        <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto 60px' }}>
                            Get instant AI analysis of your legal documents. Understand risks, key terms, and obligations in seconds.
                        </p>

                        <div style={{ maxWidth: '600px', margin: '0 auto 80px' }}>
                            <UploadZone onUploadComplete={handleUploadComplete} />
                        </div>

                        <h3 style={{ marginBottom: '40px' }}>What you'll get</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                            {[
                                { icon: Sparkles, title: 'Smart Summary', desc: 'Instant plain-English overview' },
                                { icon: Shield, title: 'Risk Detection', desc: 'Identify potentially dangerous clauses' },
                                { icon: MessageSquare, title: 'Q&A Chat', desc: 'Ask questions about your contract' },
                                { icon: Search, title: 'Key Terms', desc: 'Highlight important obligations' }
                            ].map((item, i) => (
                                <div key={i} style={{
                                    padding: '24px',
                                    backgroundColor: 'var(--card-bg)',
                                    border: '1px solid var(--card-border)',
                                    borderRadius: '16px',
                                    textAlign: 'center'
                                }}>
                                    <div style={{
                                        width: '48px', height: '48px',
                                        margin: '0 auto 16px',
                                        backgroundColor: 'rgba(255,255,255,0.05)',
                                        borderRadius: '12px',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        color: item.title === 'Risk Detection' ? '#ef4444' : item.title === 'Smart Summary' ? '#fbbf24' : '#60a5fa'
                                    }}>
                                        <item.icon size={24} />
                                    </div>
                                    <h4 style={{ margin: '0 0 8px' }}>{item.title}</h4>
                                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                );
        }
    }

    if (!isLoggedIn) {
        return <LoginPage onLogin={handleLogin} />;
    }

    return (
        <div style={{ display: 'flex' }}>
            <Sidebar currentView={currentView} onNavigate={handleNavigate} />
            <main style={{
                flex: 1,
                marginLeft: 'var(--sidebar-width)',
                minHeight: '100vh',
                backgroundColor: 'var(--bg-color)',
                position: 'relative'
            }}>
                {renderContent()}
                <ChatBot documentId={currentDoc?._id} />
            </main>
        </div>
    );
}

export default App;
