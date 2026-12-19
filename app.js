
require('dotenv').config();

const express = require('express');
const session = require('express-session');

const connectDB = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const technicianRoutes = require('./routes/technicianRoutes');
const adminRoutes = require('./routes/adminRoutes');
const profileRoutes = require('./routes/profileRoutes');

const app = express();

const isProduction = process.env.NODE_ENV === 'production';

// Validate important environment variables
if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is missing from .env file');
}

app.set('view engine', 'ejs');

if (isProduction) {
    app.set('trust proxy', 1);
}

// Request parsing with size limits
app.use(express.urlencoded({
    extended: true,
    limit: '10kb'
}));

app.use(express.json({
    limit: '10kb'
}));

app.use(express.static('public'));

// Page-specific CSS
app.use((req, res, next) => {

    const cssPages = {
        '/': 'home.css',
        '/login': 'auth.css',
        '/register': 'auth.css',

        '/student/dashboard': 'student.css',
        '/student/report-fault': 'student.css',
        '/student/my-complaints': 'student.css',

        '/technician/dashboard': 'technician.css',

        '/admin/dashboard': 'admin.css',
        '/admin/complaints': 'admin.css',
        '/admin/energy-readings': 'admin.css',

        '/profile': 'profile.css',
        '/change-password': 'profile.css'
    };

    res.locals.pageCss = cssPages[req.path] || '';

    next();
});

// Session configuration
app.use(session({
    name: 'powerpulse.sid',
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    cookie: {
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax'
    }
}));

// Make logged-in user available to EJS
app.use((req, res, next) => {
    res.locals.currentUser = req.session.user || null;
    next();
});

// Application routes
app.use(authRoutes);
app.use(dashboardRoutes);
app.use(complaintRoutes);
app.use(technicianRoutes);
app.use(adminRoutes);
app.use(profileRoutes);

// Home page
app.get('/', (req, res) => {
    res.render('home');
});

// Start server
const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        console.log('Starting database connection...');

        await connectDB();

        console.log('Database connected successfully.');

        const server = app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

        server.on('error', (error) => {
            console.error('Server error:', error.message);
        });

    } catch (error) {
        console.error('Application startup failed:', error.message);
        process.exit(1);
    }
};

startServer();
