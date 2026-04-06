const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const User = require('../models/User');

exports.getConversations = async (req, res) => {
    try {
        const conversations = await Conversation.find({ participants: req.user.userId })
            .populate('participants', 'name email profilePhoto role')
            .sort({ lastMessageAt: -1 });

        // Map to format response (hide current user from participants array)
        const formatConvos = conversations.map(c => {
            const otherParticipant = c.participants.find(p => p._id.toString() !== req.user.userId);
            return {
                _id: c._id,
                otherParticipant,
                lastMessage: c.lastMessage,
                lastMessageAt: c.lastMessageAt,
                unreadCount: c.unreadCount.get(req.user.userId) || 0
            };
        });

        res.status(200).json({ success: true, data: formatConvos });
    } catch (error) {
        console.error('[Message Get Conversations Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getMessages = async (req, res) => {
    try {
        const conversation = await Conversation.findById(req.params.convId);
        
        if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found' });
        
        // Ensure user is part of the conversation
        if (!conversation.participants.includes(req.user.userId)) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 30;
        const skip = (page - 1) * limit;

        const messages = await Message.find({ conversationId: req.params.convId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.status(200).json({ success: true, data: messages.reverse() });
    } catch (error) {
        console.error('[Message Get Messages Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.startOrGetConversation = async (req, res) => {
    try {
        const { recipientId } = req.body;
        if (!recipientId || recipientId === req.user.userId) {
            return res.status(400).json({ success: false, message: 'Valid recipient ID is required' });
        }

        // Check if user exists
        const recipient = await User.findById(recipientId);
        if (!recipient) return res.status(404).json({ success: false, message: 'Recipient not found' });

        // Find existing conversation
        let conversation = await Conversation.findOne({
            participants: { $all: [req.user.userId, recipientId] }
        }).populate('participants', 'name email profilePhoto role');

        // Create if doesn't exist
        if (!conversation) {
            conversation = new Conversation({
                participants: [req.user.userId, recipientId],
                unreadCount: { [req.user.userId]: 0, [recipientId]: 0 }
            });
            await conversation.save();
            await conversation.populate('participants', 'name email profilePhoto role');
        }

        const otherParticipant = conversation.participants.find(p => p._id.toString() !== req.user.userId);
        
        res.status(200).json({ 
            success: true, 
            data: {
                _id: conversation._id,
                otherParticipant,
                lastMessage: conversation.lastMessage,
                lastMessageAt: conversation.lastMessageAt,
                unreadCount: conversation.unreadCount.get(req.user.userId) || 0
            } 
        });
    } catch (error) {
        console.error('[Message Start Conversation Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.markAsRead = async (req, res) => {
    try {
        const conversation = await Conversation.findById(req.params.convId);
        if (!conversation || !conversation.participants.includes(req.user.userId)) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        await Message.updateMany(
            { conversationId: req.params.convId, senderId: { $ne: req.user.userId }, isRead: false },
            { isRead: true, readAt: new Date() }
        );

        conversation.unreadCount.set(req.user.userId, 0);
        await conversation.save();

        res.status(200).json({ success: true, message: 'Messages marked as read' });
    } catch (error) {
        console.error('[Message Mark Read Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
