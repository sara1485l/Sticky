const { UsersData } = require('../models/User');
const bcrypt = require('bcrypt');
const { isLoggedIn } = require('../utils/authUtils');

const getProfile = async (req, res) => {
    try {
        const user = await isLoggedIn(req);
        if (!user) return res.redirect('/auth/login');

        res.render('pages/profile', { 
            currentUser: user, 
            message: null,
            messageType: null
        });
    } catch (err) {
        console.error('Get Profile Error:', err);
        res.status(500).send('Internal Server Error');
    }
};

const changePassword = async (req, res) => {
    try {
        const user = await isLoggedIn(req);
        if (!user) return res.redirect('/auth/login');

        const { oldPassword, newPassword, confirmPassword } = req.body;

        if (!oldPassword || !newPassword || !confirmPassword) {
            return res.render('pages/profile', { 
                currentUser: user, 
                message: "Missing required fields",
                messageType: "error"
            });
        }

        const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password);
        if (!isOldPasswordValid) {
            return res.render('pages/profile', { 
                currentUser: user, 
                message: "Old password is incorrect",
                messageType: "error"
            });
        }

        if (newPassword !== confirmPassword) {
            return res.render('pages/profile', { 
                currentUser: user, 
                message: "Passwords do not match",
                messageType: "error"
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        res.render('pages/profile', { 
            currentUser: user, 
            message: "Password updated successfully",
            messageType: "success"
        });
    } catch (err) {
        console.error('Change Password Error:', err);
        res.status(500).send('Internal Server Error');
    }
};

const changeName = async (req, res) => {
    try {
        const user = await isLoggedIn(req);
        if (!user) return res.redirect('/auth/login');

        const { firstName, lastName } = req.body;

        if (firstName) user.firstName = firstName;
        if (lastName) user.lastName = lastName;
        await user.save();

        res.render('pages/profile', { 
            currentUser: user, 
            message: "Name updated successfully",
            messageType: "success"
        });
    } catch (err) {
        console.error('Change Name Error:', err);
        res.status(500).send('Internal Server Error');
    }
};

const toggleOtp = async (req, res) => {
    try {
        const user = await isLoggedIn(req);
        if (!user) return res.redirect('/auth/login');

        const { enableOtp } = req.body;
        user.enableOtp = !!enableOtp;
        await user.save();

        res.render('pages/profile', { 
            currentUser: user, 
            message: "OTP settings updated successfully",
            messageType: "success"
        });
    } catch (err) {
        console.error('Toggle OTP Error:', err);
        res.status(500).send('Internal Server Error');
    }
};

module.exports = { getProfile, changePassword, changeName, toggleOtp };
