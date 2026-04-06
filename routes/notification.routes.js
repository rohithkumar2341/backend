const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller');
const auth = require('../middleware/auth.middleware');

router.get('/', auth, notificationController.getNotifications);
router.get('/unread-count', auth, notificationController.getUnreadCount);
router.put('/read-all', auth, notificationController.markAllAsRead);
router.put('/:notifId/read', auth, notificationController.markAsRead);
router.delete('/:notifId', auth, notificationController.deleteNotification);

module.exports = router;
