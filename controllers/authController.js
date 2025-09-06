const { UsersData } = require('../models/User');
const { sessionData } = require('../models/session');
const { categoryData } = require('../models/Category');
const { noteData } = require('../models/Note');
const bcrypt = require('bcrypt');
const crypto = require('crypto');


const registerPage = (req, res) => {
    res.render('auth/register', { 
        title: 'Register', 
        message: null, 
        currentUser: null, 
        token: null 
    });
};

const registerUser = async (req, res) => {
    try {
        const { username, password, email, firstName, lastName } = req.body;
        if (!email || !password || !username) {
            return res.render('auth/register', { 
                title: 'Register',
                message: "Missing required fields", 
                currentUser: null, 
                token: null 
            });
        }

        const existingUser = await UsersData.findOne({ $or: [{ username }, { email }] });
        if (existingUser) return res.render('auth/register', { 
            title: 'Register',
            message: "Username or email already exists", 
            currentUser: null, 
            token: null 
        });

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new UsersData({ username, email, password: hashedPassword, firstName, lastName });
        await newUser.save();

        return res.render('auth/login', { 
            title: 'Login',
            message: "Registered successfully, please login", 
            currentUser: null, 
            token: null 
        });

    } catch (err) {
        console.error('Register Error:', err);
        return res.render('auth/register', { 
            title: 'Register',
            message: "Server error", 
            currentUser: null, 
            token: null 
        });
    }
};

// ===== LOGIN (Step 1: Start) =====
const loginPage = (req, res) => {
    res.render('auth/login', { 
        title: 'Login',
        message: null, 
        currentUser: null, 
        token: null 
    });
};

const loginStartEJS = async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) return res.render('auth/login', { 
            title: 'Login',
            message: "Missing username or password", 
            currentUser: null, 
            token: null 
        });

        const user = await UsersData.findOne({ username });
        if (!user) return res.render('auth/login', { 
            title: 'Login',
            message: "User not found", 
            currentUser: null, 
            token: null 
        });

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) return res.render('auth/login', { 
            title: 'Login',
            message: "Wrong password", 
            currentUser: null, 
            token: null 
        });

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        user.otp = otp;
        user.otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 دقائق
        await user.save();

        console.log(`OTP for ${user.username}: ${otp}`);

        return res.render('auth/verify-otp', { 
            title: 'Verify OTP',
            username: user.username, 
            message: "OTP sent (check console)",
            currentUser: null, 
            token: null 
        });

    } catch (err) {
        console.error('Login Start Error:', err);
        return res.render('auth/login', { 
            title: 'Login',
            message: "Server error", 
            currentUser: null, 
            token: null 
        });
    }
};

// ===== LOGIN (Step 2: Verify OTP) =====
const loginVerifyEJS = async (req, res) => {
    try {
        const { username, otp } = req.body;
        const user = await UsersData.findOne({ username });
        if (!user) return res.render('auth/login', { title: 'Login', message: "User not found", currentUser: null });

        if (!user.otp || user.otp !== otp || user.otpExpiry < Date.now()) {
            return res.render('auth/verify-otp', { title: 'Verify OTP', username, message: "Invalid or expired OTP", currentUser: null });
        }

        user.otp = null;
        user.otpExpiry = null;
        await user.save();

        const token = crypto.randomBytes(32).toString('hex');
        await sessionData.create({ username: user.username, token, role: user.role });


        res.cookie('token', token, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 }); // 1 يوم

        const categories = await categoryData.find({ ownerUsername: user.username });
        const notes = await noteData.find({ ownerUsername: user.username });

        return res.render('pages/homepage', { title: 'Homepage',
            currentUser: user, 
            categories, notes,
            token: token || '',
             message: null
            });
    } catch (err) {
        console.error('Login Verify Error:', err);
        return res.render('auth/verify-otp', { title: 'Verify OTP', username: req.body.username, message: "Server error", currentUser: null });
    }
};


const logoutEJS = async (req, res) => {
    try {
        const token = req.cookies?.token;
        if (token) await sessionData.deleteOne({ token });
        res.clearCookie('token');
        return res.redirect('/auth/login');
    } catch (err) {
        console.error('Logout Error:', err);
        return res.redirect('/');
    }
};

const forgotPasswordPage = (req, res) => {
    res.render('auth/forgot-password', { 
        title: 'Forgot Password',
        message: null, 
        currentUser: null, 
        token: null 
    });
};

const forgotPasswordEJS = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.render('auth/forgot-password', { 
            title: 'Forgot Password',
            message: "Email required", 
            currentUser: null, 
            token: null 
        });

        const user = await UsersData.findOne({ email });
        if (!user) return res.render('auth/forgot-password', { 
            title: 'Forgot Password',
            message: "User not found", 
            currentUser: null, 
            token: null 
        });

        const resetToken = crypto.randomBytes(20).toString('hex');
        user.passwordResetToken = resetToken;
        user.passwordResetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000);
        await user.save();

        console.log(`Password reset token for ${user.email}: ${resetToken}`);

        return res.render('auth/reset-password', { 
            title: 'Reset Password',
            username: user.username, 
            token: resetToken, 
            message: "Check console for token", 
            currentUser: null 
        });

    } catch (err) {
        console.error('Forgot Password Error:', err);
        return res.render('auth/forgot-password', { 
            title: 'Forgot Password',
            message: "Server error", 
            currentUser: null, 
            token: null 
        });
    }
};

const resetPasswordEJS = async (req, res) => {
    try {
        const { token } = req.query;
        const { newPassword, confirmPassword } = req.body;

        if (!token) return res.render('auth/forgot-password', { 
            title: 'Forgot Password',
            message: "Token required", 
            currentUser: null, 
            token: null 
        });

        const user = await UsersData.findOne({ passwordResetToken: token });
        if (!user) return res.render('auth/forgot-password', { 
            title: 'Forgot Password',
            message: "User not found", 
            currentUser: null, 
            token: null 
        });

        if (!user.passwordResetTokenExpiry || user.passwordResetTokenExpiry < Date.now()) {
            return res.render('auth/forgot-password', { 
                title: 'Forgot Password',
                message: "Token expired", 
                currentUser: null, 
                token: null 
            });
        }

        if (!newPassword || !confirmPassword || newPassword !== confirmPassword) {
            return res.render('auth/reset-password', { 
                title: 'Reset Password',
                username: user.username, 
                token, 
                message: "Passwords do not match", 
                currentUser: null 
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        user.passwordResetToken = null;
        user.passwordResetTokenExpiry = null;
        await user.save();

        return res.render('auth/login', { 
            title: 'Login',
            message: "Password reset successfully, login now", 
            currentUser: null, 
            token: null 
        });

    } catch (err) {
        console.error('Reset Password Error:', err);
        return res.render('auth/forgot-password', { 
            title: 'Forgot Password',
            message: "Server error", 
            currentUser: null, 
            token: null 
        });
    }
};

module.exports = {
    registerPage,
    registerUser,
    loginPage,
    loginStartEJS,
    loginVerifyEJS,
    logoutEJS,
    forgotPasswordPage,
    forgotPasswordEJS,
    resetPasswordEJS
};
