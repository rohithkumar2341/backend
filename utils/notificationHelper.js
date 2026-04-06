const Notification = require('../models/Notification');
const socketManager = require('./socketManager');

const pushNotification = async (userId, type, title, body, relatedId = null) => {
    try {
        const notification = new Notification({
            userId,
            type,
            title,
            body,
            relatedId
        });
        await notification.save();

        const io = socketManager.getIo ? socketManager.getIo() : null;
        if (io) {
            socketManager.pushToUser(io, userId.toString(), 'notification_push', {
                type,
                title,
                body,
                relatedId
            });
        }
        
        return notification;
    } catch (error) {
        console.error('[Notification Helper Error]', error);
    }
};

module.exports = {
    pushNotification
};
