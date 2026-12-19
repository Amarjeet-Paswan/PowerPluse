
const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const { isGuest, isAuth } = require('../middleware/authMiddleware');

// Registration
router.get('/register', isGuest, authController.getRegister);
router.post('/register', isGuest, authController.postRegister);

// Login
router.get('/login', isGuest, authController.getLogin);
router.post('/login', isGuest, authController.postLogin);

// Logout
router.post('/logout', isAuth, authController.logout);

module.exports = router;
