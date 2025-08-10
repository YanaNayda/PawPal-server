import express from 'express';
import { 
  createChat, 
  createGroupChat,
  getUserChats, 
  getChatMessages, 
  sendMessage, 
  markMessagesAsRead,
  addParticipantToChat,
  leaveChat
} from '../controllers/chat_controller.js';

const router = express.Router();

// Create a new chat
router.post('/create', createChat);

// Create a group chat
router.post('/create-group', createGroupChat);

// Get all chats for a user
router.get('/user/:userId', getUserChats);

// Get messages for a specific chat
router.get('/messages/:chatId', getChatMessages);

// Send a message
router.post('/send', sendMessage);

// Mark messages as read
router.put('/read', markMessagesAsRead);

// Add participant to chat
router.post('/add-participant', addParticipantToChat);

// Leave chat
router.post('/leave', leaveChat);

export default router; 