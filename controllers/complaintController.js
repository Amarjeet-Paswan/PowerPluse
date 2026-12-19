
const Complaint = require('../models/Complaint');

// Display complaint form
exports.getReportFault = (req, res) => {
    res.render('student/report-fault', {
        user: req.session.user
    });
};

// Save complaint in MongoDB
exports.postReportFault = async (req, res) => {
    try {
        const {
            title,
            category,
            building,
            room,
            priority,
            description
        } = req.body;

        // Validate input types
        const fields = [title, category, building, room, description];

        if (!fields.every(field => typeof field === 'string')) {
            return res.status(400).send('Invalid complaint details!');
        }

        if (
            priority !== undefined &&
            typeof priority !== 'string'
        ) {
            return res.status(400).send('Invalid priority!');
        }

        // Trim inputs
        const cleanTitle = title.trim();
        const cleanBuilding = building.trim();
        const cleanRoom = room.trim();
        const cleanDescription = description.trim();

        // Required field validation
        if (
            !cleanTitle ||
            !category ||
            !cleanBuilding ||
            !cleanRoom ||
            !cleanDescription
        ) {
            return res.status(400).send('All fields are required!');
        }

        // Length validation
        if (
            cleanTitle.length > 100 ||
            cleanBuilding.length > 100 ||
            cleanRoom.length > 30 ||
            cleanDescription.length > 2000
        ) {
            return res.status(400).send('Some fields are too long!');
        }

        // Validate category
        const allowedCategories = [
            'Fan', 'Light', 'Switch', 'Socket', 'Wiring', 'Other'
        ];

        if (!allowedCategories.includes(category)) {
            return res.status(400).send('Invalid complaint category!');
        }

        // Validate priority
        const allowedPriorities = [
            'Low', 'Medium', 'High', 'Urgent'
        ];

        const selectedPriority = priority || 'Medium';

        if (!allowedPriorities.includes(selectedPriority)) {
            return res.status(400).send('Invalid complaint priority!');
        }

        const complaint = new Complaint({
            title: cleanTitle,
            category,
            building: cleanBuilding,
            room: cleanRoom,
            priority: selectedPriority,
            description: cleanDescription,

            // Always take student ID from session
            reportedBy: req.session.user.id
        });

        await complaint.save();

        res.send('Complaint submitted successfully!');

    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).send('Invalid complaint details!');
        }

        console.error('Complaint Submission Error:', error);
        res.status(500).send('Unable to submit complaint!');
    }
};

// Display complaints submitted by logged-in student
exports.getMyComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find({
            reportedBy: req.session.user.id
        }).sort({ createdAt: -1 });

        res.render('student/my-complaints', {
            user: req.session.user,
            complaints
        });

    } catch (error) {
        console.error('Fetch Complaints Error:', error);
        res.status(500).send('Unable to fetch complaints!');
    }
};
