const express = require('express');
const router = express.Router();

const { isAuth } = require('../middleware/authMiddleware');
const profileController = require('../controllers/profileController');

router.get('/profile', isAuth, profileController.getProfile);

router.post('/profile', isAuth, profileController.updateProfile);
router.get(
    '/change-password',
    isAuth,
    profileController.getChangePassword
);

router.post(
    '/change-password',
    isAuth,
    profileController.postChangePassword
);

module.exports = router;
