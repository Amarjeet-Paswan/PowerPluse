
const express = require('express');
const router = express.Router();

const complaintController = require('../controllers/complaintController');

const {
  isAuth,
  isStudent
} = require('../middleware/authMiddleware');

// Display complaint form
router.get(
    '/student/report-fault',
    isAuth,
    isStudent,
    complaintController.getReportFault
);

// Submit complaint
router.post(
    '/student/report-fault',
    isAuth,
    isStudent,
    complaintController.postReportFault
);

router.get(
    '/student/my-complaints',
    isAuth,
    isStudent,
    complaintController.getMyComplaints
);
module.exports = router;
