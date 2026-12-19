# PowerPulse – Campus Energy & Fault Management System

PowerPulse is a web-based campus electrical maintenance and energy management system. It helps students report electrical faults, technicians manage maintenance complaints, and administrators monitor energy consumption.

## Features

### Student
- Register and log in securely.
- Report electrical faults in campus buildings.
- Track complaint status.
- View previously submitted complaints.
- Manage profile and change password.

### Technician
- View available electrical complaints.
- Accept pending complaints.
- Update complaint status.
- Add repair notes.

### Admin
- Admin dashboard with user and complaint statistics.
- View and assign complaints to technicians.
- Record electricity meter readings.
- Monitor building-wise and monthly energy consumption through charts.

## Technologies Used

- **Backend:** Node.js, Express.js
- **Frontend:** EJS, HTML, CSS, JavaScript
- **Database:** MongoDB, Mongoose
- **Authentication:** bcryptjs, express-session
- **Charts:** Chart.js

## Project Structure

```text
powerPluse/
├── config/
├── controllers/
├── middleware/
├── models/
├── public/
├── routes/
├── scripts/
├── views/
├── .env.example
├── .gitignore
├── app.js
├── package.json
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd powerPluse
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a reference.

Add your MongoDB connection string and a secure session secret.

### 4. Start the application

```bash
npm start
```

Open `http://localhost:3000` in your browser.

## Security

- Passwords are hashed using bcryptjs.
- Session-based authentication.
- Role-based access control.
- Environment variables used for sensitive configuration.
- `.env` and `node_modules` excluded from Git.

## Future Improvements

- Admin user management.
- Advanced complaint analytics.
- Automated energy meter data collection.
- Notifications for complaint status updates.
- Improved reporting and monitoring.

## Author

**Amarjeet Paswan**

B.Tech Electrical Engineering  
National Institute of Technology Manipur

Developed as a portfolio project combining electrical engineering concepts with full-stack web development.