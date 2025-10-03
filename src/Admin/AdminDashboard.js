// src/Admin/AdminDashboard.js

import React, { useState } from 'react';
import './AdminDashboard.css';
import TimetableScheduler from './TimetableScheduler';
import ClassSetup from './ClassSetup'; // Corrected import path

// --- Placeholder Components for Navigation Demo (Unchanged) ---
const AssignDutiesView = () => (
    <div className="view-placeholder">
        <h2>Assign Duties Management</h2>
        <p>This is the page for assigning teacher duties.</p>
    </div>
);
const ReportsView = () => (
    <div className="view-placeholder">
        <h2>Reports Generation</h2>
        <p>This is the page for viewing administrative reports.</p>
    </div>
);
// --------------------------------------------------

const DashboardHeader = ({ collegeName, onViewChange }) => (
    <header className="dashboard-header">
        <div className="dashboard-logo">Admin Panel - {collegeName}</div>
        <nav className="dashboard-nav">
            {/* Navigation buttons trigger a state change in the parent component */}
            <button onClick={() => onViewChange('classSetup')}>Class Setup</button>
            <button onClick={() => onViewChange('duties')}>Assign Duties</button>
            <button onClick={() => onViewChange('timetable')}>Timetable</button>
            <button onClick={() => onViewChange('reports')}>Reports</button>
            <button className="logout-btn" onClick={() => alert("Logging out...")}>Logout</button>
        </nav>
    </header>
);

const AdminDashboard = ({ loggedInCollegeName }) => {
    // State to manage the active view (defaults to 'timetable')
    const [currentView, setCurrentView] = useState('timetable');
    
    // State for filtering (used by TimetableScheduler)
    const [selectedYear, setSelectedYear] = useState('I');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
    const [selectedWeek, setSelectedWeek] = useState('Current Week');

    const college = loggedInCollegeName || "Default University Name";

    // Function to render the correct component based on state
    const renderView = () => {
        switch (currentView) {
            case 'classSetup':
                // FIX: Pass the state setter (setCurrentView) as the onNavigate prop.
                // ClassSetup will call this function with 'timetable' when the dashboard button is clicked.
                return <ClassSetup onNavigate={setCurrentView} />; 
            case 'duties':
                return <AssignDutiesView />;
            case 'reports':
                return <ReportsView />;
            case 'timetable':
            default:
                return <TimetableScheduler selectedYear={selectedYear} />;
        }
    };

    return (
        <div className="admin-dashboard-container">
            <DashboardHeader 
                collegeName={college} 
                onViewChange={setCurrentView} 
            />

            <main className="dashboard-main">
                <h1 className="welcome-heading">
                    Welcome, Admin of <span className="college-name-highlight">{college}</span>
                </h1>
                
                <p className="task-summary">Manage teacher duties and weekly timetables.</p>

                {/* Render the dynamically selected view component */}
                {renderView()}
            </main>
        </div>
    );
};

export default AdminDashboard;