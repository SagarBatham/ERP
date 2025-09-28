const API_BASE_URL = 'http://localhost:5000/api';

let currentUser = null;
let authToken = null;

function showNotification(message, type = 'success') {
  // Remove existing
  document.querySelectorAll('.notification').forEach(n => n.remove());
  const n = document.createElement('div');
  n.className = `notification ${type}`;
  const icon = type === 'success' ? 'fa-check-circle' : type === 'info' ? 'fa-info-circle' : 'fa-exclamation-circle';
  n.innerHTML = `<i class="fas ${icon}"></i> ${message}`;
  document.body.appendChild(n);
  setTimeout(() => {
    if (n.parentNode) {
      n.style.opacity = '0';
      n.style.transform = 'translateX(100%)';
      n.style.transition = 'all 0.5s ease';
      setTimeout(() => n.parentNode && n.parentNode.removeChild(n), 500);
    }
  }, 4000);
}

function showLoading(show) {
  const overlay = document.getElementById('loadingOverlay');
  if (!overlay) return;
  overlay.classList.toggle('show', !!show);
}

function getStoredAuth() {
  return {
    token: localStorage.getItem('authToken') || sessionStorage.getItem('authToken'),
    user: JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || 'null')
  };
}

async function initProfilePage() {
  const { token, user } = getStoredAuth();
  authToken = token;
  currentUser = user;

  if (!authToken || !currentUser) {
    showNotification('Please login first', 'error');
    setTimeout(() => (window.location.href = 'index.html'), 1200);
    return;
  }

  try {
    showLoading(true);
    // Try to fetch full profile from backend
    const resp = await fetch(`${API_BASE_URL}/students/profile`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (resp.ok) {
      const data = await resp.json();
      populateProfile(data.data);
    } else {
      // Fallback to local user
      populateFromLocalUser();
    }
  } catch (e) {
    console.error('Profile load error', e);
    populateFromLocalUser();
  } finally {
    showLoading(false);
  }

  bindEvents();
}

function populateFromLocalUser() {
  const base = {
    user: { name: currentUser.name, email: currentUser.email, avatar: currentUser.avatar || '' },
    studentId: currentUser.rollNumber || 'N/A',
    status: 'Active',
    address: { country: 'India' }
  };
  populateProfile(base);
}

function populateProfile(profile) {
  const u = profile.user || {};
  document.getElementById('sumName').textContent = u.name || currentUser?.name || '';
  document.getElementById('sumEmail').textContent = u.email || currentUser?.email || '';
  document.getElementById('sumStudentId').textContent = profile.studentId || currentUser?.rollNumber || '';

  const avatar = u.avatar ? u.avatar : '';
  const img = document.getElementById('avatarPreview');
  img.src = avatar ? avatar : 'https://via.placeholder.com/120x120?text=Photo';

  // Prefill form fields if present
  document.getElementById('contactNumber').value = profile.contactNumber || '';
  document.getElementById('addrStreet').value = profile.address?.street || '';
  document.getElementById('addrCity').value = profile.address?.city || '';
  document.getElementById('addrState').value = profile.address?.state || '';
  document.getElementById('addrZip').value = profile.address?.zipCode || '';
  document.getElementById('addrCountry').value = profile.address?.country || 'India';
  document.getElementById('guardianPhone').value = profile.guardian?.contactNumber || '';
  document.getElementById('guardianEmail').value = profile.guardian?.email || '';
}

function bindEvents() {
  document.getElementById('avatarInput').addEventListener('change', handleAvatarUpload);
  document.getElementById('profileForm').addEventListener('submit', handleSaveProfile);
  document.getElementById('resetBtn').addEventListener('click', () => window.location.reload());
}

async function handleAvatarUpload(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  if (file.size > 1024 * 1024) {
    showNotification('File too large. Max 1MB.', 'error');
    return;
  }

  const formData = new FormData();
  formData.append('avatar', file);

  try {
    showLoading(true);
    const resp = await fetch(`${API_BASE_URL}/students/profile/avatar`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
      body: formData
    });

    if (!resp.ok) throw new Error('Upload failed');
    const data = await resp.json();
    document.getElementById('avatarPreview').src = data.avatar;
    // Persist to local storage user snapshot if present
    const stored = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        parsed.avatar = data.avatar;
        if (localStorage.getItem('currentUser')) {
          localStorage.setItem('currentUser', JSON.stringify(parsed));
        } else {
          sessionStorage.setItem('currentUser', JSON.stringify(parsed));
        }
      } catch {}
    }
    showNotification('Profile photo updated', 'success');
  } catch (err) {
    console.error(err);
    showNotification('Failed to upload photo', 'error');
  } finally {
    showLoading(false);
    e.target.value = '';
  }
}

async function handleSaveProfile(e) {
  e.preventDefault();
  const payload = {
    'contactNumber': document.getElementById('contactNumber').value.trim(),
    'address.street': document.getElementById('addrStreet').value.trim(),
    'address.city': document.getElementById('addrCity').value.trim(),
    'address.state': document.getElementById('addrState').value.trim(),
    'address.zipCode': document.getElementById('addrZip').value.trim(),
    'address.country': document.getElementById('addrCountry').value.trim(),
    'guardian.contactNumber': document.getElementById('guardianPhone').value.trim(),
    'guardian.email': document.getElementById('guardianEmail').value.trim()
  };

  try {
    showLoading(true);
    const resp = await fetch(`${API_BASE_URL}/students/profile`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    if (!resp.ok) throw new Error('Save failed');
    showNotification('Profile updated successfully', 'success');
  } catch (err) {
    console.error(err);
    showNotification('Failed to save profile', 'error');
  } finally {
    showLoading(false);
  }
}

// Basic styles injection for profile layout (uses existing design tokens)
(function injectProfileStyles(){
  const css = `
  .profile-layout{display:grid;grid-template-columns:320px 1fr;gap:24px}
  .avatar-wrapper{display:flex;flex-direction:column;align-items:center;gap:10px}
  .avatar-wrapper img{width:140px;height:140px;border-radius:50%;object-fit:cover;border:4px solid var(--gray-100);box-shadow:var(--shadow-md)}
  .avatar-wrapper .hint{color:var(--gray-500);font-size:12px}
  .summary{margin-top:18px;background:var(--white);border:1px solid var(--gray-200);border-radius:var(--radius-lg);padding:16px}
  .summary h4{margin:0 0 10px 0;color:var(--gray-900)}
  .profile-form .form-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}
  .profile-form .form-group label{display:block;margin-bottom:6px;font-weight:600;color:var(--gray-700);font-size:14px}
  .profile-form .form-group input{width:100%;padding:12px 14px;border:2px solid var(--gray-200);border-radius:12px;background:var(--white);transition:var(--transition-normal)}
  .profile-form .form-group input:focus{outline:none;border-color:var(--primary);box-shadow:0 0 0 3px rgba(99,102,241,.1)}
  @media (max-width: 900px){.profile-layout{grid-template-columns:1fr}}
  `;
  const s = document.createElement('style');
  s.innerHTML = css; document.head.appendChild(s);
})();

document.addEventListener('DOMContentLoaded', initProfilePage);
