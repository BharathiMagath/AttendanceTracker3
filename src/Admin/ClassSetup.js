// src/Admin/ClassSetup.jsx (Final Version)

import React, { useState, useEffect, useMemo } from "react";
import "./ClassSetup.css";
import PaginationControls from './PaginationControl';

const MOCK_TEACHERS = ["Dr. Bharathi", "Prof. Kumar", "Dr. Ganesh", "Ms. Priya", "Mr. Selvam"];
const MOCK_DEPARTMENTS = ["CSE", "ECE", "MECH", "CIVIL", "IT"];
const MOCK_CLASS_TYPES = ["Regular", "Lab", "Workshop"];

const DEFAULT_CLASS = {
  id: 1,
  batch: "2022-2025",
  section: "A",
  department: "CSE",
  classRoom: "R101",
  classType: "Regular",
  tutor: MOCK_TEACHERS[0],
  totalHours: 30,
  creditPoints: 20,
  attendancePercent: 75,
  startDate: "2022-08-15",
  endDate: "2025-05-30",
  students: [
    { id: 1, name: "Alice", parent: "Mr. John", contact: "9876543210", email: "alice@mail.com", rollNo: "CSE001" },
    { id: 2, name: "Bob", parent: "Ms. Mary", contact: "9876543211", email: "bob@mail.com", rollNo: "CSE002" },
    { id: 3, name: "Charlie", parent: "Mr. Smith", contact: "9876543212", email: "charlie@mail.com", rollNo: "CSE003" },
    { id: 4, name: "Diana", parent: "Ms. Green", contact: "9876543213", email: "diana@mail.com", rollNo: "CSE004" },
    { id: 5, name: "Eve", parent: "Mr. Black", contact: "9876543214", email: "eve@mail.com", rollNo: "CSE005" },
    { id: 6, name: "Frank", parent: "Ms. White", contact: "9876543215", email: "frank@mail.com", rollNo: "CSE006" },
  ],
  semesters: [
    {
      sem: 1,
      subjects: [
        { id: 1, name: "Math-I", code: "MA101", type: "Core", hours: 4, credit: 3, attendance: 75, teacher: MOCK_TEACHERS[1] },
        { id: 2, name: "Physics", code: "PH101", type: "Core", hours: 3, credit: 3, attendance: 75, teacher: MOCK_TEACHERS[2] }
      ]
    },
    {
      sem: 2,
      subjects: [
        { id: 3, name: "DSA", code: "CS201", type: "Core", hours: 4, credit: 4, attendance: 75, teacher: MOCK_TEACHERS[3] },
        { id: 4, name: "Web Dev", code: "CS202", type: "Elective", hours: 3, credit: 3, attendance: 75, teacher: MOCK_TEACHERS[4] }
      ]
    }
  ]
};

const steps = ["Class Details", "Add Students", "Add Subjects", "Review & Save"];

const getBatchStartYear = (batch) => batch ? parseInt(batch.split('-')[0]) : null;

const getUniqueBatchYears = (classes) => {
    const years = classes.map(c => getBatchStartYear(c.batch)).filter(y => y !== null);
    return [...new Set(years)].sort((a, b) => b - a);
};

const ClassSetup = ({ onNavigate }) => { 
    const loadData = () => {
        const initialClasses = [
            { ...DEFAULT_CLASS, id: 101, batch: "2022-2025", section: "A", department: "CSE", tutor: MOCK_TEACHERS[0] },
            { ...DEFAULT_CLASS, id: 102, batch: "2022-2025", section: "B", department: "ECE", classType: "Lab", tutor: MOCK_TEACHERS[1] },
            { ...DEFAULT_CLASS, id: 103, batch: "2021-2024", section: "A", department: "MECH", tutor: MOCK_TEACHERS[2] },
            { ...DEFAULT_CLASS, id: 104, batch: "2023-2026", section: "C", department: "IT", tutor: MOCK_TEACHERS[3] },
            { ...DEFAULT_CLASS, id: 105, batch: "2022-2025", section: "D", department: "CIVIL", tutor: MOCK_TEACHERS[4] },
            { ...DEFAULT_CLASS, id: 106, batch: "2020-2023", section: "A", department: "CSE", tutor: MOCK_TEACHERS[0] },
            { ...DEFAULT_CLASS, id: 107, batch: "2023-2026", section: "B", department: "ECE", tutor: MOCK_TEACHERS[1] },
        ];
        const saved = localStorage.getItem("classSetup");
        return saved ? JSON.parse(saved) : initialClasses;
    };

    const [classes, setClasses] = useState(loadData);
    const [step, setStep] = useState(1);
    const [addingClass, setAddingClass] = useState(false);
    const [newClass, setNewClass] = useState({ ...DEFAULT_CLASS, id: Date.now(), students: [], semesters: [] });

    const [filters, setFilters] = useState({
        batchStartYear: '', 
        batchEndYear: '',  
        department: '',
        tutor: '',
    });

    const handleFilterChange = (name, value) => {
        setFilters(prev => ({ ...prev, [name]: value }));
        setClassCurrentPage(1);
    };

    const filteredClasses = useMemo(() => {
        return classes.filter(c => {
            const batchStartMatch = !filters.batchStartYear || getBatchStartYear(c.batch) === parseInt(filters.batchStartYear);
            const batchEndYear = c.batch ? parseInt(c.batch.split('-')[1]) : null;
            const batchEndMatch = !filters.batchEndYear || batchEndYear === parseInt(filters.batchEndYear);
            const departmentMatch = !filters.department || c.department === filters.department;
            const tutorMatch = !filters.tutor || c.tutor === filters.tutor;
            
            return batchStartMatch && batchEndMatch && departmentMatch && tutorMatch;
        });
    }, [classes, filters]);

    const uniqueBatchStartYears = useMemo(() => getUniqueBatchYears(classes), [classes]);
    const uniqueBatchEndYears = useMemo(() => {
        const years = classes.map(c => c.batch ? parseInt(c.batch.split('-')[1]) : null).filter(y => y !== null);
        return [...new Set(years)].sort((a, b) => b - a);
    }, [classes]);
    const uniqueDepartments = useMemo(() => [...new Set(classes.map(c => c.department))], [classes]);
    const uniqueTutors = useMemo(() => [...new Set(classes.map(c => c.tutor))], [classes]);
    
    const [classCurrentPage, setClassCurrentPage] = useState(1);
    const [classesPerPage, setClassesPerPage] = useState(5);

    const [studentCurrentPage, setStudentCurrentPage] = useState(1);
    const [studentsPerPage, setStudentsPerPage] = useState(5);

    useEffect(() => {
        localStorage.setItem("classSetup", JSON.stringify(classes));
    }, [classes]);

    const nextStep = () => setStep(prev => Math.min(prev + 1, 4));
    const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

    const startAddingClass = () => {
        setNewClass({ ...DEFAULT_CLASS, id: Date.now(), students: [], semesters: [] });
        setStep(1);
        setStudentCurrentPage(1);
        setAddingClass(true);
    };

    const addStudent = (student) => {
        const students = [...newClass.students, { ...student, id: Date.now() }];
        setNewClass({ ...newClass, students });
        const newTotalPages = Math.ceil((students.length) / studentsPerPage);
        setStudentCurrentPage(newTotalPages);
    };

    const handleCSVUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            const lines = event.target.result.split("\n").filter(line => line.trim() !== '');
            const students = lines.slice(1).map(line => {
                const [name, parent, contact, email, rollNo] = line.split(",").map(item => item.trim());
                if (name && rollNo) {
                    return { id: Date.now() + Math.random(), name, parent, contact, email, rollNo };
                }
                return null;
            }).filter(s => s !== null);
            
            const allStudents = [...newClass.students, ...students];
            setNewClass({ ...newClass, students: allStudents });
            
            const newTotalPages = Math.ceil(allStudents.length / studentsPerPage);
            setStudentCurrentPage(newTotalPages);
        };
        reader.readAsText(file);
    };

    const addSubject = (sem, subject) => {
        let updatedSemesters;
        const existingSemIndex = newClass.semesters.findIndex(s => s.sem === sem);

        if (existingSemIndex > -1) {
            const updatedSem = { ...newClass.semesters[existingSemIndex], subjects: [...newClass.semesters[existingSemIndex].subjects, { ...subject, id: Date.now() }] };
            updatedSemesters = newClass.semesters.map((s, idx) => (idx === existingSemIndex ? updatedSem : s));
        } else {
            const newSem = { sem, subjects: [{ ...subject, id: Date.now() }] };
            updatedSemesters = [...newClass.semesters, newSem].sort((a, b) => a.sem - b.sem);
        }

        setNewClass({ ...newClass, semesters: updatedSemesters });
    };

    const saveClass = () => {
        if (!newClass.batch || !newClass.section || !newClass.department || !newClass.tutor) return alert("Please fill all required Class Details (Batch, Section, Dept, Tutor).");
        if (newClass.students.length === 0) return alert("Please add at least one student.");
        if (newClass.semesters.length === 0 || newClass.semesters.every(s => s.subjects.length === 0)) return alert("Please add at least one subject to a semester.");

        setClasses([...classes, { ...newClass, id: Date.now() }]);
        setAddingClass(false);
        setStep(1);
        setNewClass({ ...DEFAULT_CLASS, id: Date.now(), students: [], semesters: [] });
        setClassCurrentPage(1); 
        alert(`Class ${newClass.department} - ${newClass.batch} ${newClass.section} saved successfully! 🎉`);
    };
    
    const indexOfLastClass = classCurrentPage * classesPerPage;
    const indexOfFirstClass = indexOfLastClass - classesPerPage;
    const currentClasses = filteredClasses.slice(indexOfFirstClass, indexOfLastClass);
    const totalClassPages = Math.ceil(filteredClasses.length / classesPerPage);

    const handleClassPageChange = (pageNumber) => {
        if (pageNumber >= 1 && pageNumber <= totalClassPages) {
            setClassCurrentPage(pageNumber);
        }
    };
    
    const indexOfLastStudent = studentCurrentPage * studentsPerPage;
    const indexOfFirstStudent = indexOfLastStudent - studentsPerPage;
    const currentStudents = newClass.students.slice(indexOfFirstStudent, indexOfLastStudent);
    const totalStudentPages = Math.ceil(newClass.students.length / studentsPerPage);

    const handleStudentPageChange = (pageNumber) => {
        if (pageNumber >= 1 && pageNumber <= totalStudentPages) {
            setStudentCurrentPage(pageNumber);
        }
    };

    const handleDashboardClick = () => {
        if (onNavigate) {
            onNavigate('timetable'); 
        }
    };

    return (
        <div className="class-setup-container">
            {/* The Back to Dashboard button is now handled by the parent AdminDashboard component 
                via the 'admin-sub-nav-row' class to position it correctly. */}

            {!addingClass && (
                <div className="existing-classes-view">
                    
                    <h3 className="section-title">Existing Classes ({filteredClasses.length} shown of {classes.length})</h3>

                    {/* Filter Controls */}
                    <FilterControls 
                        filters={filters}
                        handleFilterChange={handleFilterChange}
                        uniqueBatchStartYears={uniqueBatchStartYears}
                        uniqueBatchEndYears={uniqueBatchEndYears}
                        uniqueDepartments={uniqueDepartments}
                        uniqueTutors={uniqueTutors}
                    />

                    <div className="class-list">
                        {currentClasses.length > 0 ? (
                            currentClasses.map(c => (
                                <ClassCard key={c.id} c={c} />
                            ))
                        ) : (
                            <p className="empty-message">No classes match the current filters. Please try a different selection.</p>
                        )}
                    </div>

                    {filteredClasses.length > 0 && (
                        <PaginationControls
                            currentPage={classCurrentPage}
                            totalPages={totalClassPages}
                            onPageChange={handleClassPageChange}
                            itemsPerPage={classesPerPage}
                            onItemsPerPageChange={setClassesPerPage}
                        />
                    )}
                    
                    {/* FIX: New container for positioning the button to the bottom right */}
                    <div className="add-class-btn-row">
                        <button className="add-btn large-add-btn" onClick={startAddingClass}>
                            <i className="fas fa-plus-circle"></i> + Add New Class
                        </button>
                    </div>
                </div>
            )}

            {addingClass && (
                <div className="setup-workflow">
                    {/* Stepper */}
                    <div className="stepper">
                        {steps.map((s, idx) => (
                            <div key={idx} className={`step ${step === idx + 1 ? "active" : ""}`} onClick={() => setStep(idx + 1)}>
                                <span className="step-number">{idx + 1}</span>
                                <div className="step-name">{s}</div>
                            </div>
                        ))}
                    </div>

                    {/* Steps Content */}
                    <div className="step-content">
                        {step === 1 && <ClassDetailsStep newClass={newClass} setNewClass={setNewClass} />}
                        {step === 2 && (
                            <AddStudentsStep 
                                newClass={newClass} 
                                addStudent={addStudent} 
                                handleCSVUpload={handleCSVUpload} 
                                currentStudents={currentStudents}
                                studentPagination={{ studentCurrentPage, totalStudentPages, handleStudentPageChange, studentsPerPage, setStudentsPerPage }}
                            />
                        )}
                        {step === 3 && <AddSubjectsStep newClass={newClass} addSubject={addSubject} />}
                        {step === 4 && <ReviewAndSaveStep newClass={newClass} saveClass={saveClass} />}
                    </div>

                    {/* Navigation Buttons */}
                    <div className="button-row-full">
                        {step > 1 && <button className="nav-btn back-btn" onClick={prevStep}>← Back</button>}
                        {step < 4 && <button className="nav-btn next-btn" onClick={nextStep}>Next: {steps[step]} →</button>}
                        {step === 4 && <button className="nav-btn save-btn" onClick={saveClass}>✅ Save Class</button>}
                    </div>
                </div>
            )}
        </div>
    );
};

// --- Sub-components (Unchanged) ---

const ClassCard = ({ c }) => {
    const departmentClass = `dept-${c.department.toLowerCase()}`;
    
    return (
        <div className={`class-card professional-card ${departmentClass}`}>
            <h4 className="card-header">{c.department} - {c.batch} {c.section} <span className={`class-type-badge ${c.classType.toLowerCase()}`}>{c.classType}</span></h4>
            <div className="card-details">
                <p><strong>Room:</strong> {c.classRoom} | <strong>Tutor:</strong> {c.tutor}</p>
                <p><strong>Hours/Credit:</strong> {c.totalHours} hrs / {c.creditPoints} pts | <strong>Min. Attendance:</strong> {c.attendancePercent}%</p>
                <p><strong>Duration:</strong> {c.startDate || "N/A"} to {c.endDate || "N/A"}</p>
                <p><strong>Students:</strong> {c.students.length} enrolled</p>
                
                <div className="card-subjects-summary">
                    <strong>Semesters:</strong>
                    <div className="semester-tags">
                        {c.semesters.map(sem => (
                            <span key={sem.sem} className="tag semester-tag">Sem {sem.sem} ({sem.subjects.length} subjects)</span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const FilterControls = ({ filters, handleFilterChange, uniqueBatchStartYears, uniqueBatchEndYears, uniqueDepartments, uniqueTutors }) => {
    return (
        <div className="filter-controls professional-card">
            <h5>🔍 Filter Classes</h5>
            <div className="filter-grid">
                
                <div className="form-group filter-item">
                    <label>Batch Start Year</label>
                    <select 
                        value={filters.batchStartYear} 
                        onChange={e => handleFilterChange('batchStartYear', e.target.value)}
                    >
                        <option value="">All Start Years</option>
                        {uniqueBatchStartYears.map(year => <option key={year} value={year}>{year}</option>)}
                    </select>
                </div>

                <div className="form-group filter-item">
                    <label>Batch End Year</label>
                    <select 
                        value={filters.batchEndYear} 
                        onChange={e => handleFilterChange('batchEndYear', e.target.value)}
                    >
                        <option value="">All End Years</option>
                        {uniqueBatchEndYears.map(year => <option key={year} value={year}>{year}</option>)}
                    </select>
                </div>

                <div className="form-group filter-item">
                    <label>Department</label>
                    <select 
                        value={filters.department} 
                        onChange={e => handleFilterChange('department', e.target.value)}
                    >
                        <option value="">All Departments</option>
                        {uniqueDepartments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                    </select>
                </div>

                <div className="form-group filter-item">
                    <label>Tutor/Professor</label>
                    <select 
                        value={filters.tutor} 
                        onChange={e => handleFilterChange('tutor', e.target.value)}
                    >
                        <option value="">All Tutors</option>
                        {uniqueTutors.map(tutor => <option key={tutor} value={tutor}>{tutor}</option>)}
                    </select>
                </div>
            </div>
        </div>
    );
};

const ClassDetailsStep = ({ newClass, setNewClass }) => (
    <div className="card professional-card grid-form">
        <h4 className="card-title">Class Details</h4>
        <div className="form-group required">
            <label>Batch</label>
            <input placeholder="e.g., 2022-2025" value={newClass.batch} onChange={e => setNewClass({ ...newClass, batch: e.target.value })} />
        </div>

        <div className="form-group required">
            <label>Section</label>
            <input placeholder="e.g., A, B" value={newClass.section} onChange={e => setNewClass({ ...newClass, section: e.target.value })} />
        </div>

        <div className="form-group required">
            <label>Department</label>
            <select value={newClass.department} onChange={e => setNewClass({ ...newClass, department: e.target.value })}>
                <option value="">Select Department</option>
                {MOCK_DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
        </div>

        <div className="form-group">
            <label>Class Room</label>
            <input placeholder="e.g., R101, L205" value={newClass.classRoom} onChange={e => setNewClass({ ...newClass, classRoom: e.target.value })} />
        </div>

        <div className="form-group">
            <label>Class Type</label>
            <select value={newClass.classType} onChange={e => setNewClass({ ...newClass, classType: e.target.value })}>
                {MOCK_CLASS_TYPES.map(ct => <option key={ct} value={ct}>{ct}</option>)}
            </select>
        </div>

        <div className="form-group required">
            <label>Tutor</label>
            <select value={newClass.tutor} onChange={e => setNewClass({ ...newClass, tutor: e.target.value })}>
                <option value="">Select Tutor</option>
                {MOCK_TEACHERS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
        </div>

        <div className="form-group">
            <label>Total Hours/Week</label>
            <input type="number" min="0" placeholder="e.g., 30" value={newClass.totalHours} onChange={e => setNewClass({ ...newClass, totalHours: Number(e.target.value) })} />
        </div>

        <div className="form-group">
            <label>Credit Points</label>
            <input type="number" min="0" placeholder="e.g., 20" value={newClass.creditPoints} onChange={e => setNewClass({ ...newClass, creditPoints: Number(e.target.value) })} />
        </div>

        <div className="form-group">
            <label>Min. Attendance %</label>
            <input type="number" min="0" max="100" placeholder="e.g., 75" value={newClass.attendancePercent} onChange={e => setNewClass({ ...newClass, attendancePercent: Number(e.target.value) })} />
        </div>

        <div className="form-group">
            <label>Start Date</label>
            <input type="date" value={newClass.startDate} onChange={e => setNewClass({ ...newClass, startDate: e.target.value })} />
        </div>

        <div className="form-group">
            <label>End Date</label>
            <input type="date" value={newClass.endDate} onChange={e => setNewClass({ ...newClass, endDate: e.target.value })} />
        </div>
    </div>
);

const AddStudentsStep = ({ newClass, addStudent, handleCSVUpload, currentStudents, studentPagination }) => {
    const { studentCurrentPage, totalStudentPages, handleStudentPageChange, studentsPerPage, setStudentsPerPage } = studentPagination;

    return (
        <div className="card professional-card">
            <h4 className="card-title">Add Students ({newClass.students.length} Enrolled)</h4>
            
            <StudentForm addStudent={addStudent} />

            <div className="bulk-upload-section">
                <h5>📁 Bulk Upload (CSV):</h5>
                <input type="file" accept=".csv" onChange={handleCSVUpload} className="csv-input" />
                <p className="upload-format">Format: <code>Name, Parent Name, Contact, Email, Roll No</code> (one student per line)</p>
            </div>

            <div className="student-list-container">
                <h5 className="list-header">Student Roster:</h5>
                <div className="student-cards-list">
                    {currentStudents.length > 0 ? (
                        currentStudents.map(s => (
                            <div key={s.id} className="student-card professional-card">
                                <strong>{s.name} <span className="roll-no">({s.rollNo})</span></strong>
                                <p>Parent: {s.parent}</p>
                                <p>Contact: {s.contact || 'N/A'} | Email: {s.email || 'N/A'}</p>
                            </div>
                        ))
                    ) : (
                        <p className="empty-message">No students added yet. Please use the form or upload a CSV.</p>
                    )}
                </div>
            </div>

            {newClass.students.length > 0 && (
                <PaginationControls
                    currentPage={studentCurrentPage}
                    totalPages={totalStudentPages}
                    onPageChange={handleStudentPageChange}
                    itemsPerPage={studentsPerPage}
                    onItemsPerPageChange={setStudentsPerPage}
                />
            )}
        </div>
    );
};

const StudentForm = ({ addStudent }) => {
    const [student, setStudent] = useState({ name: "", parent: "", contact: "", email: "", rollNo: "" });

    const handleAdd = () => {
        if (!student.name || !student.parent || !student.contact || !student.rollNo) return alert("Please fill at least Name, Parent Name, Contact, and Roll No.");
        addStudent(student);
        setStudent({ name: "", parent: "", contact: "", email: "", rollNo: "" });
    };

    return (
        <div className="student-form grid-form">
            <div className="form-group required"><label>Name</label><input placeholder="Student Name" value={student.name} onChange={e => setStudent({ ...student, name: e.target.value })} /></div>
            <div className="form-group required"><label>Parent Name</label><input placeholder="Parent Name" value={student.parent} onChange={e => setStudent({ ...student, parent: e.target.value })} /></div>
            <div className="form-group required"><label>Contact</label><input placeholder="Phone Number" value={student.contact} onChange={e => setStudent({ ...student, contact: e.target.value })} /></div>
            <div className="form-group"><label>Email</label><input placeholder="Email Address" value={student.email} onChange={e => setStudent({ ...student, email: e.target.value })} /></div>
            <div className="form-group required"><label>Roll No</label><input placeholder="Unique Roll Number" value={student.rollNo} onChange={e => setStudent({ ...student, rollNo: e.target.value })} /></div>
            
            <button className="add-btn wide-btn" onClick={handleAdd}>+ Add Student Manually</button>
        </div>
    );
};

const AddSubjectsStep = ({ newClass, addSubject }) => {
    return (
        <div className="card professional-card">
            <h4 className="card-title">Semester-wise Subjects</h4>
            <SemesterSubjectForm addSubject={addSubject} />

            <h5 className="list-header subjects-header">Current Subjects:</h5>
            <div className="subjects-list">
                {newClass.semesters.length > 0 ? (
                    newClass.semesters.map(s => (
                        <div key={s.sem} className="semester-card professional-card">
                            <h5 className="semester-title">📚 Semester {s.sem} ({s.subjects.length} Subjects)</h5>
                            <table className="subject-table">
                                <thead>
                                    <tr>
                                        <th>Subject</th>
                                        <th>Code</th>
                                        <th>Type</th>
                                        <th>Hours</th>
                                        <th>Credit</th>
                                        <th>Min. Attendance</th>
                                        <th>Teacher</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {s.subjects.map(sub => (
                                        <tr key={sub.id} className={sub.type === "Core" ? "core-subject" : "elective-subject"}>
                                            <td>{sub.name}</td>
                                            <td>{sub.code}</td>
                                            <td><span className={`tag ${sub.type.toLowerCase()}-tag`}>{sub.type}</span></td>
                                            <td>{sub.hours}</td>
                                            <td>{sub.credit}</td>
                                            <td>{sub.attendance}%</td>
                                            <td>{sub.teacher}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ))
                ) : (
                    <p className="empty-message">No subjects added yet. Please fill the form above.</p>
                )}
            </div>
        </div>
    );
};

const SemesterSubjectForm = ({ addSubject }) => {
    const [semNumber, setSemNumber] = useState(1);
    const [subjectName, setSubjectName] = useState("");
    const [subjectCode, setSubjectCode] = useState("");
    const [type, setType] = useState("Core");
    const [hours, setHours] = useState("");
    const [credit, setCredit] = useState("");
    const [attendance, setAttendance] = useState("");
    const [teacher, setTeacher] = useState(MOCK_TEACHERS[0]);

    const handleAdd = () => {
        if (!subjectName || !subjectCode || !hours || !credit || !attendance || !teacher) return alert("Please fill all subject fields.");
        addSubject(semNumber, { name: subjectName, code: subjectCode, type, hours: Number(hours), credit: Number(credit), attendance: Number(attendance), teacher });
        setSubjectName(""); setSubjectCode(""); setHours(""); setCredit(""); setAttendance(""); setTeacher(MOCK_TEACHERS[0]);
    };

    return (
        <div className="subject-form grid-form">
            <div className="form-group required"><label>Semester</label><input type="number" min={1} max={8} placeholder="e.g., 1" value={semNumber} onChange={e => setSemNumber(Number(e.target.value))} /></div>
            <div className="form-group required"><label>Subject Name</label><input placeholder="e.g., Discrete Mathematics" value={subjectName} onChange={e => setSubjectName(e.target.value)} /></div>
            <div className="form-group required"><label>Subject Code</label><input placeholder="e.g., CS301" value={subjectCode} onChange={e => setSubjectCode(e.target.value)} /></div>
            <div className="form-group"><label>Type</label><select value={type} onChange={e => setType(e.target.value)}><option value="Core">Core</option><option value="Elective">Elective</option></select></div>
            <div className="form-group required"><label>Hours/Week</label><input type="number" min="1" placeholder="e.g., 4" value={hours} onChange={e => setHours(e.target.value)} /></div>
            <div className="form-group required"><label>Credit</label><input type="number" min="1" placeholder="e.g., 3" value={credit} onChange={e => setCredit(e.target.value)} /></div>
            <div className="form-group required"><label>Min. Attendance %</label><input type="number" min="0" max="100" placeholder="e.g., 75" value={attendance} onChange={e => setAttendance(e.target.value)} /></div>
            <div className="form-group required"><label>Teacher</label><select value={teacher} onChange={e => setTeacher(e.target.value)}>{MOCK_TEACHERS.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
            
            <button className="add-btn wide-btn" onClick={handleAdd}>+ Add Subject to Semester {semNumber}</button>
        </div>
    );
};

const ReviewAndSaveStep = ({ newClass, saveClass }) => (
    <div className="card professional-card">
        <h4 className="card-title">Review Class Setup</h4>

        <div className="review-section detail-grid">
            <h5 className="section-title">General Details</h5>
            <div className="detail-item"><strong>Batch/Section:</strong> {newClass.batch} - {newClass.section}</div>
            <div className="detail-item"><strong>Department/Type:</strong> {newClass.department} - {newClass.classType}</div>
            <div className="detail-item"><strong>Class Room:</strong> {newClass.classRoom}</div>
            <div className="detail-item"><strong>Tutor:</strong> {newClass.tutor}</div>
            <div className="detail-item"><strong>Total Hours/Credit:</strong> {newClass.totalHours} hrs / {newClass.creditPoints} pts</div>
            <div className="detail-item"><strong>Min. Attendance:</strong> {newClass.attendancePercent}%</div>
            <div className="detail-item"><strong>Duration:</strong> {newClass.startDate || "N/A"} to {newClass.endDate || "N/A"}</div>
            <div className="detail-item"><strong>Total Students:</strong> {newClass.students.length}</div>
        </div>

        <div className="review-section">
            <h5 className="section-title">Student Roster (First 5 for review)</h5>
            <div className="student-cards-list review-list">
                {newClass.students.slice(0, 5).map(s => (
                    <div key={s.id} className="student-card professional-card compact-card">
                        <strong>{s.name} ({s.rollNo})</strong>
                        <p>{s.parent} | {s.contact}</p>
                    </div>
                ))}
                {newClass.students.length > 5 && <p className="more-info-text">...and {newClass.students.length - 5} more students.</p>}
            </div>
        </div>

        <div className="review-section">
            <h5 className="section-title">Semester Subjects</h5>
            <div className="subjects-list">
                {newClass.semesters.map(s => (
                    <div key={s.sem} className="semester-card professional-card compact-review-card">
                        <h6 className="semester-title">Semester {s.sem} ({s.subjects.length} Subjects)</h6>
                        <ul>
                            {s.subjects.map(sub => (
                                <li key={sub.id}>
                                    <span className={`tag ${sub.type.toLowerCase()}-tag`}>{sub.code}</span> {sub.name} (Taught by: {sub.teacher})
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </div>
    </div>
);


export default ClassSetup;