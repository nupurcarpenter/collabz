const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const User = require('../models/User');

// Get all conversations for a user
exports.getConversations = async (req, res) => {
    try {
        const conversations = await Conversation.find({
            participants: req.user._id
        })
        .populate('participants', 'name email role')
        .populate('lastMessage')
        .sort({ updatedAt: -1 });

        res.status(200).json({
            success: true,
            conversations
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching conversations',
            error: error.message
        });
    }
};

// Get messages in a conversation
exports.getMessages = async (req, res) => {
    try {
        const { conversationId } = req.params;
        const { page = 1, limit = 50 } = req.query;

        const conversation = await Conversation.findById(conversationId);
        
        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: 'Conversation not found'
            });
        }

        // Check if user is a participant
        if (!conversation.participants.includes(req.user._id)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        const messages = await Message.find({ conversation: conversationId })
            .populate('sender', 'name email role')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await Message.countDocuments({ conversation: conversationId });

        res.status(200).json({
            success: true,
            messages: messages.reverse(),
            totalPages: Math.ceil(count / limit),
            currentPage: page
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching messages',
            error: error.message
        });
    }
};

// Send a message
exports.sendMessage = async (req, res) => {
    try {
        const { conversationId, content, recipientId } = req.body;

        let conversation;

        // If conversationId provided, use it
        if (conversationId) {
            conversation = await Conversation.findById(conversationId);
            
            if (!conversation) {
                return res.status(404).json({
                    success: false,
                    message: 'Conversation not found'
                });
            }

            // Check if user is a participant
            if (!conversation.participants.includes(req.user._id)) {
                return res.status(403).json({
                    success: false,
                    message: 'Access denied'
                });
            }
        } else if (recipientId) {
            // Create new conversation or find existing one
            conversation = await Conversation.findOne({
                participants: { $all: [req.user._id, recipientId] }
            });

            if (!conversation) {
                conversation = await Conversation.create({
                    participants: [req.user._id, recipientId]
                });
            }
        } else {
            return res.status(400).json({
                success: false,
                message: 'Either conversationId or recipientId is required'
            });
        }

        // Create message
        const message = await Message.create({
            conversation: conversation._id,
            sender: req.user._id,
            content,
            readBy: [req.user._id]
        });

        // Update conversation
        conversation.lastMessage = message._id;
        await conversation.save();

        const populatedMessage = await Message.findById(message._id)
            .populate('sender', 'name email role');

        res.status(201).json({
            success: true,
            message: populatedMessage,
            conversationId: conversation._id
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error sending message',
            error: error.message
        });
    }
};

// Mark message as read
exports.markAsRead = async (req, res) => {
    try {
        const { messageId } = req.params;

        const message = await Message.findById(messageId);
        
        if (!message) {
            return res.status(404).json({
                success: false,
                message: 'Message not found'
            });
        }

        if (!message.readBy.includes(req.user._id)) {
            message.readBy.push(req.user._id);
            await message.save();
        }

        res.status(200).json({
            success: true,
            message: 'Message marked as read'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error marking message as read',
            error: error.message
        });
    }
};

// Mark all messages in conversation as read
exports.markConversationAsRead = async (req, res) => {
    try {
        const { conversationId } = req.params;

        await Message.updateMany(
            {
                conversation: conversationId,
                readBy: { $ne: req.user._id }
            },
            {
                $push: { readBy: req.user._id }
            }
        );

        res.status(200).json({
            success: true,
            message: 'All messages marked as read'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error marking messages as read',
            error: error.message
        });
    }
};

// Get unread message count
exports.getUnreadCount = async (req, res) => {
    try {
        const conversations = await Conversation.find({
            participants: req.user._id
        });

        let unreadCount = 0;

        for (let conv of conversations) {
            const count = await Message.countDocuments({
                conversation: conv._id,
                sender: { $ne: req.user._id },
                readBy: { $ne: req.user._id }
            });
            unreadCount += count;
        }

        res.status(200).json({
            success: true,
            unreadCount
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching unread count',
            error: error.message
        });
    }
};

// Search users to start conversation
exports.searchUsers = async (req, res) => {
    try {
        const { query } = req.query;

        const users = await User.find({
            _id: { $ne: req.user._id },
            $or: [
                { name: { $regex: query, $options: 'i' } },
                { email: { $regex: query, $options: 'i' } }
            ]
        }).select('name email role').limit(10);

        res.status(200).json({
            success: true,
            users
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error searching users',
            error: error.message
        });
    }
};

