import express from 'express';
import dotenv from 'dotenv';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { dbConnect } from './dbConnect/dbConnect.js';
import { createServer } from 'http';
import { Server } from 'socket.io';
import routes from './routes/routes.js';
import Message from './models/message_model.js';
import Chat from './models/chat_model.js';
import User from './models/user_model.js';
import { v4 as uuidv4 } from 'uuid';
 
 
const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
  }
});

dotenv.config();
 
app.use(helmet());
app.use(morgan('common'));
app.use(cors());
app.use(cors({
  origin: "*",
  credentials: true
}));
app.use(express.json());
app.use('/', routes); 
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0'; // Listen on all network interfaces

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // Join a chat room
  socket.on('join_chat', (chatId) => {
    socket.join(chatId);
    console.log(`User ${socket.id} joined chat: ${chatId}`);
  });

  // Leave a chat room
  socket.on('leave_chat', (chatId) => {
    socket.leave(chatId);
    console.log(`User ${socket.id} left chat: ${chatId}`);
  });

  // Handle sending messages
  socket.on('send_message', async (data) => {
    try {
      const { chatId, senderId, content, imageUrl } = data;

      // Find the chat by chatId to get its MongoDB _id
      const chat = await Chat.findOne({ chatId: chatId });
      if (!chat) {
        socket.emit('message_error', { error: 'Chat not found' });
        return;
      }

      // Save message to database
      const newMessage = new Message({
        messageId: uuidv4(),
        sender: senderId,
        content,
        imageUrl: imageUrl || '',
        chat: chat._id // Use MongoDB _id for the chat reference
      });

      const savedMessage = await newMessage.save();

      // Update chat's last message
      await Chat.findByIdAndUpdate(chat._id, {
        $push: { messages: savedMessage._id },
        lastMessage: savedMessage._id
      });

      // Manually populate sender info since we're storing UIDs as strings
      const sender = await User.findOne({ uid: savedMessage.sender }, 'uid displayName profilePicture');
      const populatedMessage = {
        ...savedMessage.toJSON(),
        sender: sender ? {
          uid: sender.uid,
          displayName: sender.displayName,
          profilePicture: sender.profilePicture
        } : null
      };

      // Emit message to all users in the chat room
      io.to(chatId).emit('receive_message', populatedMessage);

    } catch (error) {
      console.error('Socket message error:', error);
      socket.emit('message_error', { error: 'Failed to send message' });
    }
  });

  // Handle typing indicators
  socket.on('typing_start', (data) => {
    console.log('Server: User started typing:', data);
    socket.to(data.chatId).emit('user_typing', {
      userId: data.userId,
      userName: data.userName
    });
  });

  socket.on('typing_stop', (data) => {
    console.log('Server: User stopped typing:', data);
    socket.to(data.chatId).emit('user_stop_typing', {
      userId: data.userId
    });
  });

  // Handle user online status
  socket.on('user_online', async (userId) => {
    try {
      await User.findOneAndUpdate({ uid: userId }, {
        isOnline: true,
        lastSeen: new Date()
      });
      socket.broadcast.emit('user_status_change', {
        userId,
        isOnline: true
      });
    } catch (error) {
      console.error('Update online status error:', error);
    }
  });

  socket.on('user_offline', async (userId) => {
    try {
      await User.findOneAndUpdate({ uid: userId }, {
        isOnline: false,
        lastSeen: new Date()
      });
      socket.broadcast.emit('user_status_change', {
        userId,
        isOnline: false
      });
    } catch (error) {
      console.error('Update offline status error:', error);
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Server is running on http://${HOST}:${PORT}`);
  console.log(`Local access: http://localhost:${PORT}`);
  dbConnect();
});
 
 

 
 