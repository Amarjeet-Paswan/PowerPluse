const express = require('express');
const router = express.Router();

const {
    isAuth,
    isStudent
} = require('../middleware/authMiddleware');

router.get(
    '/student/dashboard',
    isAuth,
    isStudent,
    (req, res) => {
        res.render('student/dashboard', {
            user: req.session.user
        });
    }
);

module.exports = router;