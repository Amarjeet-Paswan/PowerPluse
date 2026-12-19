const express = require('express');
const router = express.Router();

const { isAuth, isAdmin } = require('../middleware/authMiddleware');

const adminController = require('../controllers/adminController');

// Admin Dashboard
router.get(
    '/admin/dashboard',
    isAuth,
    isAdmin,
    adminController.getDashboard
);

// View All Complaints
router.get(
    '/admin/complaints',
    isAuth,
    isAdmin,
    adminController.getAllComplaints
);

// Assign Complaint
router.post(
    '/admin/assign-complaint/:id',
    isAuth,
    isAdmin,
    adminController.assignComplaint
);

// View Energy Readings
router.get(
    '/admin/energy-readings',
    isAuth,
    isAdmin,
    adminController.getEnergyReadings
);

// Add Energy Reading
router.post(
    '/admin/energy-readings',
    isAuth,
    isAdmin,
    adminController.postEnergyReading
);

module.exports = router;
