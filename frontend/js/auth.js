const API_BASE_URL = 'http://localhost:5000/api';

// Mock data for demonstration - replace with actual API calls
const mockUsers = [
    {
        email: 'john.doe@example.com',
        password: 'password123',
        role: 'student',
        data: {
            id: 1,
            name: 'John Doe',
            email: 'john.doe@example.com',
            rollNumber: 'CS2021001',
            department: 'Computer Science',
            semester: '6th Semester'
        }
    },
    {
        email: 'student@college.edu',
        password: 'student123',
        role: 'student',
        data: {
            id: 2,
            name: 'Jane Smith',
            email: 'student@college.edu',
            rollNumber: 'CS2021002',
            department: 'Computer Science',
            semester: '6th Semester'
        }
    }
];

// Initialize authentication on page load
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is already logged in
    if (isLoggedIn()) {
        redirectToDashboard();
        return;
    }
    
    initializeLoginForm();
});

// Initialize login form functionality
function initializeLoginForm() {
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');
    const loginForm = document.getElementById('loginForm');
    
    // Toggle password visibility
    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', function() {
            const icon = this.querySelector('i');
            
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                passwordInput.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    }
    
    // Handle login form submission
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
}

// Handle login form submission
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    // Validate inputs
    if (!email || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    
    if (!isValidEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }
    
    // Show loading state
    const submitButton = e.target.querySelector('button[type="submit"]');
    const originalText = submitButton.innerHTML;
    submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing In...';
    submitButton.disabled = true;
    
    try {
        // In a real application, this would be an API call
        const loginResult = await authenticateUser(email, password);
        
        if (loginResult.success) {
            // Store authentication data
            const storage = rememberMe ? localStorage : sessionStorage;
            storage.setItem('authToken', loginResult.token);
            storage.setItem('currentUser', JSON.stringify(loginResult.user));
            
            showNotification('Login successful! Redirecting...', 'success');
            
            // Redirect to dashboard after a short delay
            setTimeout(() => {
                redirectToDashboard();
            }, 1500);
            
        } else {
            showNotification(loginResult.message || 'Invalid credentials', 'error');
        }
        
    } catch (error) {
        console.error('Login error:', error);
        showNotification('An error occurred during login. Please try again.', 'error');
    } finally {
        // Reset button state
        submitButton.innerHTML = originalText;
        submitButton.disabled = false;
    }
}

async function authenticateUser(email, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            return {
                success: true,
                ...data
            };
        } else {
            return {
                success: false,
                message: data.message || 'Invalid email or password'
            };
        }
    } catch (error) {
        console.error('API call error:', error);
        return {
            success: false,
            message: 'Network error. Please check if the server is running.'
        };
    }
}

// Generate mock JWT token
function generateMockToken() {
    const header = btoa(JSON.stringify({typ: 'JWT', alg: 'HS256'}));
    const payload = btoa(JSON.stringify({
        sub: 'user',
        exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
    }));
    const signature = btoa('mock-signature');
    return `${header}.${payload}.${signature}`;
}

// Check if user is logged in
function isLoggedIn() {
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    const user = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    
    if (!token || !user) {
        return false;
    }
    
    // In a real application, you would validate the token with your backend
    // For now, we'll just check if it exists and is not expired
    try {
        const tokenParts = token.split('.');
        if (tokenParts.length !== 3) {
            return false;
        }
        
        const payload = JSON.parse(atob(tokenParts[1]));
        const isExpired = payload.exp && (payload.exp * 1000) < Date.now();
        
        return !isExpired;
    } catch (error) {
        console.error('Token validation error:', error);
        return false;
    }
}

// Get current user data
function getCurrentUser() {
    const userJson = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    if (userJson) {
        try {
            return JSON.parse(userJson);
        } catch (error) {
            console.error('Error parsing user data:', error);
            return null;
        }
    }
    return null;
}

// Get auth token
function getAuthToken() {
    return localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
}

// Redirect to dashboard
function redirectToDashboard() {
    const user = getCurrentUser();
    if (user) {
        // In a real application, you might have different dashboards based on user role
        switch (user.role || 'student') {
            case 'admin':
                window.location.href = 'admin-dashboard.html';
                break;
            case 'faculty':
                window.location.href = 'faculty-dashboard.html';
                break;
            case 'student':
            default:
                window.location.href = 'dashboard.html';
                break;
        }
    } else {
        window.location.href = 'dashboard.html';
    }
}

// Logout function
function logout() {
    // Clear all stored data
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('currentUser');
    
    // Show notification
    showNotification('Logged out successfully', 'success');
    
    // Redirect to login page
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

// Validate email format
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Show notification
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

// Handle authentication errors globally
function handleAuthError() {
    showNotification('Session expired. Please login again.', 'error');
    setTimeout(() => {
        logout();
    }, 2000);
}

// Check authentication status periodically (optional)
function startAuthCheck() {
    setInterval(() => {
        if (!isLoggedIn() && window.location.pathname !== '/index.html') {
            handleAuthError();
        }
    }, 60000); // Check every minute
}

// Export functions for use in other files (if using modules)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        isLoggedIn,
        getCurrentUser,
        getAuthToken,
        logout,
        showNotification,
        handleAuthError
    };
}