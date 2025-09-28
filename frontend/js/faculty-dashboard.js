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

const mockStudentData = [
    { id: 'CS2021001', name: 'John Doe', course: 'CS301', attendance: '92%', grade: 'A-' },
    { id: 'CS2021002', name: 'Jane Smith', course: 'CS301', attendance: '88%', grade: 'B+' },
    { id: 'CS2021003', name: 'Mike Johnson', course: 'CS302', attendance: '95%', grade: 'A' },
    { id: 'CS2021004', name: 'Sarah Wilson', course: 'CS201', attendance: '85%', grade: 'B' },
    { id: 'CS2021005', name: 'David Brown', course: 'CS301', attendance: '78%', grade: 'C+' }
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

// Load overview section with charts
async function loadOverview() {
    try {
        // Initialize performance chart
        initializePerformanceChart();
        
        // Initialize attendance chart
        initializeAttendanceChart();
        
    } catch (error) {
        console.error('Error loading overview:', error);
    }
}

// Initialize class performance chart
function initializePerformanceChart() {
    const ctx = document.getElementById('performanceChart');
    if (!ctx) return;
    
    performanceChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['CS301', 'CS302', 'CS201'],
            datasets: [{
                label: 'Average Score',
                data: [85, 88, 82],
                backgroundColor: [
                    'rgba(99, 102, 241, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(6, 182, 212, 0.8)'
                ],
                borderColor: [
                    '#6366f1',
                    '#10b981',
                    '#06b6d4'
                ],
                borderWidth: 2,
                borderRadius: 8,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    grid: {
                        color: '#f1f5f9'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// Initialize attendance chart
function initializeAttendanceChart() {
    const ctx = document.getElementById('attendanceChart');
    if (!ctx) return;
    
    attendanceChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'],
            datasets: [{
                label: 'Average Attendance',
                data: [92, 89, 91, 88, 90, 89],
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    grid: {
                        color: '#f1f5f9'
                    }
                },
                x: {
                    grid: {
                        color: '#f1f5f9'
                    }
                }
            }
        }
    });
}

// Load my courses section
async function loadMyCourses() {
    try {
        const coursesContainer = document.getElementById('facultyCourses');
        if (!coursesContainer) return;
        
        coursesContainer.innerHTML = mockFacultyCourses.map(course => `
            <div class="course-card">
                <div class="course-header">
                    <h3>${course.code} - ${course.name}</h3>
                    <span class="course-credits">${course.credits} Credits</span>
                </div>
                <div class="course-details">
                    <p><strong>Students:</strong> ${course.students}</p>
                    <p><strong>Schedule:</strong> ${course.schedule}</p>
                    <p><strong>Room:</strong> ${course.room}</p>
                </div>
                <div class="course-actions">
                    <button class="btn btn-sm btn-primary" onclick="manageCourse('${course.id}')">
                        <i class="fas fa-cog"></i> Manage
                    </button>
                    <button class="btn btn-sm btn-secondary" onclick="viewStudents('${course.id}')">
                        <i class="fas fa-users"></i> Students
                    </button>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Error loading courses:', error);
    }
}

// Load students section
async function loadStudents() {
    try {
        const studentsTable = document.getElementById('studentsTable');
        if (!studentsTable) return;
        
        studentsTable.innerHTML = mockStudentData.map(student => `
            <tr>
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${student.course}</td>
                <td>
                    <span class="attendance-badge ${getAttendanceClass(student.attendance)}">
                        ${student.attendance}
                    </span>
                </td>
                <td>
                    <span class="grade-badge grade-${student.grade.toLowerCase().replace('+', 'plus').replace('-', 'minus')}">
                        ${student.grade}
                    </span>
                </td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="editGrade('${student.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-secondary" onclick="viewStudent('${student.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Error loading students:', error);
    }
}

// Load grade management section
async function loadGradeManagement() {
    try {
        // This would load grade management interface
        console.log('Loading grade management...');
    } catch (error) {
        console.error('Error loading grade management:', error);
    }
}

// Load attendance management section
async function loadAttendanceManagement() {
    try {
        // This would load attendance management interface
        console.log('Loading attendance management...');
    } catch (error) {
        console.error('Error loading attendance management:', error);
    }
}

// Load schedule section
async function loadSchedule() {
    try {
        const scheduleContainer = document.getElementById('weeklySchedule');
        if (!scheduleContainer) return;
        
        const schedule = {
            'Monday': [
                { time: '09:00-10:00', course: 'CS301 - Database Systems', room: 'CS-201' },
                { time: '14:00-15:00', course: 'CS201 - Data Structures', room: 'CS-101' }
            ],
            'Tuesday': [
                { time: '11:00-12:30', course: 'CS302 - Software Engineering', room: 'CS-Lab-1' }
            ],
            'Wednesday': [
                { time: '09:00-10:00', course: 'CS301 - Database Systems', room: 'CS-201' },
                { time: '14:00-15:00', course: 'CS201 - Data Structures', room: 'CS-101' }
            ],
            'Thursday': [
                { time: '11:00-12:30', course: 'CS302 - Software Engineering', room: 'CS-Lab-1' }
            ],
            'Friday': [
                { time: '09:00-10:00', course: 'CS301 - Database Systems', room: 'CS-201' },
                { time: '14:00-15:00', course: 'CS201 - Data Structures', room: 'CS-101' }
            ]
        };
        
        scheduleContainer.innerHTML = Object.entries(schedule).map(([day, classes]) => `
            <div class="day-schedule">
                <h4>${day}</h4>
                <div class="day-classes">
                    ${classes.map(classItem => `
                        <div class="class-item">
                            <div class="class-time">${classItem.time}</div>
                            <div class="class-details">
                                <strong>${classItem.course}</strong>
                                <small>${classItem.room}</small>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Error loading schedule:', error);
    }
}

// Load resources section
async function loadResources() {
    try {
        const resourcesContainer = document.getElementById('courseResources');
        if (!resourcesContainer) return;
        
        const resources = [
            { name: 'Database Lecture Notes', type: 'PDF', size: '2.4 MB', course: 'CS301' },
            { name: 'Software Engineering Assignment', type: 'DOC', size: '1.2 MB', course: 'CS302' },
            { name: 'Data Structures Code Examples', type: 'ZIP', size: '5.1 MB', course: 'CS201' }
        ];
        
        resourcesContainer.innerHTML = resources.map(resource => `
            <div class="resource-item">
                <div class="resource-icon">
                    <i class="fas fa-file-${getFileIcon(resource.type)}"></i>
                </div>
                <div class="resource-info">
                    <h4>${resource.name}</h4>
                    <p>${resource.course} • ${resource.size}</p>
                </div>
                <div class="resource-actions">
                    <button class="btn btn-sm btn-primary" onclick="downloadResource('${resource.name}')">
                        <i class="fas fa-download"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteResource('${resource.name}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Error loading resources:', error);
    }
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
}

// Grade tab switching
function showGradeTab(tabId) {
    // Hide all tabs
    document.querySelectorAll('.grade-tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show selected tab
    const targetTab = document.getElementById(`${tabId}Tab`);
    if (targetTab) {
        targetTab.classList.add('active');
    }
    
    // Update active tab button
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    event.target.classList.add('active');
}

// Course management functions
function manageCourse(courseId) {
    showNotification(`Manage course ${courseId} feature coming soon`, 'info');
}

function viewStudents(courseId) {
    showNotification(`View students for course ${courseId} feature coming soon`, 'info');
}

// Student management functions
function editGrade(studentId) {
    showNotification(`Edit grade for student ${studentId} feature coming soon`, 'info');
}

function viewStudent(studentId) {
    showNotification(`View student ${studentId} profile feature coming soon`, 'info');
}

// Resource management functions
function downloadResource(resourceName) {
    showNotification(`Downloading ${resourceName}...`, 'info');
}

function deleteResource(resourceName) {
    if (confirm(`Are you sure you want to delete ${resourceName}?`)) {
        showNotification(`${resourceName} deleted successfully`, 'success');
    }
}

// Helper functions
function getAttendanceClass(attendance) {
    const percent = parseInt(attendance);
    if (percent >= 90) return 'excellent';
    if (percent >= 80) return 'good';
    if (percent >= 75) return 'warning';
    return 'poor';
}

function getFileIcon(type) {
    switch (type.toLowerCase()) {
        case 'pdf': return 'pdf';
        case 'doc': case 'docx': return 'word';
        case 'zip': case 'rar': return 'archive';
        case 'jpg': case 'png': return 'image';
        default: return 'alt';
    }
}

// Handle window resize
function handleWindowResize() {
    // Adjust charts for responsive design
    if (performanceChart) performanceChart.resize();
    if (attendanceChart) attendanceChart.resize();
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
    
    const icon = type === 'success' ? 'fa-check-circle' : type === 'info' ? 'fa-info-circle' : 'fa-exclamation-circle';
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