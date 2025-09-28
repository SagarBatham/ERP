const API_BASE_URL = 'http://localhost:5000/api';

// Global variables
let currentUser = null;
let authToken = null;
let availableCourses = [];

// Mock attendance data
const mockAttendance = [
    {
        course: {
            code: 'CS201',
            name: 'Data Structures and Algorithms'
        },
        totalClasses: 45,
        attendedClasses: 42,
        percentage: 93.33,
        status: 'Good',
        lastUpdated: '2024-09-18'
    },
    {
        course: {
            code: 'CS202',
            name: 'Operating Systems'
        },
        totalClasses: 40,
        attendedClasses: 35,
        percentage: 87.50,
        status: 'Good',
        lastUpdated: '2024-09-18'
    },
    {
        course: {
            code: 'CS301',
            name: 'Database Management Systems'
        },
        totalClasses: 30,
        attendedClasses: 22,
        percentage: 73.33,
        status: 'Warning',
        lastUpdated: '2024-09-18'
    },
    {
        course: {
            code: 'CS302',
            name: 'Software Engineering'
        },
        totalClasses: 35,
        attendedClasses: 28,
        percentage: 80.00,
        status: 'Good',
        lastUpdated: '2024-09-17'
    }
];

// Mock detailed attendance records
const mockDetailedAttendance = {
    'CS201': [
        { date: '2024-09-16', status: 'present', topic: 'Binary Search Trees' },
        { date: '2024-09-14', status: 'present', topic: 'Linked Lists Implementation' },
        { date: '2024-09-12', status: 'absent', topic: 'Stack and Queue Operations' },
        { date: '2024-09-10', status: 'present', topic: 'Array Algorithms' },
        { date: '2024-09-08', status: 'present', topic: 'Complexity Analysis' }
    ],
    'CS202': [
        { date: '2024-09-15', status: 'present', topic: 'Process Synchronization' },
        { date: '2024-09-13', status: 'present', topic: 'Memory Management' },
        { date: '2024-09-11', status: 'present', topic: 'CPU Scheduling' },
        { date: '2024-09-09', status: 'absent', topic: 'Deadlock Prevention' },
        { date: '2024-09-07', status: 'present', topic: 'System Calls' }
    ]
};
let registeredCourses = [];
let studentGrades = [];

// Mock data for demonstration
const mockCourses = [
    {
        _id: 'course1',
        code: 'CSE301',
        name: 'Database Management Systems',
        credits: 4,
        instructor: 'Dr. A. Sharma',
        capacity: 60,
        enrolledStudents: Array(38).fill(null),
        department: 'Computer Science & Engineering (B.Tech)',
        semester: 6,
        description: 'Core DBMS concepts, ER modeling, SQL, transactions, and indexing as per AICTE B.Tech curriculum.'
    },
    {
        _id: 'course2',
        code: 'CSE302',
        name: 'Software Engineering',
        credits: 3,
        instructor: 'Prof. R. Iyer',
        capacity: 60,
        enrolledStudents: Array(41).fill(null),
        department: 'Computer Science & Engineering (B.Tech)',
        semester: 6,
        description: 'SDLC models, requirements, design patterns, testing and project management aligned to Indian university syllabi.'
    },
    {
        _id: 'course3',
        code: 'CSE303',
        name: 'Computer Networks',
        credits: 4,
        instructor: 'Dr. K. Nair',
        capacity: 60,
        enrolledStudents: Array(55).fill(null),
        department: 'Computer Science & Engineering (B.Tech)',
        semester: 6,
        description: 'OSI/TCP-IP layers, routing, switching and network security with practical exposure.'
    },
    {
        _id: 'course4',
        code: 'CSE304',
        name: 'Machine Learning',
        credits: 4,
        instructor: 'Dr. P. Gupta',
        capacity: 50,
        enrolledStudents: Array(24).fill(null),
        department: 'Computer Science & Engineering (B.Tech)',
        semester: 6,
        description: 'Supervised/unsupervised learning, model evaluation and applications relevant to Indian industry.'
    },
    {
        _id: 'course5',
        code: 'ECE305',
        name: 'Signals and Systems',
        credits: 4,
        instructor: 'Prof. S. Reddy',
        capacity: 60,
        enrolledStudents: Array(31).fill(null),
        department: 'Electronics & Communication Engineering (B.Tech)',
        semester: 4,
        description: 'Continuous/discrete signals, LTI systems and transforms; typical ECE core subject.'
    },
    {
        _id: 'course6',
        code: 'ME306',
        name: 'Thermodynamics',
        credits: 4,
        instructor: 'Dr. V. Rao',
        capacity: 60,
        enrolledStudents: Array(28).fill(null),
        department: 'Mechanical Engineering (B.Tech)',
        semester: 3,
        description: 'First and second laws, pure substances, cycles; foundation course for Mechanical B.Tech.'
    }
];

const mockRegisteredCourses = [
    {
        _id: 'reg1',
        code: 'CSE201',
        name: 'Data Structures and Algorithms',
        credits: 4,
        instructor: 'Dr. A. Sharma',
        registrationDate: '2025-01-15',
        status: 'active'
    },
    {
        _id: 'reg2',
        code: 'CSE202',
        name: 'Operating Systems',
        credits: 3,
        instructor: 'Prof. R. Iyer',
        registrationDate: '2025-01-16',
        status: 'active'
    }
];

const mockGrades = [
    {
        course: {
            code: 'CSE101',
            name: 'Programming in C'
        },
        grade: 'A',
        points: 10,
        credits: 4,
        semester: 'Odd 2023'
    },
    {
        course: {
            code: 'MTH102',
            name: 'Engineering Mathematics II'
        },
        grade: 'B+',
        points: 9,
        credits: 3,
        semester: 'Fall 2023'
    },
    {
        course: {
            code: 'CSE201',
            name: 'Data Structures and Algorithms'
        },
        grade: 'A-',
        points: 9.5,
        credits: 4,
        semester: 'Spring 2024'
    },
    {
        course: {
            code: 'CSE202',
            name: 'Operating Systems'
        },
        grade: 'B',
        points: 8,
        credits: 3,
        semester: 'Spring 2024'
    },
    {
        course: {
            code: 'HSS201',
            name: 'Environmental Studies'
        },
        grade: 'A',
        points: 10,
        credits: 3,
        semester: 'Spring 2024'
    }
];

// Initialize dashboard on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
});

// Initialize dashboard functionality
async function initializeDashboard() {
    // Check authentication
    if (!checkAuthentication()) {
        return;
    }
    
    // Show loading overlay
    showLoading(true);

    // Set session badge (AY and term)
    try {
        const now = new Date();
        const y = now.getFullYear();
        const isOdd = now.getMonth() >= 6; // Jul-Dec
        const ay = isOdd ? `${y}-${y+1}` : `${y-1}-${y}`;
        const term = isOdd ? 'Odd' : 'Even';
        const badge = document.getElementById('sessionBadge');
        if (badge) badge.textContent = `AY ${ay} • ${term} Semester`;
    } catch (e) {}
    
    try {
        // Initialize data
        availableCourses = [...mockCourses];
        registeredCourses = [...mockRegisteredCourses];
        studentGrades = [...mockGrades];
        
        // Load all sections
        await Promise.all([
            loadProfile(),
            loadAvailableCourses(),
            loadMyCourses(),
            loadGrades(),
            loadAttendance()
        ]);
        
        // Initialize event listeners
        initializeEventListeners();
        
        showNotification('Dashboard loaded successfully', 'success');
        
    } catch (error) {
        console.error('Dashboard initialization error:', error);
        showNotification('Error loading dashboard data', 'error');
    } finally {
        // Hide loading overlay
        showLoading(false);
    }
}

// Check authentication and get user data
function checkAuthentication() {
    authToken = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    const userData = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    
    if (!authToken || !userData) {
        showNotification('Please login to access the dashboard', 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
        return false;
    }
    
    try {
        currentUser = JSON.parse(userData);
        return true;
    } catch (error) {
        console.error('Error parsing user data:', error);
        handleAuthError();
        return false;
    }
}

// Initialize event listeners
function initializeEventListeners() {
    // Handle window resize for responsive design
    window.addEventListener('resize', handleWindowResize);
    
    // Handle keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // Refresh data every 5 minutes
    setInterval(() => {
        refreshCurrentSection();
    }, 300000); // 5 minutes
    
    // Handle visibility change (when user returns to tab)
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            refreshCurrentSection();
        }
    });
}

// Handle window resize
function handleWindowResize() {
    // Adjust layout for mobile devices
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');
    
    if (window.innerWidth <= 768) {
        // Mobile layout adjustments if needed
        document.body.classList.add('mobile-view');
    } else {
        document.body.classList.remove('mobile-view');
    }
}

// Handle keyboard shortcuts
function handleKeyboardShortcuts(e) {
    // Ctrl/Cmd + L for logout
    if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
        e.preventDefault();
        logout();
    }
    
    // Numbers 1-5 for section navigation
    if (e.key >= '1' && e.key <= '5' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const sections = ['profile', 'courses', 'my-courses', 'grades', 'attendance'];
        const sectionIndex = parseInt(e.key) - 1;
        if (sections[sectionIndex]) {
            showSection(sections[sectionIndex]);
        }
    }
    
    // R for refresh current section
    if (e.key === 'r' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        refreshCurrentSection();
    }
}

// Get current active section
function getCurrentSection() {
    const activeSection = document.querySelector('.section.active');
    return activeSection ? activeSection.id : 'profile';
}

// Refresh current section data
async function refreshCurrentSection() {
    const currentSection = getCurrentSection();
    await refreshSectionData(currentSection);
}

// Section switching functionality
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Update active menu item
    document.querySelectorAll('.sidebar a').forEach(link => {
        link.classList.remove('active');
    });
    
    // Find and activate the clicked menu item
    const activeLink = document.querySelector(`.sidebar a[onclick*="${sectionId}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
    
    // Refresh data for the active section if needed
    refreshSectionData(sectionId);
}

// Refresh data for specific section
async function refreshSectionData(sectionId) {
    try {
        switch (sectionId) {
            case 'profile':
                await loadProfile();
                break;
            case 'courses':
                await loadAvailableCourses();
                break;
            case 'my-courses':
                await loadMyCourses();
                break;
            case 'grades':
                await loadGrades();
                break;
            case 'attendance':
                await loadAttendance();
                break;
        }
    } catch (error) {
        console.error(`Error refreshing ${sectionId} data:`, error);
        showNotification(`Error refreshing ${sectionId} data`, 'error');
    }
}

// Load student profile
async function loadProfile() {
    try {
        if (!currentUser) {
            throw new Error('No user data available');
        }
        
        const response = await fetch(`${API_BASE_URL}/students/profile`, {
            headers: { 
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch profile');
        }
        
        const profileResponse = await response.json();
        const profile = profileResponse.data;
        
        const profileContainer = document.getElementById('profileDetails');
        if (profileContainer) {
            const joinDate = new Date(profile.enrollmentDate || 2021, 8, 1); // Fallback to September 1, 2021
            const currentDate = new Date();
            const studyDuration = Math.floor((currentDate - joinDate) / (1000 * 60 * 60 * 24 * 30));

            const avatarUrl = (profile.user && profile.user.avatar) ? profile.user.avatar : 'https://via.placeholder.com/100x100?text=Photo';

            const term = (currentDate.getMonth() >= 6) ? 'Odd' : 'Even';
            const ay = (() => { const y=currentDate.getFullYear(); const m=currentDate.getMonth(); return m>=6 ? `${y}-${y+1}` : `${y-1}-${y}`; })();

            const topSection = `
                <div class="avatar-inline">
                    <img id="dashboardAvatar" src="${avatarUrl}" alt="Avatar" />
                    <div class="avatar-actions">
                        <label class="btn btn-sm btn-primary" for="quickAvatarInput"><i class=\"fas fa-upload\"></i> Upload Photo</label>
                        <input id="quickAvatarInput" type="file" accept="image/*" hidden />
                        <a class="btn btn-sm btn-secondary" href="student-profile.html"><i class=\"fas fa-user-edit\"></i> Edit Profile</a>
                    </div>
                </div>
            `;
            
            const details = `
                <p><strong>Full Name</strong>${profile.user.name}</p>
                <p><strong>Email Address</strong>${profile.user.email}</p>
                <p><strong>Roll Number</strong>${profile.studentId}</p>
                <p><strong>Program</strong>B.Tech</p>
                <p><strong>Department</strong>${profile.department.replace('Computer Science', 'Computer Science & Engineering')}</p>
                <p><strong>Current Semester</strong>${profile.semester} (${term})</p>
                <p><strong>Academic Year</strong>${ay}</p>
                <p><strong>Study Duration</strong>${studyDuration} months</p>
                <p><strong>Status</strong>Active Student</p>
            `;

            profileContainer.innerHTML = topSection + details;

            // Update currentUser with profile data for consistency
            currentUser = { ...currentUser, ...profile.user, ...profile };

            // Bind quick avatar upload
            const quickInput = document.getElementById('quickAvatarInput');
            if (quickInput) {
                quickInput.addEventListener('change', async (e) => {
                    const file = e.target.files && e.target.files[0];
                    if (!file) return;
                    if (file.size > 1024 * 1024) {
                        showNotification('Image too large. Max 1MB.', 'error');
                        e.target.value = '';
                        return;
                    }
                    try {
                        showLoading(true);
                        const form = new FormData();
                        form.append('avatar', file);
                        const resp = await fetch(`${API_BASE_URL}/students/profile/avatar`, {
                            method: 'POST',
                            headers: { 'Authorization': `Bearer ${authToken}` },
                            body: form
                        });
                        if (!resp.ok) throw new Error('Upload failed');
                        const data = await resp.json();
                        const imgEl = document.getElementById('dashboardAvatar');
                        if (imgEl) imgEl.src = data.avatar;
                        // persist to storage
                        const ls = localStorage.getItem('currentUser');
                        const ss = sessionStorage.getItem('currentUser');
                        const storeKey = ls ? 'local' : ss ? 'session' : null;
                        if (storeKey) {
                            const parsed = JSON.parse((storeKey==='local'?ls:ss));
                            parsed.avatar = data.avatar;
                            if (storeKey==='local') localStorage.setItem('currentUser', JSON.stringify(parsed));
                            else sessionStorage.setItem('currentUser', JSON.stringify(parsed));
                        }
                        showNotification('Profile photo updated', 'success');
                    } catch (err) {
                        console.error(err);
                        showNotification('Failed to upload photo', 'error');
                    } finally {
                        showLoading(false);
                        e.target.value = '';
                    }
                });
            }
        }
        
    } catch (error) {
        console.error('Error loading profile:', error);
        document.getElementById('profileDetails').innerHTML = 
            '<div class="error-message"><i class="fas fa-exclamation-triangle"></i> Error loading profile data. Please refresh the page.</div>';
    }
}

// Load available courses
async function loadAvailableCourses() {
    try {
        // In a real application, this would be an API call
        /*
        const response = await fetch(`${API_BASE_URL}/courses/available`, {
            headers: { 
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch courses');
        }
        
        const courses = await response.json();
        availableCourses = courses;
        */
        
        const coursesContainer = document.getElementById('availableCourses');
        if (!coursesContainer) return;
        
        if (availableCourses.length === 0) {
            coursesContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-book"></i>
                    <h3>No Courses Available</h3>
                    <p>There are no courses available for your department and semester at this time.</p>
                    <button class="btn btn-primary" onclick="refreshSectionData('courses')">
                        <i class="fas fa-refresh"></i> Refresh
                    </button>
                </div>
            `;
            return;
        }
        
        // Add search and filter functionality
        const searchAndFilterHTML = `
            <div class="course-controls">
                <div class="search-box">
                    <i class="fas fa-search"></i>
                    <input type="text" id="courseSearch" placeholder="Search courses..." onkeyup="filterCourses()">
                </div>
                <div class="filter-controls">
                    <select id="creditFilter" onchange="filterCourses()">
                        <option value="">All Credits</option>
                        <option value="3">3 Credits</option>
                        <option value="4">4 Credits</option>
                    </select>
                    <select id="instructorFilter" onchange="filterCourses()">
                        <option value="">All Instructors</option>
                        ${[...new Set(availableCourses.map(c => c.instructor))].map(instructor => 
                            `<option value="${instructor}">${instructor}</option>`
                        ).join('')}
                    </select>
                </div>
            </div>
        `;
        
        coursesContainer.innerHTML = searchAndFilterHTML + '<div id="coursesList" class="course-list"></div>';
        
        renderCoursesList(availableCourses);
        
    } catch (error) {
        console.error('Error loading available courses:', error);
        document.getElementById('availableCourses').innerHTML = 
            '<div class="error-message"><i class="fas fa-exclamation-triangle"></i> Error loading courses. Please refresh the page.</div>';
    }
}

// Load attendance records
async function loadAttendance() {
    try {
        // In a real application, this would be an API call
        /*
        const response = await fetch(`${API_BASE_URL}/students/attendance`, {
            headers: { 
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch attendance');
        }
        
        const attendance = await response.json();
        */
        
        const overviewContainer = document.getElementById('attendanceOverview');
        const detailsContainer = document.getElementById('attendanceDetails');
        
        if (!overviewContainer || !detailsContainer) return;
        
        if (mockAttendance.length === 0) {
            overviewContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-check"></i>
                    <h3>No Attendance Records</h3>
                    <p>Your attendance records will appear here once classes begin.</p>
                </div>
            `;
            detailsContainer.innerHTML = '';
            return;
        }
        
        // Calculate overall attendance
        const totalClasses = mockAttendance.reduce((sum, record) => sum + record.totalClasses, 0);
        const totalAttended = mockAttendance.reduce((sum, record) => sum + record.attendedClasses, 0);
        const overallPercentage = totalClasses > 0 ? ((totalAttended / totalClasses) * 100).toFixed(2) : 0;
        
        // Get attendance status
        const getAttendanceStatus = (percentage) => {
            if (percentage >= 90) return { status: 'Excellent', color: '#27ae60', icon: 'fa-star' };
            if (percentage >= 80) return { status: 'Good', color: '#2980b9', icon: 'fa-thumbs-up' };
            if (percentage >= 75) return { status: 'Warning', color: '#f39c12', icon: 'fa-exclamation-triangle' };
            return { status: 'Critical', color: '#e74c3c', icon: 'fa-exclamation-circle' };
        };
        
        const overallStatus = getAttendanceStatus(overallPercentage);
        
        // Render attendance overview
        overviewContainer.innerHTML = `
            <div class="attendance-summary">
                <div class="summary-card overall-attendance" style="border-left: 4px solid ${overallStatus.color}">
                    <div class="summary-header">
                        <h4><i class="fas ${overallStatus.icon}"></i> Overall Attendance</h4>
                        <span class="attendance-status" style="color: ${overallStatus.color}">${overallStatus.status}</span>
                    </div>
                    <div class="summary-stats">
                        <div class="stat-item">
                            <span class="stat-number">${overallPercentage}%</span>
                            <span class="stat-label">Attendance Rate</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-number">${totalAttended}</span>
                            <span class="stat-label">Classes Attended</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-number">${totalClasses}</span>
                            <span class="stat-label">Total Classes</span>
                        </div>
                    </div>
                    <div class="attendance-progress-bar">
                        <div class="progress-fill" style="width: ${overallPercentage}%; background: ${overallStatus.color}"></div>
                    </div>
                </div>
            </div>
        `;
        
        // Render course-wise attendance
        detailsContainer.innerHTML = `
            <div class="attendance-courses">
                <h3><i class="fas fa-list"></i> Course-wise Attendance</h3>
                <div class="attendance-table-container">
                    <table class="attendance-table">
                        <thead>
                            <tr>
                                <th><i class="fas fa-book"></i> Course</th>
                                <th><i class="fas fa-calendar"></i> Total Classes</th>
                                <th><i class="fas fa-check"></i> Attended</th>
                                <th><i class="fas fa-times"></i> Missed</th>
                                <th><i class="fas fa-percentage"></i> Percentage</th>
                                <th><i class="fas fa-flag"></i> Status</th>
                                <th><i class="fas fa-clock"></i> Last Updated</th>
                                <th><i class="fas fa-eye"></i> Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${mockAttendance.map(record => {
                                const courseStatus = getAttendanceStatus(record.percentage);
                                const missedClasses = record.totalClasses - record.attendedClasses;
                                return `
                                    <tr>
                                        <td>
                                            <div class="course-info">
                                                <strong>${record.course.code}</strong>
                                                <br><small>${record.course.name}</small>
                                            </div>
                                        </td>
                                        <td><span class="number-badge">${record.totalClasses}</span></td>
                                        <td><span class="number-badge present">${record.attendedClasses}</span></td>
                                        <td><span class="number-badge absent">${missedClasses}</span></td>
                                        <td>
                                            <div class="percentage-cell">
                                                <span class="percentage-number" style="color: ${courseStatus.color}">
                                                    ${record.percentage.toFixed(1)}%
                                                </span>
                                                <div class="mini-progress-bar">
                                                    <div class="mini-progress-fill" style="width: ${record.percentage}%; background: ${courseStatus.color}"></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span class="status-badge ${courseStatus.status.toLowerCase()}" style="background: ${courseStatus.color}">
                                                <i class="fas ${courseStatus.icon}"></i> ${courseStatus.status}
                                            </span>
                                        </td>
                                        <td><small>${formatDate(record.lastUpdated)}</small></td>
                                        <td>
                                            <button class="btn-details" onclick="showAttendanceDetails('${record.course.code}')">
                                                <i class="fas fa-eye"></i> View
                                            </button>
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
            
            <div id="attendanceModal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3 id="modalCourseTitle">Detailed Attendance</h3>
                        <button class="modal-close" onclick="closeAttendanceModal()">&times;</button>
                    </div>
                    <div class="modal-body" id="modalAttendanceDetails">
                        <!-- Detailed attendance records will be loaded here -->
                    </div>
                </div>
            </div>
        `;
        
    } catch (error) {
        console.error('Error loading attendance:', error);
        document.getElementById('attendanceOverview').innerHTML = 
            '<div class="error-message"><i class="fas fa-exclamation-triangle"></i> Error loading attendance data. Please refresh the page.</div>';
    }
}

// Show detailed attendance for a specific course
function showAttendanceDetails(courseCode) {
    const modal = document.getElementById('attendanceModal');
    const modalTitle = document.getElementById('modalCourseTitle');
    const modalBody = document.getElementById('modalAttendanceDetails');
    
    const courseAttendance = mockDetailedAttendance[courseCode] || [];
    const courseInfo = mockAttendance.find(record => record.course.code === courseCode);
    
    if (!courseInfo) return;
    
    modalTitle.textContent = `${courseCode} - Detailed Attendance`;
    
    if (courseAttendance.length === 0) {
        modalBody.innerHTML = '<p>No detailed attendance records available for this course.</p>';
    } else {
        modalBody.innerHTML = `
            <div class="detailed-attendance">
                <table class="detail-attendance-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Status</th>
                            <th>Topic Covered</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${courseAttendance.map(record => `
                            <tr class="${record.status}">
                                <td>${formatDate(record.date)}</td>
                                <td>
                                    <span class="status-indicator ${record.status}">
                                        <i class="fas ${record.status === 'present' ? 'fa-check' : 'fa-times'}"></i>
                                        ${record.status === 'present' ? 'Present' : 'Absent'}
                                    </span>
                                </td>
                                <td>${record.topic}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// Close attendance modal
function closeAttendanceModal() {
    const modal = document.getElementById('attendanceModal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Render courses list (duplicate function removed - keeping the correct one below)
        
// Render courses list
function renderCoursesList(courses) {
    const coursesListContainer = document.getElementById('coursesList');
    if (!coursesListContainer) return;
    
    coursesListContainer.innerHTML = courses.map(course => {
        const isRegistered = registeredCourses.some(rc => rc.code === course.code);
        const isFull = course.enrolledStudents.length >= course.capacity;
        const enrollmentPercentage = Math.round((course.enrolledStudents.length / course.capacity) * 100);
        
        return `
            <div class="course-card" data-course-id="${course._id}">
                <div class="course-header">
                    <h3>${course.code} - ${course.name}</h3>
                    <span class="course-credits">${course.credits} Credits</span>
                </div>
                <p class="course-description">${course.description}</p>
                <div class="course-details">
                    <p><strong>Instructor:</strong> ${course.instructor}</p>
                    <p><strong>Enrollment:</strong> ${course.enrolledStudents.length}/${course.capacity} (${enrollmentPercentage}%)</p>
                    <div class="enrollment-bar">
                        <div class="enrollment-progress" style="width: ${enrollmentPercentage}%; background-color: ${enrollmentPercentage > 80 ? '#e74c3c' : enrollmentPercentage > 60 ? '#f39c12' : '#27ae60'}"></div>
                    </div>
                </div>
                <button class="register-btn" onclick="registerCourse('${course._id}')" 
                    ${isFull || isRegistered ? 'disabled' : ''}>
                    ${isRegistered ? 'Already Registered' : (isFull ? 'Course Full' : 'Register Now')}
                </button>
            </div>
        `;
    }).join('');
}

// Filter courses based on search and filters
function filterCourses() {
    const searchTerm = document.getElementById('courseSearch')?.value.toLowerCase() || '';
    const creditFilter = document.getElementById('creditFilter')?.value || '';
    const instructorFilter = document.getElementById('instructorFilter')?.value || '';
    
    let filteredCourses = availableCourses.filter(course => {
        const matchesSearch = course.name.toLowerCase().includes(searchTerm) || 
                            course.code.toLowerCase().includes(searchTerm) ||
                            course.instructor.toLowerCase().includes(searchTerm);
        
        const matchesCredits = !creditFilter || course.credits.toString() === creditFilter;
        const matchesInstructor = !instructorFilter || course.instructor === instructorFilter;
        
        return matchesSearch && matchesCredits && matchesInstructor;
    });
    
    renderCoursesList(filteredCourses);
}

// Register for a course
async function registerCourse(courseId) {
    try {
        const course = availableCourses.find(c => c._id === courseId);
        if (!course) {
            throw new Error('Course not found');
        }
        
        // Check if already registered
        if (registeredCourses.some(rc => rc.code === course.code)) {
            showNotification('You are already registered for this course', 'error');
            return;
        }
        
        // Check if course is full
        if (course.enrolledStudents.length >= course.capacity) {
            showNotification('This course is full', 'error');
            return;
        }
        
        // Show loading on the button
        const button = document.querySelector(`[onclick="registerCourse('${courseId}')"]`);
        const originalText = button.innerHTML;
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Registering...';
        button.disabled = true;
        
        // In a real application, this would be an API call
        /*
        const response = await fetch(`${API_BASE_URL}/students/register-course/${courseId}`, {
            method: 'POST',
            headers: { 
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Registration failed');
        }
        */
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock registration logic
        course.enrolledStudents.push(currentUser.id);
        registeredCourses.push({
            _id: `reg_${Date.now()}`,
            code: course.code,
            name: course.name,
            credits: course.credits,
            instructor: course.instructor,
            registrationDate: new Date().toISOString().split('T')[0],
            status: 'active'
        });
        
        showNotification(`Successfully registered for ${course.code} - ${course.name}`, 'success');
        
        // Refresh the displays
        await loadAvailableCourses();
        await loadMyCourses();
        
    } catch (error) {
        console.error('Error registering for course:', error);
        showNotification('Failed to register for course. Please try again.', 'error');
    }
}

// Load registered courses
async function loadMyCourses() {
    try {
        const coursesContainer = document.getElementById('myCourses');
        if (!coursesContainer) return;
        
        if (registeredCourses.length === 0) {
            coursesContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-bookmark"></i>
                    <h3>No Registered Courses</h3>
                    <p>You haven't registered for any courses yet. Visit the Available Courses section to register.</p>
                    <button class="btn btn-primary" onclick="showSection('courses')">
                        <i class="fas fa-book"></i> Browse Courses
                    </button>
                </div>
            `;
            return;
        }
        
        // Calculate total credits
        const totalCredits = registeredCourses.reduce((sum, course) => sum + course.credits, 0);
        
        coursesContainer.innerHTML = `
            <div class="courses-summary">
                <div class="summary-card">
                    <h4>Total Registered Courses</h4>
                    <span class="summary-number">${registeredCourses.length}</span>
                </div>
                <div class="summary-card">
                    <h4>Total Credits</h4>
                    <span class="summary-number">${totalCredits}</span>
                </div>
                <div class="summary-card">
                    <h4>Academic Status</h4>
                    <span class="summary-number" style="font-size: 18px;">Active</span>
                </div>
            </div>
            <div class="course-list">
                ${registeredCourses.map(course => `
                    <div class="course-card registered">
                        <div class="course-header">
                            <h3>${course.code} - ${course.name}</h3>
                            <span class="course-credits">${course.credits} Credits</span>
                        </div>
                        <div class="course-details">
                            <p><strong>Instructor:</strong> ${course.instructor}</p>
                            <p><strong>Registration Date:</strong> ${formatDate(course.registrationDate)}</p>
                            <p><strong>Status:</strong> <span class="status-active">${course.status}</span></p>
                        </div>
                        <div class="course-status">
                            <i class="fas fa-check-circle"></i>
                            <span>Registered</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        
    } catch (error) {
        console.error('Error loading registered courses:', error);
        document.getElementById('myCourses').innerHTML = 
            '<div class="error-message"><i class="fas fa-exclamation-triangle"></i> Error loading your courses. Please refresh the page.</div>';
    }
}

// Load grades
async function loadGrades() {
    try {
        const gradesContainer = document.getElementById('gradesList');
        if (!gradesContainer) return;
        
        if (studentGrades.length === 0) {
            gradesContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-chart-line"></i>
                    <h3>No Grades Available</h3>
                    <p>Your grades will appear here once they are published by your instructors.</p>
                </div>
            `;
            return;
        }
        
        // Calculate GPA
        const totalPoints = studentGrades.reduce((sum, grade) => sum + (grade.points * grade.credits), 0);
        const totalCredits = studentGrades.reduce((sum, grade) => sum + grade.credits, 0);
        const gpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : 0;
        
        // Calculate semester-wise GPA
        const semesterGrades = studentGrades.reduce((acc, grade) => {
            const semester = grade.semester || 'Unknown';
            if (!acc[semester]) {
                acc[semester] = { grades: [], totalPoints: 0, totalCredits: 0 };
            }
            acc[semester].grades.push(grade);
            acc[semester].totalPoints += grade.points * grade.credits;
            acc[semester].totalCredits += grade.credits;
            return acc;
        }, {});
        
        const scaleTooltip = `
            <span class=\"tooltip\">
              <i class=\"fas fa-info-circle\"></i>
              <span class=\"tooltip-content\">Indian 10-point scale: O/10 (Outstanding), A+/9, A/8, B+/7, B/6, C/5, P/4 (Pass), F/0 (Fail). CGPA is credit-weighted across semesters; SGPA is for a single semester.</span>
            </span>`;

        gradesContainer.innerHTML = `
            <div class="grades-summary">
                <div class="summary-card">
                    <h4>Current CGPA ${scaleTooltip}</h4>
                    <span class="summary-number gpa">${gpa}</span>
                </div>
                <div class="summary-card">
                    <h4>Total Credits</h4>
                    <span class="summary-number">${totalCredits}</span>
                </div>
                <div class="summary-card">
                    <h4>Completed Courses</h4>
                    <span class="summary-number">${studentGrades.length}</span>
                </div>
            </div>
            
            <div class="semester-grades">
                ${Object.entries(semesterGrades).map(([semester, data]) => {
                    const semesterGPA = data.totalCredits > 0 ? (data.totalPoints / data.totalCredits).toFixed(2) : 0;
                    return `
                        <div class="semester-section">
                            <h3><i class="fas fa-calendar-alt"></i> ${semester} - SGPA: <span class="badge badge-primary">${semesterGPA}</span></h3>
                            <table class="grades-table">
                                <thead>
                                    <tr>
                                        <th><i class="fas fa-book"></i> Course</th>
                                        <th><i class="fas fa-star"></i> Grade</th>
                                        <th><i class="fas fa-calculator"></i> Credits</th>
                                        <th><i class="fas fa-chart-bar"></i> Points</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${data.grades.map(grade => `
                                        <tr>
                                            <td>
                                                <div class="course-info">
                                                    <strong>${grade.course.code}</strong>
                                                    <br>
                                                    <small>${grade.course.name}</small>
                                                </div>
                                            </td>
                                            <td>
                                                <span class="grade-badge grade-${grade.grade.replace('+', 'plus').replace('-', 'minus').toLowerCase()}">
                                                    ${grade.grade}
                                                </span>
                                            </td>
                                            <td>${grade.credits}</td>
                                            <td>${grade.points}</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
        
    } catch (error) {
        console.error('Error loading grades:', error);
        document.getElementById('gradesList').innerHTML = 
            '<div class="error-message"><i class="fas fa-exclamation-triangle"></i> Error loading grades. Please refresh the page.</div>';
    }
}

// Close modal when clicking outside
window.addEventListener('click', function(event) {
    const modal = document.getElementById('attendanceModal');
    if (event.target === modal) {
        closeAttendanceModal();
    }
});

// Utility function to format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Show/hide loading overlay
function showLoading(show) {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        if (show) {
            overlay.classList.add('show');
        } else {
            overlay.classList.remove('show');
        }
    }
}

// Show notification (reuse from auth.js)
function showNotification(message, type = 'success') {
    // Remove existing notifications
    document.querySelectorAll('.notification').forEach(n => n.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
    notification.innerHTML = `
        <i class="fas ${icon}"></i>
        ${message}
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            notification.style.transition = 'all 0.5s ease';
            
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 500);
        }
    }, 5000);
}

// Handle authentication errors
function handleAuthError() {
    showNotification('Session expired. Please login again.', 'error');
    setTimeout(() => {
        logout();
    }, 2000);
}

// Logout function
function logout() {
    // Clear stored data
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('currentUser');
    
    showNotification('Logging out...', 'success');
    
    // Redirect to login page
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

// Export functions for testing and global access
if (typeof window !== 'undefined') {
    window.dashboardFunctions = {
        showSection,
        registerCourse,
        logout,
        refreshSectionData,
        showAttendanceDetails,
        closeAttendanceModal,
        filterCourses
    };
}