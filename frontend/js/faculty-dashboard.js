const API_BASE_URL = 'http://localhost:5000/api';

// Global variables
let currentUser = null;
let authToken = null;
let performanceChart = null;
let attendanceChart = null;

// Mock data for demonstration
const mockFacultyCourses = [
    {
        id: 'CS301',
        name: 'Database Management Systems',
        code: 'CS301',
        credits: 4,
        students: 45,
        schedule: 'Mon, Wed, Fri 09:00-10:00',
        room: 'CS-201'
    },
    {
        id: 'CS302',
        name: 'Software Engineering',
        code: 'CS302',
        credits: 3,
        students: 30,
        schedule: 'Tue, Thu 11:00-12:30',
        room: 'CS-Lab-1'
    },
    {
        id: 'CS201',
        name: 'Data Structures',
        code: 'CS201',
        credits: 4,
        students: 50,
        schedule: 'Mon, Wed, Fri 14:00-15:00',
        room: 'CS-101'
    }
];

// Initialize dashboard on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeFacultyDashboard();
});

// Initialize faculty dashboard functionality
async function initializeFacultyDashboard() {
    // Check authentication
    if (!checkAuthentication()) {
        return;
    }

    // Show loading overlay
    showLoading(true);

    try {
        // Load all sections
        await Promise.all([
            loadOverview(),
            loadMyCourses(),
            loadStudents(),
            loadGradeManagement(),
            loadAttendanceManagement(),
            loadSchedule(),
            loadResources()
        ]);

        // Initialize event listeners
        initializeEventListeners();

        // Initialize attendance marking UI and events
        initializeAttendanceMarking();

        showNotification('Faculty dashboard loaded successfully', 'success');

    } catch (error) {
        console.error('Faculty dashboard initialization error:', error);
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
        showNotification('Please login to access the faculty dashboard', 'error');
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
}

// Initialize attendance marking UI and events
function initializeAttendanceMarking() {
    const courseSelect = document.getElementById('attendanceCourseSelect');
    const dateInput = document.getElementById('attendanceDate');
    const loadBtn = document.getElementById('loadAttendanceBtn');
    const submitBtn = document.getElementById('submitAttendanceBtn');
    const attendanceTableContainer = document.getElementById('attendanceTableContainer');
    const attendanceTableBody = document.querySelector('#attendanceTable tbody');

    // Set max date to today
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('max', today);
    dateInput.value = today;

    // Load courses into dropdown
    loadFacultyCourses().then(courses => {
        courseSelect.innerHTML = '<option value="">Select a course</option>';
        courses.forEach(course => {
            const option = document.createElement('option');
            option.value = course._id || course.id;
            option.textContent = `${course.code} - ${course.name}`;
            courseSelect.appendChild(option);
        });
    });

    // Remove the load button functionality - hide it
    loadBtn.style.display = 'none';

    // Show attendance marking table directly when course and date are selected
    const showAttendanceTable = () => {
        const courseId = courseSelect.value;
        const date = dateInput.value;
        if (!courseId || !date) {
            showNotification('Please select course and date', 'error');
            return;
        }
        showLoading(true);
        try {
            // Use the 10 test students for attendance marking
            const testStudents = [
                { id: 'CS2021002', name: 'Amit Sharma' },
                { id: 'CS2021003', name: 'Priya Patel' },
                { id: 'CS2021004', name: 'Rohit Singh' },
                { id: 'CS2021005', name: 'Sneha Gupta' },
                { id: 'CS2021006', name: 'Vikram Rao' },
                { id: 'CS2021007', name: 'Kavita Jain' },
                { id: 'CS2021008', name: 'Arjun Kumar' },
                { id: 'CS2021009', name: 'Meera Reddy' },
                { id: 'CS2021010', name: 'Sandeep Verma' },
                { id: 'CS2021011', name: 'Anjali Tiwari' }
            ];
            renderAttendanceTable(testStudents, []);
            attendanceTableContainer.style.display = 'block';
        } catch (error) {
            console.error('Error showing attendance table:', error);
            showNotification('Failed to load attendance table', 'error');
        } finally {
            showLoading(false);
        }
    };

    // Show attendance table when course is selected
    courseSelect.addEventListener('change', showAttendanceTable);
    // Show attendance table when date is selected
    dateInput.addEventListener('change', showAttendanceTable);

    // Submit attendance
    submitBtn.addEventListener('click', async () => {
        const courseId = courseSelect.value;
        const date = dateInput.value;
        if (!courseId || !date) {
            showNotification('Please select course and date', 'error');
            return;
        }
        const attendanceData = [];
        attendanceTableBody.querySelectorAll('tr').forEach(row => {
            const studentId = row.dataset.studentId;
            const activeBtn = row.querySelector('.attendance-btn.active');
            const status = activeBtn ? activeBtn.getAttribute('data-status') : 'Present';
            attendanceData.push({ studentId, status });
        });
        showLoading(true);
        try {
            await submitAttendance(courseId, date, attendanceData);
            showNotification('Attendance submitted successfully', 'success');
        } catch (error) {
            console.error('Error submitting attendance:', error);
            showNotification('Failed to submit attendance', 'error');
        } finally {
            showLoading(false);
        }
    });
}

async function loadFacultyCourses() {
    try {
        if (!authToken) {
            throw new Error('No auth token found. Please login.');
        }
        const response = await fetch(`${API_BASE_URL}/faculty/courses`, {
            headers: { Authorization: `Bearer ${authToken}` }
        });
        if (!response.ok) {
            if (response.status === 401 || response.status === 403) {
                handleAuthError();
            }
            throw new Error('Failed to fetch courses');
        }
        const data = await response.json();
        // The backend returns courses in data.data (based on facultyRoutes.js)
        return data.data || [];
    } catch (error) {
        console.error('Error fetching faculty courses:', error);
        showNotification(error.message, 'error');
        return mockFacultyCourses; // fallback to mock data
    }
}

// Render attendance table with buttons for status
function renderAttendanceTable(students, attendanceRecords) {
    const tbody = document.querySelector('#attendanceTable tbody');
    tbody.innerHTML = '';
    students.forEach(student => {
        const record = attendanceRecords.find(r => r.studentId === student.id);
        const status = record ? record.status : 'Present';
        const tr = document.createElement('tr');
        tr.dataset.studentId = student.id;
        tr.innerHTML = `
            <td>${student.id}</td>
            <td>${student.name}</td>
            <td>
                <button class="attendance-btn present-btn ${status === 'Present' ? 'active' : ''}" data-student-id="${student.id}" data-status="Present">Present</button>
                <button class="attendance-btn absent-btn ${status === 'Absent' ? 'active' : ''}" data-student-id="${student.id}" data-status="Absent">Absent</button>
                <button class="attendance-btn late-btn ${status === 'Late' ? 'active' : ''}" data-student-id="${student.id}" data-status="Late">Late</button>
                <button class="attendance-btn excused-btn ${status === 'Excused' ? 'active' : ''}" data-student-id="${student.id}" data-status="Excused">Excused</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    // Add event listeners for attendance buttons
    document.querySelectorAll('.attendance-btn').forEach(button => {
        button.addEventListener('click', () => {
            const studentId = button.getAttribute('data-student-id');
            const status = button.getAttribute('data-status');

            // Toggle active class on buttons for the same student
            const tr = button.closest('tr');
            tr.querySelectorAll('.attendance-btn').forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            // Update attendanceRecords for the student
            const record = attendanceRecords.find(r => r.studentId === studentId);
            if (record) {
                record.status = status;
            } else {
                attendanceRecords.push({ studentId, status });
            }
        });
    });
}

// Submit attendance data to backend (bulk)
async function submitAttendance(courseId, date, attendanceData) {
    const payload = {
        courseId,
        date,
        attendance: attendanceData
    };
    const response = await fetch(`${API_BASE_URL}/faculty/attendance/bulk`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
    });
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to submit attendance');
    }
    return await response.json();
}

// Load overview section
async function loadOverview() {
    try {
        // Load stats
        const statsResponse = await fetch(`${API_BASE_URL}/faculty/dashboard/stats`, {
            headers: { Authorization: `Bearer ${authToken}` }
        });
        if (statsResponse.ok) {
            const stats = await statsResponse.json();
            document.getElementById('activeCourses').textContent = stats.data.totalCourses;
            document.getElementById('totalStudents').textContent = stats.data.totalStudents;
            document.getElementById('avgAttendance').textContent = `${stats.data.averageAttendance}%`;
            document.getElementById('pendingGrades').textContent = stats.data.totalGradesAssigned;
        }

        // Initialize performance chart
        const ctx = document.getElementById('performanceChart').getContext('2d');
        performanceChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Class Average',
                    data: [85, 87, 89, 88, 91, 90],
                    borderColor: 'var(--primary)',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        min: 80,
                        max: 100
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error loading overview:', error);
    }
}

// Load my courses section
async function loadMyCourses() {
    try {
        const courses = await loadFacultyCourses();
        const courseList = document.getElementById('facultyCourses');
        courseList.innerHTML = '';

        courses.forEach(course => {
            const courseCard = document.createElement('div');
            courseCard.className = 'course-card';
            courseCard.innerHTML = `
                <h3>${course.code} - ${course.name}</h3>
                <p><strong>Credits:</strong> ${course.credits}</p>
                <p><strong>Students:</strong> ${course.students}</p>
                <p><strong>Schedule:</strong> ${course.schedule}</p>
                <p><strong>Room:</strong> ${course.room}</p>
                <button class="register-btn" onclick="manageCourse('${course.id}')">Manage Course</button>
            `;
            courseList.appendChild(courseCard);
        });
    } catch (error) {
        console.error('Error loading courses:', error);
    }
}

// Load students section
async function loadStudents() {
    try {
        // This would load students overview, but for now, we'll leave it empty
        // as it requires more complex implementation
    } catch (error) {
        console.error('Error loading students:', error);
    }
}

// Load grade management section
async function loadGradeManagement() {
    try {
        // Load grades data
        const gradesResponse = await fetch(`${API_BASE_URL}/faculty/grades`, {
            headers: { Authorization: `Bearer ${authToken}` }
        });
        if (gradesResponse.ok) {
            const gradesData = await gradesResponse.json();
            // Process and display grades
        }
    } catch (error) {
        console.error('Error loading grades:', error);
    }
}

// Load attendance management section
async function loadAttendanceManagement() {
    // Attendance UI is initialized separately
}

// Load schedule section
async function loadSchedule() {
    try {
        // Mock schedule data
        const scheduleData = [
            { day: 'Monday', classes: [
                { time: '09:00', subject: 'Database Management Systems', room: 'CS-201' },
                { time: '14:00', subject: 'Data Structures', room: 'CS-101' }
            ]},
            { day: 'Tuesday', classes: [
                { time: '11:00', subject: 'Software Engineering Lab', room: 'CS-Lab-1' }
            ]},
            { day: 'Wednesday', classes: [
                { time: '09:00', subject: 'Database Management Systems', room: 'CS-201' },
                { time: '14:00', subject: 'Data Structures', room: 'CS-101' }
            ]},
            { day: 'Thursday', classes: [
                { time: '11:00', subject: 'Software Engineering Lab', room: 'CS-Lab-1' }
            ]},
            { day: 'Friday', classes: [
                { time: '09:00', subject: 'Database Management Systems', room: 'CS-201' },
                { time: '14:00', subject: 'Data Structures', room: 'CS-101' }
            ]}
        ];

        const scheduleGrid = document.getElementById('weeklySchedule');
        scheduleGrid.innerHTML = '';

        scheduleData.forEach(day => {
            const daySchedule = document.createElement('div');
            daySchedule.className = 'day-schedule';
            daySchedule.innerHTML = `
                <h4>${day.day}</h4>
                ${day.classes.map(cls => `
                    <div class="class-item">
                        <div class="class-time">${cls.time}</div>
                        <div class="class-details">
                            <strong>${cls.subject}</strong><br>
                            <small>${cls.room}</small>
                        </div>
                    </div>
                `).join('')}
            `;
            scheduleGrid.appendChild(daySchedule);
        });
    } catch (error) {
        console.error('Error loading schedule:', error);
    }
}

// Load resources section
async function loadResources() {
    try {
        // Mock resources data
        const resources = [
            { name: 'Lecture Notes - Chapter 1', type: 'pdf', size: '2.5 MB', date: '2024-01-15' },
            { name: 'Assignment 1 - Solutions', type: 'pdf', size: '1.8 MB', date: '2024-01-20' },
            { name: 'Project Guidelines', type: 'docx', size: '500 KB', date: '2024-01-25' }
        ];

        const resourcesGrid = document.getElementById('courseResources');
        resourcesGrid.innerHTML = '';

        resources.forEach(resource => {
            const resourceItem = document.createElement('div');
            resourceItem.className = 'resource-item';
            resourceItem.innerHTML = `
                <div class="resource-icon">
                    <i class="fas fa-file-${resource.type === 'pdf' ? 'pdf' : 'word'}"></i>
                </div>
                <div class="resource-info">
                    <h4>${resource.name}</h4>
                    <p>${resource.size} • ${resource.date}</p>
                </div>
                <div class="resource-actions">
                    <button class="btn btn-sm btn-primary" onclick="downloadResource('${resource.name}')">
                        <i class="fas fa-download"></i>
                    </button>
                </div>
            `;
            resourcesGrid.appendChild(resourceItem);
        });
    } catch (error) {
        console.error('Error loading resources:', error);
    }
}

// Show section function
function showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => section.classList.remove('active'));

    // Remove active class from sidebar links
    const sidebarLinks = document.querySelectorAll('.sidebar a');
    sidebarLinks.forEach(link => link.classList.remove('active'));

    // Show selected section
    const selectedSection = document.getElementById(sectionId);
    if (selectedSection) {
        selectedSection.classList.add('active');
    }

    // Add active class to clicked sidebar link
    const activeLink = document.querySelector(`.sidebar a[onclick="showSection('${sectionId}')"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
}

// Show grade tab function
function showGradeTab(tabName) {
    // Hide all grade tabs
    const tabs = document.querySelectorAll('.grade-tab-content');
    tabs.forEach(tab => tab.classList.remove('active'));

    // Remove active class from tab buttons
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => btn.classList.remove('active'));

    // Show selected tab
    const selectedTab = document.getElementById(`${tabName}Tab`);
    if (selectedTab) {
        selectedTab.classList.add('active');
    }

    // Add active class to clicked tab button
    const activeBtn = document.querySelector(`.tab-btn[onclick="showGradeTab('${tabName}')"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }
}

// Utility functions
function showLoading(show) {
    const overlay = document.getElementById('loadingOverlay');
    if (show) {
        overlay.classList.add('show');
    } else {
        overlay.classList.remove('show');
    }
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        ${message}
    `;

    // Add to page
    document.body.appendChild(notification);

    // Remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 5000);
}

function handleAuthError() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

function handleWindowResize() {
    // Handle responsive design adjustments
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');

    if (window.innerWidth <= 768) {
        sidebar.style.transform = 'translateX(-100%)';
        mainContent.style.marginLeft = '0';
    } else {
        sidebar.style.transform = 'translateX(0)';
        mainContent.style.marginLeft = '280px';
    }
}

// Action functions
function manageCourse(courseId) {
    showNotification(`Managing course ${courseId}`, 'info');
}

function viewStudents(courseId) {
    showNotification(`Viewing students for course ${courseId}`, 'info');
}

function editGrade(gradeId) {
    showNotification(`Editing grade ${gradeId}`, 'info');
}

function viewStudent(studentId) {
    showNotification(`Viewing student ${studentId}`, 'info');
}

function downloadResource(resourceName) {
    showNotification(`Downloading ${resourceName}`, 'info');
}

function deleteResource(resourceId) {
    showNotification(`Deleting resource ${resourceId}`, 'warning');
}

function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Export functions for global access
if (typeof window !== 'undefined') {
    window.facultyDashboardFunctions = {
        showSection,
        showGradeTab,
        manageCourse,
        viewStudents,
        editGrade,
        viewStudent,
        downloadResource,
        deleteResource,
        logout
    };
}
