const Notification = require('../models/Notification');

exports.getNotifications = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const notifications = await Notification.find({ userId: req.user.userId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.status(200).json({ success: true, data: notifications });
    } catch (error) {
        console.error('[Notification Get Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getUnreadCount = async (req, res) => {
    try {
        const count = await Notification.countDocuments({ userId: req.user.userId, isRead: false });
        res.status(200).json({ success: true, count });
    } catch (error) {
        console.error('[Notification Count Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.markAsRead = async (req, res) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            { _id: req.params.notifId, userId: req.user.userId },
            { isRead: true },
            { new: true }
        );

        if (!notification) return res.status(404).json({ success: false, message: 'Notification not found' });
        
        res.status(200).json({ success: true, data: notification });
    } catch (error) {
        console.error('[Notification Mark Read Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.markAllAsRead = async (req, res) => {
    try {
        await Notification.updateMany(
            { userId: req.user.userId, isRead: false },
            { isRead: true }
        );
        res.status(200).json({ success: true, message: 'All notifications marked as read' });
    } catch (error) {
        console.error('[Notification Mark All Read Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.deleteNotification = async (req, res) => {
    try {
        const deleted = await Notification.findOneAndDelete({ _id: req.params.notifId, userId: req.user.userId });
        if (!deleted) return res.status(404).json({ success: false, message: 'Notification not found' });

        res.status(200).json({ success: true, message: 'Notification deleted' });
    } catch (error) {
        console.error('[Notification Delete Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
