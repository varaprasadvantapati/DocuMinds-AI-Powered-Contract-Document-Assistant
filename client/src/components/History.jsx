import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

const History = ({ onSelectDoc }) => {
    const [docs, setDocs] = useState([]);

    useEffect(() => {
        fetch('http://127.0.0.1:5002/api/documents')
            .then(res => res.json())
            .then(data => setDocs(data))
            .catch(err => console.error(err));
    }, []);

    return (
        <div className="glass-panel" style={{ padding: '32px' }}>
            <h2 style={{ marginBottom: '24px' }}>Document History</h2>
            {docs.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>No documents found.</p>
            ) : (
                <div style={{ display: 'grid', gap: '16px' }}>
                    {docs.map(doc => (
                        <div
                            key={doc._id}
                            onClick={() => onSelectDoc(doc)}
                            style={{
                                padding: '16px',
                                background: 'rgba(255,255,255,0.03)',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                            }}
                            className="hover:bg-white/5 transition-colors"
                        >
                            <div>
                                <div style={{ fontWeight: 500 }}>{doc.originalName}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    {new Date(doc.createdAt).toLocaleDateString()}
                                </div>
                            </div>
                            <span style={{ fontSize: '0.8rem', padding: '4px 8px', background: 'rgba(99, 102, 241, 0.2)', borderRadius: '4px', color: '#818cf8' }}>
                                View
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

History.propTypes = {
    onSelectDoc: PropTypes.func.isRequired
};

export default History;
