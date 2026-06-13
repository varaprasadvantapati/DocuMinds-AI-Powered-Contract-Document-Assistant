import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { FileText, AlertTriangle, CheckCircle } from 'lucide-react';

const DocumentViewer = ({ documentId }) => {
    const [doc, setDoc] = useState(null);
    const [loading, setLoading] = useState(true);
    const [analyzing, setAnalyzing] = useState(false);
    const [analysisError, setAnalysisError] = useState(null);

    const fetchDocument = async () => {
        try {
            const res = await fetch(`http://127.0.0.1:5002/api/documents/${documentId}`);
            if (!res.ok) throw new Error('Failed to load document');
            const data = await res.json();
            setDoc(data);

            // Trigger analysis if no summary
            if (!data.summary) {
                setAnalyzing(true);
                setAnalysisError(null);
                const apiKey = localStorage.getItem('gemini_api_key');
                const headers = { 'Content-Type': 'application/json' };
                if (apiKey) headers['x-gemini-api-key'] = apiKey;

                try {
                    const analyzeRes = await fetch(`http://127.0.0.1:5002/api/documents/${documentId}/analyze`, {
                        method: 'POST',
                        headers: headers
                    });

                    if (!analyzeRes.ok) {
                        const errorText = await analyzeRes.text(); // Get potential error details
                        throw new Error(analyzeRes.status === 429 ? "Analysis queued (Rate Limit). Please try refreshing in a minute." : "Analysis failed");
                    }

                    const analyzeData = await analyzeRes.json();
                    setDoc(analyzeData);
                } catch (analyzeErr) {
                    console.error("Analysis Error:", analyzeErr);
                    setAnalysisError(analyzeErr.message);
                } finally {
                    setAnalyzing(false);
                }
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (documentId) {
            setLoading(true);
            fetchDocument();
        }
    }, [documentId]);

    if (loading) return <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>Loading analysis...</div>;
    if (!doc) return null;

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 400px', gap: '24px', height: 'calc(100vh - 140px)' }}>
            {/* Main Text Content */}
            <div className="glass-panel" style={{ padding: '32px', overflowY: 'auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid var(--glass-border)' }}>
                    <FileText size={24} color="#818cf8" />
                    <h2 style={{ margin: 0, fontSize: '1.2rem' }}>{doc.originalName}</h2>
                </div>
                <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.8', color: '#cbd5e1' }}>
                    {doc.text}
                </div>
            </div>

            {/* Sidebar Analysis */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', overflowY: 'auto' }}>

                {/* Total Summary Card */}
                <div className="glass-panel" style={{ padding: '24px', background: 'linear-gradient(180deg, rgba(99, 102, 241, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%)' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)' }}>
                        <CheckCircle size={20} /> Total Summary
                    </h3>
                    <p style={{ fontSize: '0.95rem', lineHeight: '1.6', color: 'var(--text-main)' }}>
                        {doc.summary || (analyzing ? "Generating comprehensive analysis... (This may take a moment)" : (analysisError ? <span style={{ color: '#f43f5e' }}>{analysisError}</span> : "Analysis pending"))}
                    </p>
                </div>

                {/* Advantages */}
                <div className="glass-panel" style={{ padding: '24px' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981' }}>
                        <span>👍</span> Advantages
                    </h3>
                    <ul style={{ paddingLeft: '20px', margin: '12px 0 0', color: 'var(--text-main)' }}>
                        {doc.analysis?.advantages?.length > 0 ? (
                            doc.analysis.advantages.map((adv, i) => <li key={i} style={{ marginBottom: '8px' }}>{adv}</li>)
                        ) : (
                            <li style={{ color: 'var(--text-muted)' }}>{analyzing ? 'Analyzing...' : (analysisError ? 'Failed to load' : 'No advantages found')}</li>
                        )}
                    </ul>
                </div>

                {/* Disadvantages */}
                <div className="glass-panel" style={{ padding: '24px' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f43f5e' }}>
                        <span>👎</span> Disadvantages
                    </h3>
                    <ul style={{ paddingLeft: '20px', margin: '12px 0 0', color: 'var(--text-main)' }}>
                        {doc.analysis?.disadvantages?.length > 0 ? (
                            doc.analysis.disadvantages.map((dis, i) => <li key={i} style={{ marginBottom: '8px' }}>{dis}</li>)
                        ) : (
                            <li style={{ color: 'var(--text-muted)' }}>{analyzing ? 'Analyzing...' : (analysisError ? 'Failed to load' : 'No disadvantages found')}</li>
                        )}
                    </ul>
                </div>

                {/* Risks Card */}
                <div className="glass-panel" style={{ padding: '24px' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f43f5e' }}>
                        <AlertTriangle size={20} /> Potential Risks
                    </h3>

                    {/* Risk Distribution Visualization */}
                    {doc.risks && doc.risks.length > 0 && (
                        <div style={{ marginTop: '20px', marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                            <h4 style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '12px' }}>Risk Assessment Overview</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {['High', 'Medium', 'Low'].map((level) => {
                                    const count = doc.risks.filter(r => (r.riskLevel || 'Low') === level).length;
                                    const percentage = doc.risks.length > 0 ? (count / doc.risks.length) * 100 : 0;
                                    const color = level === 'High' ? '#f43f5e' : level === 'Medium' ? '#fbbf24' : '#10b981';

                                    return (
                                        <div key={level}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '6px' }}>
                                                <span style={{ color: color, fontWeight: 600 }}>{level} Risk</span>
                                                <span style={{ color: 'var(--text-muted)' }}>{count} {count === 1 ? 'issue' : 'issues'} ({Math.round(percentage)}%)</span>
                                            </div>
                                            <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                                                <div
                                                    style={{
                                                        height: '100%',
                                                        width: `${percentage}%`,
                                                        background: color,
                                                        borderRadius: '4px',
                                                        boxShadow: `0 0 10px ${color}33`,
                                                        transition: 'width 1s ease-out'
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {doc.risks && doc.risks.length > 0 ? doc.risks.map((risk, i) => (
                            <div key={i} style={{ padding: '12px', background: 'rgba(244, 63, 94, 0.1)', borderRadius: '8px', borderLeft: `3px solid ${risk.riskLevel === 'High' ? '#f43f5e' : (risk.riskLevel === 'Medium' ? '#fbbf24' : '#10b981')}` }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#fda4af' }}>{risk.clause}</span>
                                    <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: risk.riskLevel === 'High' ? '#f43f5e' : (risk.riskLevel === 'Medium' ? '#fbbf24' : '#10b981') }}>{risk.riskLevel}</span>
                                </div>
                                <p style={{ fontSize: '0.85rem', lineHeight: '1.4', margin: '0 0 8px', color: '#e2e8f0' }}>{risk.explanation}</p>
                                <p style={{ fontSize: '0.8rem', color: '#94a3b8', fontStyle: 'italic', margin: 0 }}>Tip: {risk.suggestion}</p>
                            </div>
                        )) : (
                            <p style={{ color: 'var(--text-muted)' }}>No high risks detected (or analysis pending).</p>
                        )}
                    </div>
                </div>


            </div>
        </div>
    );
};

DocumentViewer.propTypes = {
    documentId: PropTypes.string.isRequired
};

export default DocumentViewer;
