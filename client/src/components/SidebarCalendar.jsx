import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, X, Bell } from 'lucide-react';

const SidebarCalendar = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [reminders, setReminders] = useState(() => {
        const saved = localStorage.getItem('documinds_reminders');
        return saved ? JSON.parse(saved) : [];
    });
    const [isAddingReminder, setIsAddingReminder] = useState(false);
    const [newReminder, setNewReminder] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date().toDateString());

    useEffect(() => {
        localStorage.setItem('documinds_reminders', JSON.stringify(reminders));
    }, [reminders]);

    const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

    const renderHeader = () => {
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        return (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)' }}>
                    {months[currentDate.getMonth()]} {currentDate.getFullYear()}
                </span>
                <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                        onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))}
                        style={{ padding: '2px', borderRadius: '4px', color: 'var(--text-muted)' }}
                        className="hover-bg"
                    >
                        <ChevronLeft size={16} />
                    </button>
                    <button
                        onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))}
                        style={{ padding: '2px', borderRadius: '4px', color: 'var(--text-muted)' }}
                        className="hover-bg"
                    >
                        <ChevronRight size={16} />
                    </button>
                </div>
            </div>
        );
    };

    const renderDays = () => {
        const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
        return (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', marginBottom: '8px' }}>
                {days.map(day => (
                    <div key={day} style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textAlign: 'center', fontWeight: 600 }}>
                        {day}
                    </div>
                ))}
            </div>
        );
    };

    const renderCells = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const totalDays = daysInMonth(year, month);
        const startDay = firstDayOfMonth(year, month);
        const cells = [];

        // Padding for previous month
        for (let i = 0; i < startDay; i++) {
            cells.push(<div key={`empty-${i}`} />);
        }

        const today = new Date();
        const isToday = (d) => today.getDate() === d && today.getMonth() === month && today.getFullYear() === year;

        for (let d = 1; d <= totalDays; d++) {
            const dateStr = new Date(year, month, d).toDateString();
            const hasReminder = reminders.some(r => r.date === dateStr);
            const isSelected = selectedDate === dateStr;

            cells.push(
                <button
                    key={d}
                    onClick={() => setSelectedDate(dateStr)}
                    style={{
                        height: '24px',
                        width: '24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.75rem',
                        borderRadius: '6px',
                        position: 'relative',
                        color: isSelected ? '#111827' : isToday(d) ? 'var(--primary)' : 'var(--text-main)',
                        backgroundColor: isSelected ? 'var(--primary)' : isToday(d) ? 'rgba(251, 191, 36, 0.1)' : 'transparent',
                        fontWeight: (isSelected || isToday(d)) ? 600 : 400
                    }}
                    className={!isSelected ? "hover-bg" : ""}
                >
                    {d}
                    {hasReminder && !isSelected && (
                        <div style={{
                            position: 'absolute',
                            bottom: '2px',
                            width: '3px',
                            height: '3px',
                            borderRadius: '50%',
                            backgroundColor: 'var(--primary)'
                        }} />
                    )}
                </button>
            );
        }

        return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>{cells}</div>;
    };

    const addReminder = (e) => {
        if (e.key === 'Enter' && newReminder.trim()) {
            setReminders([...reminders, { id: Date.now(), text: newReminder, date: selectedDate }]);
            setNewReminder('');
            setIsAddingReminder(false);
        }
    };

    const removeReminder = (id) => {
        setReminders(reminders.filter(r => r.id !== id));
    };

    const dayReminders = reminders.filter(r => r.date === selectedDate);

    return (
        <div className="glass-panel" style={{ padding: '16px', marginTop: 'auto', marginBottom: '16px', border: '1px solid var(--card-border)' }}>
            {renderHeader()}
            {renderDays()}
            {renderCells()}

            <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)' }}>
                        <Bell size={14} />
                        <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Reminders</span>
                    </div>
                    <button
                        onClick={() => setIsAddingReminder(true)}
                        style={{ color: 'var(--primary)', padding: '2px' }}
                    >
                        <Plus size={16} />
                    </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {isAddingReminder && (
                        <input
                            autoFocus
                            placeholder="Type and press Enter..."
                            value={newReminder}
                            onChange={(e) => setNewReminder(e.target.value)}
                            onKeyDown={addReminder}
                            onBlur={() => setIsAddingReminder(false)}
                            style={{
                                width: '100%',
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid var(--primary)',
                                borderRadius: '4px',
                                padding: '4px 8px',
                                fontSize: '0.75rem',
                                color: 'var(--text-main)',
                                outline: 'none'
                            }}
                        />
                    )}

                    {dayReminders.length > 0 ? dayReminders.map(reminder => (
                        <div key={reminder.id} style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '6px 8px',
                            background: 'rgba(255,255,255,0.03)',
                            borderRadius: '6px',
                            fontSize: '0.75rem'
                        }}>
                            <span style={{ color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '85%' }}>
                                {reminder.text}
                            </span>
                            <button onClick={() => removeReminder(reminder.id)} style={{ color: 'var(--text-muted)' }}>
                                <X size={12} />
                            </button>
                        </div>
                    )) : !isAddingReminder && (
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No reminders for this day.</span>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SidebarCalendar;
