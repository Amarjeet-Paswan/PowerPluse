
const User = require('../models/User');
const bcrypt = require('bcryptjs');

// Show Profile
exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.session.user.id);

        if (!user) {
            return res.status(404).send('User not found!');
        }

        res.render('profile', { user });

    } catch (error) {
        console.error('Profile Error:', error);
        res.status(500).send('Unable to load profile!');
    }
};

// Update Profile
exports.updateProfile = async (req, res) => {
    try {
        const { name, building } = req.body;

        if (
            typeof name !== 'string' ||
            (building !== undefined && typeof building !== 'string')
        ) {
            return res.status(400).send('Invalid input!');
        }

        const trimmedName = name.trim();
        const trimmedBuilding = (building || '').trim();

        if (!trimmedName) {
            return res.status(400).send('Name is required!');
        }

        if (trimmedName.length > 80 || trimmedBuilding.length > 100) {
            return res.status(400).send('Input is too long!');
        }

        const user = await User.findByIdAndUpdate(
            req.session.user.id,
            {
                name: trimmedName,
                building: trimmedBuilding
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!user) {
            return res.status(404).send('User not found!');
        }

        req.session.user.name = user.name;

        req.session.save((error) => {
            if (error) {
                console.error('Session Save Error:', error);
                return res.status(500).send('Unable to update session!');
            }

            res.redirect('/profile');
        });

    } catch (error) {
        console.error('Update Profile Error:', error);
        res.status(500).send('Unable to update profile!');
    }
};

// Show Change Password Page
exports.getChangePassword = (req, res) => {
    res.render('change-password');
};

// Change Password
exports.postChangePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;

        if (
            typeof currentPassword !== 'string' ||
            typeof newPassword !== 'string' ||
            typeof confirmPassword !== 'string'
        ) {
            return res.status(400).send('Invalid password input!');
        }

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).send('All password fields are required!');
        }

        if (newPassword.length < 8) {
            return res.status(400).send(
                'New password must contain at least 8 characters!'
            );
        }

        if (Buffer.byteLength(newPassword, 'utf8') > 72) {
            return res.status(400).send('New password is too long!');
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).send('Passwords do not match!');
        }

        // Explicitly retrieve password despite select: false
        const user = await User.findById(
            req.session.user.id
        ).select('+password');

        if (!user) {
            return res.status(404).send('User not found!');
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isMatch) {
            return res.status(400).send('Current password is incorrect!');
        }

        user.password = await bcrypt.hash(newPassword, 12);

        await user.save();

        // Regenerate session ID after password change
        req.session.regenerate((error) => {
            if (error) {
                console.error('Session Regeneration Error:', error);
                return res.status(500).send(
                    'Password changed, but please log in again.'
                );
            }

            req.session.user = {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role
            };

            req.session.save((error) => {
                if (error) {
                    console.error('Session Save Error:', error);
                    return res.status(500).send(
                        'Password changed, but please log in again.'
                    );
                }

                res.send('Password changed successfully!');
            });
        });

    } catch (error) {
        console.error('Change Password Error:', error);
        res.status(500).send('Unable to change password!');
    }
};
