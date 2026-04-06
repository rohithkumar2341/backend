const User = require('../models/User');

exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).select('-passwordHash -refreshToken');
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        
        res.status(200).json({ success: true, data: user });
    } catch (error) {
        console.error('[User GetMe Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.updateMe = async (req, res) => {
    try {
        const { name, bio, skills, location } = req.body;
        
        const updateData = {};
        if (name) updateData.name = name;
        if (bio) updateData.bio = bio;
        if (skills && Array.isArray(skills)) updateData.skills = skills;
        if (location) updateData.location = location;

        const updatedUser = await User.findByIdAndUpdate(
            req.user.userId,
            { $set: updateData },
            { new: true, runValidators: true }
        ).select('-passwordHash -refreshToken');

        res.status(200).json({ success: true, data: updatedUser });
    } catch (error) {
        console.error('[User UpdateMe Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.uploadPhoto = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No image file provided' });
        }
        
        // Mock upload url since we are mocking cloudinary
        const mockUrl = `https://mock-image-server.com/profile_${req.user.userId}.jpg`;
        
        const updatedUser = await User.findByIdAndUpdate(
            req.user.userId,
            { profilePhoto: mockUrl },
            { new: true }
        ).select('-passwordHash -refreshToken');

        res.status(200).json({ success: true, data: updatedUser, message: 'Photo uploaded successfully' });
    } catch (error) {
        console.error('[User UploadPhoto Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.userId).select('-passwordHash -refreshToken');
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        
        res.status(200).json({ success: true, data: user });
    } catch (error) {
        console.error('[User GetProfile Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.followNGO = async (req, res) => {
    try {
        if (req.user.role !== 'volunteer') {
            return res.status(403).json({ success: false, message: 'Only volunteers can follow NGOs' });
        }

        const user = await User.findByIdAndUpdate(
            req.user.userId,
            { $addToSet: { followedNGOs: req.params.ngoId } },
            { new: true }
        ).select('-passwordHash -refreshToken');

        res.status(200).json({ success: true, data: user, message: 'NGO followed successfully' });
    } catch (error) {
        console.error('[User FollowNGO Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.unfollowNGO = async (req, res) => {
    try {
        if (req.user.role !== 'volunteer') {
            return res.status(403).json({ success: false, message: 'Only volunteers can unfollow NGOs' });
        }

        const user = await User.findByIdAndUpdate(
            req.user.userId,
            { $pull: { followedNGOs: req.params.ngoId } },
            { new: true }
        ).select('-passwordHash -refreshToken');

        res.status(200).json({ success: true, data: user, message: 'NGO unfollowed successfully' });
    } catch (error) {
        console.error('[User UnfollowNGO Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
