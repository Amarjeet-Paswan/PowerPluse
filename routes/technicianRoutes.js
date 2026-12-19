const express = require('express');
const router = express.Router();

const { isAuth, isTechnician } = require('../middleware/authMiddleware');

const technicianController = require('../controllers/technicianController');

router.get(
    '/technician/dashboard',
    isAuth,
    isTechnician,
    technicianController.getDashboard
);

router.post(
    '/technician/accept-complaint/:id',
    isAuth,
    isTechnician,
    technicianController.acceptComplaint  
);

router.post(
    '/technician/update-complaint/:id',
    isAuth,
    isTechnician,
    technicianController.updateComplaintStatus
);

module.exports = router;