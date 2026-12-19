
const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    category: {
        type: String,
        required: true,
        enum: ['Fan', 'Light', 'Switch', 'Socket', 'Wiring', 'Other']
    },

    building: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    room: {
        type: String,
        required: true,
        trim: true,
        maxlength: 30
    },

    priority: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Urgent'],
        default: 'Medium'
    },

    description: {
        type: String,
        required: true,
        trim: true,
        maxlength: 2000
    },

    status: {
        type: String,
        enum: ['Pending', 'Assigned', 'In Progress', 'Resolved'],
        default: 'Pending'
    },

    repairNotes: {
        type: String,
        default: '',
        trim: true,
        maxlength: 2000
    },

    reportedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Complaint', complaintSchema);
