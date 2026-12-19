
const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');

// Technician Dashboard
exports.getDashboard = async (req, res) => {
    try {
        const complaints = await Complaint.find({
            $or: [
                { status: 'Pending' },
                {
                    assignedTo: req.session.user.id,
                    status: { $in: ['Assigned', 'In Progress'] }
                }
            ]
        }).sort({ createdAt: -1 });

        res.render('technician/dashboard', {
            user: req.session.user,
            complaints
        });

    } catch (error) {
        console.error('Technician Dashboard Error:', error);
        res.status(500).send('Unable to load dashboard!');
    }
};

// Accept Complaint
exports.acceptComplaint = async (req, res) => {
    try {
        const complaintId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(complaintId)) {
            return res.status(400).send('Invalid complaint ID!');
        }

        const complaint = await Complaint.findOneAndUpdate(
            {
                _id: complaintId,
                status: 'Pending',
                assignedTo: null
            },
            {
                status: 'Assigned',
                assignedTo: req.session.user.id
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!complaint) {
            return res.status(404).send(
                'Complaint not available or already assigned!'
            );
        }

        res.redirect('/technician/dashboard');

    } catch (error) {
        console.error('Accept Complaint Error:', error);
        res.status(500).send('Unable to accept complaint!');
    }
};

// Update Complaint Status
exports.updateComplaintStatus = async (req, res) => {
    try {
        const complaintId = req.params.id;
        const { status, repairNotes } = req.body;

        if (!mongoose.Types.ObjectId.isValid(complaintId)) {
            return res.status(400).send('Invalid complaint ID!');
        }

        if (
            typeof status !== 'string' ||
            (repairNotes !== undefined && typeof repairNotes !== 'string')
        ) {
            return res.status(400).send('Invalid input!');
        }

        const cleanNotes = (repairNotes || '').trim();

        if (cleanNotes.length > 2000) {
            return res.status(400).send('Repair notes are too long!');
        }

        // Find only complaints assigned to this technician
        const complaint = await Complaint.findOne({
            _id: complaintId,
            assignedTo: req.session.user.id
        });

        if (!complaint) {
            return res.status(404).send('Complaint not found!');
        }

        // Allow only valid status transitions
        const validTransition =
            (complaint.status === 'Assigned' && status === 'In Progress') ||
            (complaint.status === 'In Progress' && status === 'Resolved');

        if (!validTransition) {
            return res.status(400).send('Invalid status update!');
        }

        complaint.status = status;
        complaint.repairNotes = cleanNotes;

        await complaint.save();

        res.redirect('/technician/dashboard');

    } catch (error) {
        console.error('Update Complaint Error:', error);
        res.status(500).send('Unable to update complaint!');
    }
};
