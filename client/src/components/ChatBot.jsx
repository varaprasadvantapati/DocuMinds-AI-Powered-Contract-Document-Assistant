import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Loader2, Mic, Volume2, MicOff, Square, Pause, Play } from 'lucide-react';

const ChatBot = ({ documentId }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'assistant', content: 'Hi! I am DocuMinds AI. How can I help you with your documents today?' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const messagesEndRef = useRef(null);
    const recognitionRef = useRef(null);

    // Speech-to-Text (STT) Setup
    const toggleListening = () => {
        if (isListening) {
            recognitionRef.current?.stop();
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert("Your browser does not support voice recognition. Please use Chrome or Edge.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            setInput(transcript);
        };
        recognition.onerror = (event) => {
            console.error("Speech Recognition Error:", event.error);
            setIsListening(false);
        };

        recognition.start();
    };

    // Text-to-Speech (TTS) Setup
    const speak = (text) => {
        if (!window.speechSynthesis) return;
        window.speechSynthesis.cancel(); // Stop any current speech
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;

        utterance.onstart = () => {
            setIsSpeaking(true);
            setIsPaused(false);
        };
        utterance.onend = () => {
            setIsSpeaking(false);
            setIsPaused(false);
        };
        utterance.onerror = () => {
            setIsSpeaking(false);
            setIsPaused(false);
        };

        window.speechSynthesis.speak(utterance);
    };

    const pauseSpeaking = () => {
        if (window.speechSynthesis && !isPaused) {
            window.speechSynthesis.pause();
            setIsPaused(true);
        }
    };

    const resumeSpeaking = () => {
        if (window.speechSynthesis && isPaused) {
            window.speechSynthesis.resume();
            setIsPaused(false);
        }
    };

    const stopSpeaking = () => {
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
            setIsPaused(false);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const handleSend = async () => {
        if (!input.trim() || loading) return;

        const userMessage = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            // Get last 10 messages for context
            const history = messages.slice(-10);

            const res = await fetch('http://127.0.0.1:5002/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-gemini-api-key': localStorage.getItem('gemini_api_key') || ''
                },
                body: JSON.stringify({
                    message: userMessage.content,
                    history,
                    documentId // Send the current document ID for context
                })
            });

            const data = await res.json();
            if (res.ok) {
                setMessages(prev => [...prev, data]);
            } else {
                setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please check your API key or try again later.' }]);
            }
        } catch (error) {
            console.error("Fetch Error Details:", error);
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: `Network error: ${error.message}. Please check if the server is running on 127.0.0.1:5002.`
            }]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') handleSend();
    };

    return (
        <div style={{ position: 'fixed', bottom: '20px', left: '280px', zIndex: 1000 }}>
            {/* Chat Window */}
            {isOpen && (
                <div className="glass-panel" style={{
                    width: '350px',
                    height: '500px',
                    marginBottom: '15px',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    borderRadius: '16px',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                    border: '1px solid var(--glass-border)',
                    background: '#ffffff'
                }}>
                    {/* Header */}
                    <div style={{
                        padding: '16px',
                        borderBottom: '1px solid #e5e7eb',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: '#ffffff'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <MessageSquare size={20} color="var(--primary)" />
                            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#111827' }}>DocuMinds Chat</h3>
                        </div>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            {isSpeaking && (
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                    {isPaused ? (
                                        <button
                                            onClick={resumeSpeaking}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '4px',
                                                fontSize: '0.75rem',
                                                color: '#10b981',
                                                background: '#d1fae5',
                                                padding: '4px 8px',
                                                borderRadius: '4px',
                                                fontWeight: 600
                                            }}
                                            title="Resume Voice"
                                        >
                                            <Play size={12} fill="#10b981" /> Continue
                                        </button>
                                    ) : (
                                        <button
                                            onClick={pauseSpeaking}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '4px',
                                                fontSize: '0.75rem',
                                                color: '#f59e0b',
                                                background: '#fef3c7',
                                                padding: '4px 8px',
                                                borderRadius: '4px',
                                                fontWeight: 600
                                            }}
                                            title="Pause Voice"
                                        >
                                            <Pause size={12} fill="#f59e0b" /> Pause
                                        </button>
                                    )}
                                    <button
                                        onClick={stopSpeaking}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '4px',
                                            fontSize: '0.75rem',
                                            color: '#ef4444',
                                            background: '#fee2e2',
                                            padding: '4px 8px',
                                            borderRadius: '4px',
                                            fontWeight: 600
                                        }}
                                        title="Stop Voice"
                                    >
                                        <Square size={12} fill="#ef4444" /> Stop
                                    </button>
                                </div>
                            )}
                            <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                                <X size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Messages */}
                    <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {messages.map((msg, idx) => (
                            <div key={idx} style={{
                                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                maxWidth: '80%',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '4px'
                            }}>
                                <div style={{
                                    padding: '10px 14px',
                                    borderRadius: '12px',
                                    background: msg.role === 'user' ? 'var(--primary)' : '#f3f4f6',
                                    color: msg.role === 'user' ? '#111827' : '#1f2937',
                                    fontSize: '0.9rem',
                                    borderBottomRightRadius: msg.role === 'user' ? '2px' : '12px',
                                    borderBottomLeftRadius: msg.role === 'user' ? '12px' : '2px',
                                    position: 'relative'
                                }}>
                                    {msg.content}
                                    {msg.role === 'assistant' && (
                                        <button
                                            onClick={() => speak(msg.content)}
                                            style={{
                                                position: 'absolute',
                                                right: '-28px',
                                                top: '50%',
                                                transform: 'translateY(-50%)',
                                                background: 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                color: '#94a3b8'
                                            }}
                                            title="Speak"
                                        >
                                            <Volume2 size={16} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div style={{ alignSelf: 'flex-start', padding: '10px', background: '#f3f4f6', borderRadius: '12px' }}>
                                <Loader2 className="animate-spin" size={16} color="#4b5563" />
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <div style={{ padding: '12px', borderTop: '1px solid var(--glass-border)', display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <button
                            onClick={toggleListening}
                            style={{
                                background: isListening ? '#fef2f2' : '#f3f4f6',
                                border: `1px solid ${isListening ? '#f87171' : '#e5e7eb'}`,
                                borderRadius: '50%',
                                width: '36px',
                                height: '36px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                color: isListening ? '#f87171' : '#4b5563',
                                transition: 'all 0.2s',
                                padding: 0
                            }}
                            title={isListening ? "Listening..." : "Click to speak"}
                        >
                            {isListening ? <MicOff size={18} className="animate-pulse" /> : <Mic size={18} />}
                        </button>
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder={isListening ? "Listening..." : "Ask me anything..."}
                            style={{
                                flex: 1,
                                background: '#f3f4f6',
                                border: '1px solid #e5e7eb',
                                borderRadius: '20px',
                                padding: '8px 16px',
                                color: '#1f2937',
                                outline: 'none',
                                fontSize: '0.9rem'
                            }}
                        />
                        <button
                            onClick={handleSend}
                            disabled={loading || !input.trim()}
                            style={{
                                background: 'var(--primary)',
                                border: 'none',
                                borderRadius: '50%',
                                width: '36px',
                                height: '36px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                opacity: loading || !input.trim() ? 0.5 : 1,
                                color: '#111827'
                            }}
                        >
                            <Send size={16} />
                        </button>
                    </div>
                </div>
            )}

            {/* Floating Button */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    style={{
                        width: '60px',
                        height: '60px',
                        borderRadius: '50%',
                        background: 'var(--primary)',
                        border: 'none',
                        boxShadow: '0 4px 14px rgba(99, 102, 241, 0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        transition: 'transform 0.2s',
                        color: '#111827'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                    <MessageSquare size={28} />
                </button>
            )}
        </div>
    );
};

export default ChatBot;
