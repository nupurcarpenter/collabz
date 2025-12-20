const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
    getConversations,
    getMessages,
    sendMessage,
    markAsRead,
    markConversationAsRead,
    getUnreadCount,
    searchUsers
} = require('../controllers/messageController');

// All routes require authentication
router.use(protect);

// Get all conversations
router.get('/conversations', getConversations);

// Get messages in a conversation
router.get('/conversations/:conversationId/messages', getMessages);

// Send a message
router.post('/send', sendMessage);

// Mark message as read
router.put('/messages/:messageId/read', markAsRead);

// Mark all messages in conversation as read
router.put('/conversations/:conversationId/read', markConversationAsRead);

// Get unread count
router.get('/unread-count', getUnreadCount);

// Search users
router.get('/search-users', searchUsers);

module.exports = router;

