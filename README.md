# Library Management System

A full-stack library management application for managing books, members, circulation, reservations, and reports.

## Features

- Role-based accounts for administrators, librarians, and members
- Book catalog and category management
- Member registration and management
- Book issue, return, renewal, and fine tracking
- Member reservations
- Overdue, popular-books, and monthly-issues reports
- Dashboard statistics and administrator settings

## Tech stack

- Frontend: React, Vite, and Axios
- Backend: Node.js, Express, and MongoDB with Mongoose
- Authentication: JSON Web Tokens

## Run locally

### 1. Configure the backend

Create `backend/.env` with your MongoDB connection and private credentials:

```env
MONGO_URI=your-mongodb-connection-string
JWT_SECRET=replace-with-a-long-random-secret
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=replace-with-a-unique-password-of-at-least-12-characters
PORT=5000
```

Do not commit `backend/.env` or publish real passwords. The backend ignores this file through `backend/.gitignore`.

Install dependencies and create the first admin account:

```bash
cd backend
npm install
node createAdmin.js
```

The admin creation script requires an `ADMIN_PASSWORD` of at least 12 characters. If an admin account already exists, the script will not create another one or change its password.

Start the backend:

```bash
npm run dev
```

### 2. Configure and run the frontend

In a separate terminal, create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

Then run:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite and sign in with the admin email and password configured in `backend/.env`.

## Project ideas

Possible future enhancements:

- Add barcode or QR-code scanning for faster checkout and returns
- Send due-date reminders and reservation updates by email
- Recommend books based on borrowing history and interests
- Add searchable borrowing history and downloadable member statements
- Provide charts for circulation trends, inventory health, and popular categories
- Add audit logs for administrative changes
