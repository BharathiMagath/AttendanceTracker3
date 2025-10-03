// src/Admin/TimetableScheduler.js

import React, { useState } from 'react';
import './TimetableScheduler.css';

// --- MOCK DATA ---
const MOCK_PROFESSORS = [
    "Dr. A. Bharathi", 
    "Prof. S. Kumar", 
    "Dr. V. Ganesh", 
    "Ms. R. Priya", 
    "Mr. K. Selvam", 
    "Dr. Z. Ahmed",
    "Prof. L. Joseph",
    "Ms. T. Swetha",
];

const initialSchedule = [
    { id: 1, day: 'Mon', start: '09:00', end: '10:00', course: 'Data Structures', teacher: MOCK_PROFESSORS[0], color: 'purple' },
    { id: 2, day: 'Wed', start: '11:00', end: '12:00', course: 'Machine Learning', teacher: MOCK_PROFESSORS[2], color: 'red' },
    { id: 3, day: 'Fri', start: '14:00', end: '15:00', course: 'Digital Logic', teacher: MOCK_PROFESSORS[1], color: 'green' },
];

// Time conversion utility: Converts HH:MM string to minutes from midnight
const timeToMinutes = (time) => {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
};

// --- Add/Edit Modal Component ---
const ScheduleModal = ({ isOpen, onClose, scheduleItem, professors, onSave, onDelete }) => {
    const [formData, setFormData] = useState(scheduleItem || { 
        id: Date.now(), 
        day: 'Mon', 
        start: '09:00', 
        end: '10:00', 
        course: '', 
        teacher: '', 
        color: 'blue' 
    });

    if (!isOpen) return null;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    const isEditing = !!scheduleItem;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="schedule-modal-card" onClick={(e) => e.stopPropagation()}>
                <h3>{isEditing ? 'Edit Schedule Slot' : 'Add New Slot'}</h3>
                
                <form onSubmit={handleSubmit} className="modal-form-content">
                    {/* Day Selection */}
                    <label>Day</label>
                    <select name="day" value={formData.day} onChange={handleChange} required>
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <option key={d} value={d}>{d}</option>)}
                    </select>

                    {/* Time Inputs */}
                    <div className="time-group">
                        <label>Start Time</label>
                        <input type="time" name="start" value={formData.start} onChange={handleChange} required />
                        <label>End Time</label>
                        <input type="time" name="end" value={formData.end} onChange={handleChange} required />
                    </div>

                    {/* Course Name */}
                    <label>Course Name</label>
                    <input type="text" name="course" placeholder="e.g., Data Structures" value={formData.course} onChange={handleChange} required />

                    {/* Teacher/Professor Selection (Searchable) */}
                    <label>Professor</label>
                    <select name="teacher" value={formData.teacher} onChange={handleChange} required>
                        <option value="" disabled>Select Professor</option>
                        {professors.map((p, i) => <option key={i} value={p}>{p}</option>)}
                    </select>
                    
                    <div className="modal-actions">
                        {isEditing && (
                            <button type="button" onClick={() => onDelete(formData.id)} className="delete-btn">
                                Remove
                            </button>
                        )}
                        <button type="submit" className="save-btn">
                            {isEditing ? 'Update Slot' : 'Add Slot'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};


// --- TIMETABLE SCHEDULER COMPONENT ---
const TimetableScheduler = () => {
    const [schedule, setSchedule] = useState(initialSchedule);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null); // The item currently being edited

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    // Time slots from 8:00 AM to 4:00 PM (15-minute intervals)
    const startTimeMinutes = timeToMinutes('08:00');
    const endTimeMinutes = timeToMinutes('16:00'); 
    const intervalMinutes = 30; // 30-minute intervals for simplicity in this version
    const gridRows = Math.ceil((endTimeMinutes - startTimeMinutes) / intervalMinutes); 

    const timeSlots = [];
    for (let i = 0; i <= gridRows; i++) {
        const totalMinutes = startTimeMinutes + i * intervalMinutes;
        const h = Math.floor(totalMinutes / 60);
        const m = totalMinutes % 60;
        timeSlots.push(`${h < 10 ? '0' + h : h}:${m < 10 ? '0' + m : m}`);
    }

    const handleSave = (newSlot) => {
        setSchedule(prev => {
            if (editingItem) {
                // Update existing slot
                return prev.map(item => (item.id === newSlot.id ? newSlot : item));
            } else {
                // Add new slot
                return [...prev, { ...newSlot, id: Date.now() }];
            }
        });
        setIsModalOpen(false);
        setEditingItem(null);
    };

    const handleDelete = (id) => {
        if (window.confirm("Are you sure you want to delete this schedule slot?")) {
            setSchedule(prev => prev.filter(item => item.id !== id));
            setIsModalOpen(false);
            setEditingItem(null);
        }
    };

    const handleBlockClick = (block) => {
        setEditingItem(block);
        setIsModalOpen(true);
    };

    const handleOpenAdd = () => {
        setEditingItem(null);
        setIsModalOpen(true);
    };
    
    // Calculates CSS grid placement
    const getBlockStyle = (block) => {
        const startMin = timeToMinutes(block.start);
        const endMin = timeToMinutes(block.end);
        
        // Rows start at 1, but we have 2 header rows, so actual content starts at row 3
        const startRow = (startMin - startTimeMinutes) / intervalMinutes + 3; 
        const spanRows = (endMin - startMin) / intervalMinutes;
        const dayIndex = days.indexOf(block.day);
        
        return {
            gridRow: `${startRow} / span ${spanRows}`,
            gridColumn: dayIndex + 2, // +2 for time axis column
            backgroundColor: `var(--color-${block.color})`, 
        };
    };

    return (
        <div className="scheduler-page-container">
            {/* Modal for Add/Edit */}
            <ScheduleModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                scheduleItem={editingItem}
                professors={MOCK_PROFESSORS}
                onSave={handleSave}
                onDelete={handleDelete}
            />

            <div className="scheduler-header">
                <div className="header-nav">
                    <button className="nav-btn">{"<"}</button>
                    <button className="nav-btn today-btn">Current Week</button>
                    <button className="nav-btn">{">"}</button>
                    <span className="date-range">Dynamic Week View</span>
                </div>
                <div className="view-selector">
                    <button className="active">Week View</button>
                </div>
            </div>

            <div className="scheduler-main">
                
                {/* Left Control Panel */}
                <div className="control-panel-sidebar">
                    <h3 className="sidebar-title">Controls</h3>
                    <input type="text" placeholder="Select Class (Filter)" />
                    <input type="text" placeholder="Select Teacher (Filter)" />
                    <input type="text" placeholder="Select Room (Filter)" />
                    
                    <button className="action-btn show-btn">Show Timetable</button>
                    <button className="action-btn add-btn" onClick={handleOpenAdd}>+ Add New Slot</button>
                    
                    <div className="professor-list">
                        <h4>Available Professors:</h4>
                        <ul>
                            {MOCK_PROFESSORS.slice(0, 5).map(p => <li key={p}>{p}</li>)}
                            <li>... {MOCK_PROFESSORS.length - 5} more</li>
                        </ul>
                    </div>
                </div>

                {/* Timetable Grid */}
                <div className="timetable-grid-wrapper">
                    <div 
                        className="timetable-grid"
                        style={{ gridTemplateRows: `auto auto repeat(${gridRows}, ${intervalMinutes}px)` }} // Dynamic rows based on interval
                    >
                        {/* Static Header Row 1 (Day Labels) */}
                        <div className="grid-header-corner grid-item">Time</div> 
                        {days.map((day, index) => (
                            <div key={index} className="grid-header-day grid-item">{day}</div>
                        ))}

                        {/* Static Header Row 2 (Optional Time Labels) */}
                        <div className="grid-header-corner grid-item"></div>
                        {days.map((day, index) => (
                            <div key={`col-info-${index}`} className="grid-header-day-label grid-item">
                                Year / Batch
                            </div>
                        ))}
                        
                        {/* Time Axis and Grid Cells */}
                        {timeSlots.slice(0, -1).map((time, row) => ( // Exclude the last slot for axis label
                            <React.Fragment key={time}>
                                <div className="grid-time-axis grid-item">
                                    {time}
                                </div>
                                {/* Draw grid cells for each time slot */}
                                {days.map((day, col) => (
                                    <div key={`${day}-${time}`} className="grid-cell"></div>
                                ))}
                            </React.Fragment>
                        ))}
                        
                        {/* Schedule Blocks (Dynamic) */}
                        {schedule.map(block => (
                            <div
                                key={block.id}
                                className={`schedule-block ${block.color}`}
                                style={getBlockStyle(block)}
                                onClick={() => handleBlockClick(block)}
                            >
                                <span className="block-time">{block.start} - {block.end}</span>
                                <span className="block-subject">{block.course}</span>
                                <span className="block-teacher">{block.teacher}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TimetableScheduler;