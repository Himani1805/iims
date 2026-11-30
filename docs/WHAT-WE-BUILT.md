# HS Academic Portal — What We Built

## Purpose

This project is a personal campus / academic portal for managing school or college work online.

It helps admins and staff:

- Sign in securely
- Manage users, job titles (designation), and access roles
- Store master data (schools, departments, programmes, and more)
- Work on academic and admin modules (timetable, attendance, study material, reports, etc.)
- Track important activity in audit logs
- Control portal settings

Live frontend: `https://iims-five.vercel.app`  
Live backend API: `https://iims-s9ze.onrender.com`

---

## What We Built (Simple List)

### 1. Login and security

- Login and signup
- Secure session (JWT + httpOnly cookie)
- Forgot password and reset password
- Email verification (optional SMTP for real emails)
- Change password from Profile
- Helmet security headers
- Rate limiting on API

### 2. Profile and header menu

- Click name (example: Himani Sharma) to open a dropdown
- Shows name, designation, and email
- Links: Profile, User Management, Roles, Master, Audit Logs, Settings, Dashboards, Logout
- Icons match the portal theme (navy + teal)
- Works on desktop and mobile

### 3. Roles and permissions (RBAC)

- Admins can create and edit roles
- Permissions control what each role can see or do
- Examples: view academic modules, manage users, view audit logs
- Designation (Professor, Director, Registrar…) is separate from access role (admin, user, faculty)

### 4. User management

- List users with search and pagination
- Assign designation and access role
- Activate / deactivate users (deactivated users cannot login)

### 5. Master data

- Manage lists used across the portal:
  - Institution, School, Department, Designation
  - Academic Year, Programme, Programme Type, Semester, Section
- Soft deactivate for master items where needed

### 6. Dashboards and modules

- Admin dashboard and User workspace
- Module tiles open a shared workspace
- Create, edit, search, and soft-delete records per module
- Record access respects permissions (academic vs admin modules)

### 7. Audit logs

- Real activity history (login, role changes, record create/update/delete, settings changes)
- Searchable list for admins with `view_audit_logs` permission

### 8. Settings

- Institute / portal name
- Support email
- Turn public signup on or off

### 9. Reporting & academic UIs

- Dashboard stats cards + bar charts (last 14 days, top modules)
- CSV export from dashboard overview, users, audit logs, and modules
- Attendance board UI (daily mark Present/Absent/Late, % summary)
- Timetable weekly grid UI (day × slot with faculty/course/room)

### 10. Performance improvements

- Faster first load (lazy-loaded pages)
- Cached permissions
- Lighter dashboard summary API
- Local module tile icons (no heavy external image CDN)

### 11. Deployment

- Frontend on Vercel
- Backend on Render
- Database on MongoDB Atlas

---

## Who Uses It

| User type | Main use |
|-----------|----------|
| Admin | Full control: users, roles, master data, settings, audit logs, all modules |
| Faculty / User | Workspace and allowed modules based on role permissions |

---

## Default / demo logins (seed)

Run `npm run seed` on the backend. Roles: admin, registrar, hod, faculty, staff, student, user.

| Role | Email | Password |
|------|-------|----------|
| Admin | himani@hsacademic.com | admin123 |
| Others | registrar/hod/faculty/staff/student/user@hsacademic.com | demo1234 |

Login page has role-wise demo buttons. If the site opens already logged in, use **Logout & switch role**.

---

## Tech stack (short)

- Frontend: React, Vite, Chakra UI
- Backend: Node.js, Express
- Database: MongoDB (Mongoose)
- Auth: JWT + cookies, bcrypt passwords

---

## What this is for (one line)

A secure academic portal where an institute can manage people, master lists, day-to-day academic/admin records, and keep an activity trail — with clear roles so each person only sees what they should.
