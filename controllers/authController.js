const User = require('../models/User');
const bcrypt = require('bcryptjs');

// Show Registration Page
exports.getRegister = (req, res) => {
    res.render('register');
};

// Register New User
exports.postRegister = async (req, res) => {
    try {
        let { name, email, password, building } = req.body;

        // Validate input types
        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            (building !== undefined && typeof building !== 'string')
        ) {
            return res.status(400).send('Invalid input!');
        }

        // Normalize input
        name = name.trim();
        email = email.trim().toLowerCase();
        building = (building || '').trim();

        // Validate required fields
        if (!name || !email || !password) {
            return res.status(400).send('All required fields must be filled!');
        }

        if (name.length > 80 || email.length > 254) {
            return res.status(400).send('Input is too long!');
        }

        if (password.length < 8 || password.length > 128) {
            return res.status(400).send('Password must be between 8 and 128 characters!');
        }

        // Basic email format validation
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            return res.status(400).send('Please enter a valid email address!');
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create new user (role defaults to student)
        const user = new User({
            name,
            email,
            password: hashedPassword,
            building
        });

        await user.save();

        res.redirect('/login');

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).send('Email already registered!');
        }

        if (error.name === 'ValidationError') {
            return res.status(400).send('Invalid registration details!');
        }

        console.error('Registration Error:', error);
        res.status(500).send('Something went wrong!');
    }
};


// Show Login Page
exports.getLogin = (req, res) => {
    res.render('login');
};


// Login User
exports.postLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).send('Email and password are required!');
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Find user
        const user = await User.findOne({
          email: normalizedEmail
        }).select('+password');

        if (!user) {
            return res.status(401).send('Invalid email or password!');
        }

        // Verify password
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).send('Invalid email or password!');
        }

        // Regenerate session to prevent session fixation
        req.session.regenerate((err) => {

            if (err) {
                console.error('Session Regeneration Error:', err);
                return res.status(500).send('Unable to create session!');
            }

            // Store user information in session
            req.session.user = {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role
            };

            // Save session before redirecting
            req.session.save((err) => {

                if (err) {
                    console.error('Session Save Error:', err);
                    return res.status(500).send('Unable to save session!');
                }

                if (user.role === 'admin') {
                    return res.redirect('/admin/dashboard');
                }

                if (user.role === 'technician') {
                    return res.redirect('/technician/dashboard');
                }

                return res.redirect('/student/dashboard');
            });
        });

    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).send('Something went wrong!');
    }
};


// Logout User
exports.logout = (req, res) => {

    req.session.destroy((err) => {

        if (err) {
            console.error('Logout Error:', err);
            return res.status(500).send('Unable to logout!');
        }

        // Clear the actual session cookie name from app.js
        res.clearCookie('powerpulse.sid', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/'
        });

        res.redirect('/login');
    });
};
