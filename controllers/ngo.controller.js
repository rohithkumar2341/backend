const NGO = require('../models/NGO');

exports.getNGO = async (req, res) => {
    try {
        const ngo = await NGO.findById(req.params.ngoId).populate('userId', 'name email profilePhoto');
        if (!ngo) return res.status(404).json({ success: false, message: 'NGO not found' });
        
        res.status(200).json({ success: true, data: ngo });
    } catch (error) {
        console.error('[NGO GetNGO Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.updateMe = async (req, res) => {
    try {
        const { organizationName, description, website, category, location } = req.body;
        
        const updateData = {};
        if (organizationName) updateData.organizationName = organizationName;
        if (description) updateData.description = description;
        if (website) updateData.website = website;
        if (category) updateData.category = category;
        if (location) updateData.location = location;

        const updatedNGO = await NGO.findOneAndUpdate(
            { userId: req.user.userId },
            { $set: updateData },
            { new: true, runValidators: true }
        );

        if (!updatedNGO) {
            return res.status(404).json({ success: false, message: 'NGO profile not found for this user' });
        }

        res.status(200).json({ success: true, data: updatedNGO });
    } catch (error) {
        console.error('[NGO UpdateMe Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.uploadLogo = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No image file provided' });
        }
        
        // Mock upload url since we are mocking cloudinary
        const mockUrl = `https://mock-image-server.com/ngo_logo_${req.user.userId}.jpg`;
        
        const updatedNGO = await NGO.findOneAndUpdate(
            { userId: req.user.userId },
            { logo: mockUrl },
            { new: true }
        );

        res.status(200).json({ success: true, data: updatedNGO, message: 'Logo uploaded successfully' });
    } catch (error) {
        console.error('[NGO UploadLogo Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
