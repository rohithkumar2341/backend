const express = require('express');
const router = express.Router();
const messageController = require('../controllers/message.controller');
const auth = require('../middleware/auth.middleware');

router.get('/conversations', auth, messageController.getConversations);
router.post('/conversations', auth, messageController.startOrGetConversation);
router.get('/conversations/:convId', auth, messageController.getMessages);
router.put('/conversations/:convId/read', auth, messageController.markAsRead);

module.exports = router;
