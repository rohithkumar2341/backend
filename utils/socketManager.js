const jwt = require('jsonwebtoken');
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const Notification = require('../models/Notification');

const userSocketMap = {}; // { userId: socketId }

let ioInstance;

const authenticateSocket = (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication error'));

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        socket.user = decoded;
        next();
    } catch (err) {
        next(new Error('Authentication error'));
    }
};

module.exports = (io) => {
    ioInstance = io;
    io.use(authenticateSocket);

    io.on('connection', (socket) => {
        const userId = socket.user.userId;
        userSocketMap[userId] = socket.id;
        
        // Every user joins a self-named room for targeted push events
        socket.join(userId);
        console.log(`User connected: ${userId} (Socket: ${socket.id})`);

        socket.on('send_message', async ({ conversationId, text }) => {
            try {
                // 1. Save Message to MongoDB
                const message = new Message({
                    conversationId,
                    senderId: userId,
                    text
                });
                await message.save();

                // 2. Update Conversation
                const conversation = await Conversation.findById(conversationId);
                if (!conversation) return;

                conversation.lastMessage = text;
                conversation.lastMessageAt = new Date();
                
                // Get other participant
                const recipientObjId = conversation.participants.find(p => p.toString() !== userId);
                const recipientId = recipientObjId.toString();

                const currentUnread = conversation.unreadCount.get(recipientId) || 0;
                conversation.unreadCount.set(recipientId, currentUnread + 1);
                
                await conversation.save();

                // 3. Emit message to recipient
                io.to(recipientId).emit('receive_message', {
                    _id: message._id,
                    conversationId,
                    senderId: userId,
                    text,
                    createdAt: message.createdAt
                });

                // 4. Send notification if they are offline (not in map)
                if (!userSocketMap[recipientId]) {
                    const notif = new Notification({
                        userId: recipientId,
                        type: 'new_message',
                        title: 'New Message',
                        body: `You received a new message`,
                        relatedId: conversationId
                    });
                    await notif.save();
                }
            } catch (err) {
                console.error('[Socket Send Message Error]', err);
            }
        });

        socket.on('typing', ({ conversationId }) => {
            // Find who else is in the conversation to send typing indicator to
            Conversation.findById(conversationId).then(convo => {
                if (convo) {
                    const recipientObjId = convo.participants.find(p => p.toString() !== userId);
                    if (recipientObjId) {
                        io.to(recipientObjId.toString()).emit('typing_indicator', { conversationId, userId });
                    }
                }
            });
        });

        socket.on('stop_typing', ({ conversationId }) => {
            Conversation.findById(conversationId).then(convo => {
                if (convo) {
                    const recipientObjId = convo.participants.find(p => p.toString() !== userId);
                    if (recipientObjId) {
                        io.to(recipientObjId.toString()).emit('stop_typing_indicator', { conversationId, userId });
                    }
                }
            });
        });

        socket.on('mark_read', async ({ conversationId }) => {
            try {
                await Message.updateMany(
                    { conversationId, senderId: { $ne: userId }, isRead: false },
                    { isRead: true, readAt: new Date() }
                );

                const conversation = await Conversation.findById(conversationId);
                if (conversation) {
                    conversation.unreadCount.set(userId, 0);
                    await conversation.save();
                }
            } catch (err) {
                console.error('[Socket Mark Read Error]', err);
            }
        });

        socket.on('disconnect', () => {
            delete userSocketMap[userId];
            console.log(`User disconnected: ${userId}`);
        });
    });
};

// Exporting utility for REST controllers to push notifications
module.exports.pushToUser = (io, userId, eventName, payload) => {
    io.to(userId).emit(eventName, payload);
};

module.exports.getIo = () => ioInstance;
