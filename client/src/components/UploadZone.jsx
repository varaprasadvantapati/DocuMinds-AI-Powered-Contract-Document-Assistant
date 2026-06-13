
import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, CheckCircle, Loader2 } from 'lucide-react';

const UploadZone = ({ onUploadComplete, onUploadStart }) => {
    const [uploading, setUploading] = useState(false);
    const [isDragging, setIsDragging] = useState(false);

    const processFile = async (file) => {
        if (!file) return;
        setUploading(true);
        onUploadStart && onUploadStart();

        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch('http://127.0.0.1:5002/api/documents', {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            if (res.ok) {
                onUploadComplete && onUploadComplete(data);
            } else {
                console.error('Upload Failed Response:', data);
                alert(`Upload Failed: ${data.message || 'Unknown Server Error'}`);
            }
        } catch (err) {
            console.error('Fetch Error:', err);
            alert(`Upload Error: ${err.message}. Please check if the server is running on port 5002.`);
        } finally {
            setUploading(false);
            setIsDragging(false);
        }
    };

    const onDrop = useCallback(acceptedFiles => {
        if (acceptedFiles?.length > 0) {
            processFile(acceptedFiles[0]);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf'],
            'text/plain': ['.txt'],
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
        },
        multiple: false,
        onDragEnter: () => setIsDragging(true),
        onDragLeave: () => setIsDragging(false)
    });

    return (
        <div
            {...getRootProps()}
            className="dashed-card"
            style={{
                padding: '60px 40px',
                textAlign: 'center',
                cursor: 'pointer',
                borderColor: isDragActive ? 'var(--primary)' : 'var(--card-border)',
                backgroundColor: isDragActive ? 'rgba(251, 191, 36, 0.05)' : undefined,
                transition: 'all 0.2s ease'
            }}
        >
            <input {...getInputProps()} />

            <div style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                width: '64px',
                height: '64px',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 24px'
            }}>
                {uploading ? (
                    <Loader2 size={32} className="spin" color="var(--primary)" />
                ) : (
                    <Upload size={32} color="var(--text-muted)" />
                )}
            </div>

            <h3 style={{ fontSize: '1.25rem', marginBottom: '8px', color: 'var(--text-main)' }}>
                {uploading ? 'Analyzing Document...' : 'Upload a legal document'}
            </h3>

            <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>
                Drag & drop or click to select • PDF or TXT files
            </p>

            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><FileText size={14} /> Max 20MB</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle size={14} /> Supported: PDF, TXT</span>
            </div>

            {uploading && (
                <div style={{ marginTop: '24px', color: 'var(--primary)', fontSize: '0.9rem' }}>
                    AI is reading your document...
                </div>
            )}
            <style>{`
                @keyframes spin { 100% { transform: rotate(360deg); } }
                .spin { animation: spin 1s linear infinite; }
            `}</style>
        </div>
    );
};

export default UploadZone;

