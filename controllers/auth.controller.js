const User = require('../models/User');
const NGO = require('../models/NGO');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const generateTokens = (userId, role) => {
    const accessToken = jwt.sign({ userId, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '15m' });
    const refreshToken = jwt.sign({ userId, role }, process.env.JWT_REFRESH_SECRET, { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' });
    return { accessToken, refreshToken };
};

exports.register = async (req, res) => {
    try {
        const { name, email, password, role, organizationName } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ success: false, message: 'Email already in use' });

        if (role === 'ngo' && !organizationName) {
            return res.status(400).json({ success: false, message: 'Organization name is required for NGOs' });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const user = new User({ name, email, passwordHash, role });
        await user.save();

        if (role === 'ngo') {
            const ngo = new NGO({ userId: user._id, organizationName });
            await ngo.save();
        }

        const { accessToken, refreshToken } = generateTokens(user._id, user.role);

        user.refreshToken = refreshToken;
        await user.save();

        res.status(201).json({
            success: true,
            data: { accessToken, refreshToken, user: { id: user._id, name: user.name, role: user.role } }
        });
    } catch (error) {
        console.error('[Auth Register Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

        if (!user.isActive) return res.status(403).json({ success: false, message: 'Account is deactivated' });

        const { accessToken, refreshToken } = generateTokens(user._id, user.role);

        user.refreshToken = refreshToken;
        await user.save();

        res.status(200).json({
            success: true,
            data: { accessToken, refreshToken, user: { id: user._id, name: user.name, role: user.role } }
        });
    } catch (error) {
        console.error('[Auth Login Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.refreshToken = async (req, res) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) return res.status(400).json({ success: false, message: 'Refresh token is required' });

        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        const user = await User.findById(decoded.userId);

        if (!user || user.refreshToken !== refreshToken) {
            return res.status(401).json({ success: false, message: 'Invalid refresh token' });
        }

        const tokens = generateTokens(user._id, user.role);
        
        user.refreshToken = tokens.refreshToken;
        await user.save();

        res.status(200).json({
            success: true,
            data: { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken }
        });
    } catch (error) {
        console.error('[Auth Refresh Error]', error);
        res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
    }
};

exports.logout = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId);
        if (user) {
            user.refreshToken = '';
            await user.save();
        }
        res.status(200).json({ success: true, message: 'Logged out successfully' });
    } catch (error) {
        console.error('[Auth Logout Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
