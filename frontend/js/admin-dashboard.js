const API_BASE_URL = 'http://localhost:5000/api';

// Global variables
let currentUser = null;
let authToken = null;
let enrollmentChart = null;
let performanceChart = null;
let attendanceChart = null;

// Mock data for demonstration
const mockStudentsData = [
    { id: 'CS2021001', name: 'John Doe', department: 'CS', semester: 6, status: 'Active' },
    { id: 'CS2021002', name: 'Jane Smith', department: 'CS', semester: 6, status: 'Active' },
    { id: 'EE2021001', name: 'Mike Johnson', department: 'EE', semester: 4, status: 'Active' },
    { id: 'ME2021001', name: 'Sarah Wilson', department: 'ME', semester: 8, status: 'Active' },
    { id: 'CS2021003', name: 'David Brown', department: 'CS', semester: 6, status: 'Suspended' }
];

const mockFacultyData = [
    { id: 'FAC001', name: 'Dr. Sarah Wilson', department: 'Computer Science', courses: 3, experience: '10 years' },
    { id: 'FAC002', name: 'Prof. Michael Brown', department: 'Computer Science', courses: 2, experience: '15 years' },
    { id: 'FAC003', name: 'Dr. Emily Davis', department: 'Computer Science', courses: 4, experience: '8 years' },
    { id: 'FAC004', name: 'Dr. Alan Turing', department: 'Computer Science', courses: 2, experience: '20 years' }
];

// Initialize dashboard on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeAdminDashboard();
});

// Initialize admin dashboard functionality
async function initializeAdminDashboard() {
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
            loadStudentManagement(),
            loadFacultyManagement(),
            loadCourseManagement(),
            loadReports()
        ]);
        
        // Initialize event listeners
        initializeEventListeners();

        // Load branding settings
        await loadBrandingSettings();
        
        showNotification('Admin dashboard loaded successfully', 'success');
        
    } catch (error) {
        console.error('Admin dashboard initialization error:', error);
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
        showNotification('Please login to access the admin dashboard', 'error');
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

    // Branding form
    const form = document.getElementById('brandingForm');
    if (form) {
        form.addEventListener('submit', saveBranding);
    }
    const refreshBtn = document.getElementById('refreshBrandingBtn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', loadBrandingSettings);
    }
}

// Load overview section with charts
async function loadOverview() {
    try {
        // Initialize enrollment chart
        initializeEnrollmentChart();
        
        // Initialize performance chart  
        initializePerformanceChart();
        
        // Initialize attendance chart
        initializeAttendanceChart();
        
    } catch (error) {
        console.error('Error loading overview:', error);
    }
}

// Initialize enrollment trends chart
function initializeEnrollmentChart() {
    const ctx = document.getElementById('enrollmentChart');
    if (!ctx) return;
    
    enrollmentChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
            datasets: [{
                label: 'New Enrollments',
                data: [65, 78, 90, 85, 92, 88, 95, 102, 98],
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

// Initialize performance chart
function initializePerformanceChart() {
    const ctx = document.getElementById('performanceChart');
    if (!ctx) return;
    
    performanceChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['A', 'B', 'C', 'D', 'F'],
            datasets: [{
                label: 'Grade Distribution',
                data: [25, 35, 20, 15, 5],
                backgroundColor: [
                    '#10b981',
                    '#06b6d4',
                    '#f59e0b',
                    '#ef4444',
                    '#6b7280'
                ],
                borderRadius: 8,
                borderWidth: 0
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
        type: 'doughnut',
        data: {
            labels: ['Present', 'Absent', 'Late'],
            datasets: [{
                data: [85, 10, 5],
                backgroundColor: [
                    '#10b981',
                    '#ef4444',
                    '#f59e0b'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '60%',
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// Load student management section
async function loadStudentManagement() {
    try {
        const studentsTable = document.getElementById('studentsTable');
        if (!studentsTable) return;
        
        studentsTable.innerHTML = mockStudentsData.map(student => `
            <tr>
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${student.department}</td>
                <td>${student.semester}</td>
                <td>
                    <span class="badge badge-${student.status === 'Active' ? 'success' : 'danger'}">
                        ${student.status}
                    </span>
                </td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="editStudent('${student.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteStudent('${student.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Error loading student management:', error);
    }
}

// Load faculty management section
async function loadFacultyManagement() {
    try {
        const facultyList = document.getElementById('facultyList');
        if (!facultyList) return;
        
        facultyList.innerHTML = mockFacultyData.map(faculty => `
            <div class="faculty-card">
                <div class="faculty-avatar">
                    <i class="fas fa-user-tie"></i>
                </div>
                <div class="faculty-info">
                    <h4>${faculty.name}</h4>
                    <p>${faculty.department}</p>
                    <div class="faculty-stats">
                        <span><strong>${faculty.courses}</strong> Courses</span>
                        <span><strong>${faculty.experience}</strong></span>
                    </div>
                    <div class="faculty-actions">
                        <button class="btn btn-sm btn-primary" onclick="editFaculty('${faculty.id}')">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="viewFaculty('${faculty.id}')">
                            <i class="fas fa-eye"></i> View
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Error loading faculty management:', error);
    }
}

// Load course management section
async function loadCourseManagement() {
    try {
        // This would load courses from the API
        console.log('Loading course management...');
    } catch (error) {
        console.error('Error loading course management:', error);
    }
}

// Load reports section
async function loadReports() {
    try {
        // This would load various reports
        console.log('Loading reports...');
    } catch (error) {
        console.error('Error loading reports:', error);
    }
}

// Branding settings
async function loadBrandingSettings() {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/branding`, { headers: { 'Authorization': `Bearer ${authToken}` } });
        if (!res.ok) throw new Error('Failed to load branding');
        const { data } = await res.json();
        const set = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ''; };
        set('brandInstituteName', data.instituteName);
        set('brandShortName', data.shortName);
        set('brandMotto', data.motto);
        set('brandLogoUrl', data.logoUrl);
        set('brandFaviconUrl', data.faviconUrl);
        set('brandAddr1', data.addressLine1);
        set('brandAddr2', data.addressLine2);
        set('brandCity', data.city);
        set('brandState', data.state);
        set('brandPin', data.pin);
        set('brandPhone', data.phone);
        set('brandEmail', data.email);
    } catch (e) {
        console.error(e);
        showNotification('Failed to load branding', 'error');
    }
}

async function saveBranding(e) {
    e.preventDefault();
    const payload = {
        instituteName: document.getElementById('brandInstituteName')?.value.trim(),
        shortName: document.getElementById('brandShortName')?.value.trim(),
        motto: document.getElementById('brandMotto')?.value.trim(),
        logoUrl: document.getElementById('brandLogoUrl')?.value.trim(),
        faviconUrl: document.getElementById('brandFaviconUrl')?.value.trim(),
        addressLine1: document.getElementById('brandAddr1')?.value.trim(),
        addressLine2: document.getElementById('brandAddr2')?.value.trim(),
        city: document.getElementById('brandCity')?.value.trim(),
        state: document.getElementById('brandState')?.value.trim(),
        pin: document.getElementById('brandPin')?.value.trim(),
        phone: document.getElementById('brandPhone')?.value.trim(),
        email: document.getElementById('brandEmail')?.value.trim()
    };

    try {
        const res = await fetch(`${API_BASE_URL}/admin/branding`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('Failed to save');
        showNotification('Branding saved. Reloading brand...', 'success');
        // Refresh footer/branding immediately
        setTimeout(() => {
            if (typeof window !== 'undefined') {
                // reload lightweight by reloading branding.js
                location.reload();
            }
        }, 800);
    } catch (e) {
        console.error(e);
        showNotification('Failed to save branding', 'error');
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

// Student management functions
function editStudent(studentId) {
    showNotification(`Edit student ${studentId} feature coming soon`, 'info');
}

function deleteStudent(studentId) {
    if (confirm(`Are you sure you want to delete student ${studentId}?`)) {
        showNotification(`Student ${studentId} deleted successfully`, 'success');
    }
}

// Faculty management functions
function editFaculty(facultyId) {
    showNotification(`Edit faculty ${facultyId} feature coming soon`, 'info');
}

function viewFaculty(facultyId) {
    showNotification(`View faculty ${facultyId} feature coming soon`, 'info');
}

// Handle window resize
function handleWindowResize() {
    // Adjust charts for responsive design
    if (enrollmentChart) enrollmentChart.resize();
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
    window.adminDashboardFunctions = {
        showSection,
        editStudent,
        deleteStudent,
        editFaculty,
        viewFaculty,
        logout
    };
}