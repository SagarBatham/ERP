# Task: Change branding to College Campus ERP, update DB name to ManageErp, add Indian sample user

## Steps to Complete:

### 1. Update Database Name
- [ ] Manual step: Edit backend/.env file to append `/ManageErp` to MONGODB_URI (e.g., change from `mongodb://localhost:27017` to `mongodb://localhost:27017/ManageErp`).
- [ ] Restart backend server after change to connect to new DB.

### 2. Add Indian Sample User
- [x] Create seed.js script in backend/
- [ ] Execute `node backend/seed.js` (pending .env setup)

### 3. Testing
- [ ] Critical-path: Serve frontend locally (e.g., `cd frontend && python -m http.server 8000` or use Live Server), load index.html, verify branding shows "College Campus ERP".
- [ ] Run backend server (`cd backend && npm start`), test login with new user (email: amit.sharma@collegecampus.edu.in, password: password123), redirect to dashboard.html, verify branding.
- [ ] Thorough: Check other pages (dashboard.html, faculty-dashboard.html, admin-dashboard.html) for consistent branding; test user profile if applicable.

### 4. Completion
- [ ] All steps done, clean up files, confirm with user.
