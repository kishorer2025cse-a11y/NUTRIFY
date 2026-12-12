const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userSchema');

const Register = async (req, res) => {
    const { name, Age, email, password, height, weight } = req.body;
    if (!name || !Age || !email || !password || !height || !weight) {
        return res.status(400).json({ message: 'name, Age, email, password, height and weight are required' });
    }
    try {
        const normalizedEmail = String(email).trim().toLowerCase();
        const existing = await userModel.findOne({ email: normalizedEmail });
        if (existing) {
            return res.status(409).json({ message: 'email already registered' });
        }
        const hash = await bcrypt.hash(password, 10);
        // Always assign "user" role on public registration; never trust client-supplied role
        await userModel.create({
            name,
            Age,
            email: normalizedEmail,
            password: hash,
            height,
            weight,
            role: 'user',
            mustChangePassword: false
        });
        return res.status(201).json({ message: 'user created successfully' });
    }
    catch (err) {
        if (err?.code === 11000) {
            return res.status(409).json({ message: 'email already registered' });
        }
        if (err?.name === 'ValidationError') {
            return res.status(400).json({ message: 'invalid registration data', errors: err.errors });
        }
        console.error('Registration failed:', err);
        return res.status(500).json({ message: 'registration failed' });
    }
};

const Login = async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: 'email and password are required' });
    }
    try {
        const data = await userModel.findOne({ email: String(email).trim().toLowerCase() });
        if (!data) {
            return res.status(401).json({ message: 'invalid email or password' });
        }
        const success = await bcrypt.compare(password, data.password);
        if (!success) {
            return res.status(401).json({ message: 'invalid email or password' });
        }
        const secret = process.env.JWT_SECRET || process.env.secret_Key;
        if (!secret) {
            console.error('JWT secret is not configured');
            return res.status(500).json({ message: 'server configuration error' });
        }
        const token = jwt.sign(
            { id: String(data._id), role: data.role, email: data.email },
            secret,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );
        return res.status(200).json({
            message: 'user login successfully',
            token,
            user: {
                _id: String(data._id),
                name: data.name,
                email: data.email,
                role: data.role,
                mustChangePassword: Boolean(data.mustChangePassword)
            }
        });
    }
    catch (err) {
        console.error('Login failed:', err);
        return res.status(500).json({ message: 'login failed' });
    }
};

const ChangePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: 'currentPassword and newPassword are required' });
    }
    if (String(newPassword).length < 8) {
        return res.status(400).json({ message: 'new password must be at least 8 characters' });
    }
    if (currentPassword === newPassword) {
        return res.status(400).json({ message: 'new password must be different from current password' });
    }
    try {
        const user = await userModel.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'user not found' });
        }
        const matches = await bcrypt.compare(currentPassword, user.password);
        if (!matches) {
            return res.status(401).json({ message: 'current password is incorrect' });
        }
        user.password = await bcrypt.hash(newPassword, 10);
        user.mustChangePassword = false;
        await user.save();
        return res.status(200).json({ message: 'password updated successfully' });
    }
    catch (err) {
        console.error('Password change failed:', err);
        return res.status(500).json({ message: 'failed to update password' });
    }
};

module.exports = { Login, Register, ChangePassword };
