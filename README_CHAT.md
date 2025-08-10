# PawPal Chat System Implementation

This document describes the Socket.IO-based chat system implementation for the PawPal social media app.

## Features Implemented

### Backend (Node.js + Socket.IO)
- ✅ Real-time messaging using Socket.IO
- ✅ Chat room management (join/leave)
- ✅ Typing indicators
- ✅ Online/offline status tracking
- ✅ Message persistence in MongoDB
- ✅ RESTful API endpoints for chat operations

### Frontend (React Native)
- ✅ Chat list screen with real-time updates
- ✅ Individual chat conversations using react-native-gifted-chat
- ✅ Real-time message sending/receiving
- ✅ Typing indicators
- ✅ Online status indicators
- ✅ Create new chat functionality

## Setup Instructions

### Server Setup

1. **Install Dependencies**
   ```bash
   cd "PawPal Server"
   npm install socket.io uuid
   ```

2. **Environment Variables**
   Make sure your `.env` file contains:
   ```
   DB_URL=your_mongodb_connection_string
   PORT=3000
   ```

3. **Start the Server**
   ```bash
   npm start
   ```

### Client Setup

1. **Install Dependencies**
   ```bash
   cd "PawPal Client"
   npm install socket.io-client react-native-gifted-chat
   ```

2. **Update API Base URL**
   In `services/chatApiService.js`, update the `API_BASE_URL` to match your server:
   ```javascript
   const API_BASE_URL = 'http://localhost:3000/api/v1';
   ```

3. **Update Socket URL**
   In `services/socketService.js`, update the socket connection URL:
   ```javascript
   this.socket = io('http://localhost:3000', {
   ```

## API Endpoints

### Chat Endpoints
- `POST /api/v1/chat/create` - Create a new chat
- `GET /api/v1/chat/user/:userId` - Get all chats for a user
- `GET /api/v1/chat/messages/:chatId` - Get messages for a chat
- `POST /api/v1/chat/send` - Send a message (HTTP fallback)
- `PUT /api/v1/chat/read` - Mark messages as read

### Socket.IO Events

#### Client to Server
- `join_chat` - Join a chat room
- `leave_chat` - Leave a chat room
- `send_message` - Send a message
- `typing_start` - Start typing indicator
- `typing_stop` - Stop typing indicator
- `user_online` - Set user as online
- `user_offline` - Set user as offline

#### Server to Client
- `receive_message` - Receive a new message
- `user_typing` - User started typing
- `user_stop_typing` - User stopped typing
- `user_status_change` - User online/offline status changed
- `message_error` - Message sending error

## Database Models

### Chat Model
```javascript
{
  chatId: String,
  members: [ObjectId], // User references
  messages: [ObjectId], // Message references
  lastMessage: ObjectId, // Last message reference
  createdAt: Date,
  admin: ObjectId // User reference
}
```

### Message Model
```javascript
{
  messageId: String,
  sender: ObjectId, // User reference
  content: String,
  imageUrl: String,
  timestamp: Date,
  chat: ObjectId, // Chat reference
  isRead: Boolean
}
```

## Usage Guide

### Creating a Chat
1. Navigate to the Chat screen
2. Tap the "+" button or "Create New Chat" button
3. Enter the user ID of the person you want to chat with
4. Tap "Create Chat"

### Sending Messages
1. Open a chat conversation
2. Type your message in the input field
3. Tap "Send" or press Enter
4. Messages are sent in real-time via Socket.IO

### Real-time Features
- **Typing Indicators**: Shows when someone is typing
- **Online Status**: Green dot indicates user is online
- **Real-time Messages**: Messages appear instantly
- **Read Receipts**: Messages are marked as read automatically

## Testing the Chat System

1. **Start the server** and ensure MongoDB is connected
2. **Start the React Native app**
3. **Create two test users** through the signup process
4. **Note the user IDs** from the CreateChat screen
5. **Create a chat** between the two users
6. **Send messages** and verify real-time functionality

## Troubleshooting

### Common Issues

1. **Socket Connection Failed**
   - Check if server is running on correct port
   - Verify network connectivity
   - Check CORS settings

2. **Messages Not Sending**
   - Verify MongoDB connection
   - Check user authentication
   - Ensure chat exists between users

3. **Real-time Updates Not Working**
   - Verify Socket.IO connection
   - Check event listeners are properly set up
   - Ensure proper room joining/leaving

### Debug Tips

1. **Server Logs**: Check console for Socket.IO connection logs
2. **Client Logs**: Use React Native debugger to check socket events
3. **Database**: Verify messages are being saved to MongoDB
4. **Network**: Use network inspector to check API calls

## Security Considerations

- Implement user authentication for Socket.IO connections
- Validate message content and length
- Rate limit message sending
- Sanitize user inputs
- Implement proper error handling

## Future Enhancements

- [ ] Image sharing in messages
- [ ] Voice messages
- [ ] Message reactions
- [ ] Group chats
- [ ] Message encryption
- [ ] Push notifications
- [ ] Message search functionality
- [ ] Message deletion/editing 