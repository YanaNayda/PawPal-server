import Chat from '../models/chat_model.js';
import Message from '../models/message_model.js';
import User from '../models/user_model.js';
import { v4 as uuidv4 } from 'uuid';

// Create a new chat between two users (using Firebase UID)
export const createChat = async (req, res) => {
  try {
    const { userId1, userId2 } = req.body;

    // Check if users exist
    const user1 = await User.findOne({ uid: userId1 });
    const user2 = await User.findOne({ uid: userId2 });
    if (!user1 || !user2) {
      return res.status(404).json({ message: 'One or both users not found' });
    }

    // Check if chat already exists between these users (by UID)
    const existingChat = await Chat.findOne({
      members: { $all: [userId1, userId2] }
    });

    if (existingChat) {
      return res.status(200).json({
        message: "Chat already exists",
        chat: existingChat
      });
    }

    const newChat = new Chat({
      chatId: uuidv4(),
      members: [userId1, userId2],
      messages: [],
      admin: userId1
    });

    const savedChat = await newChat.save();

    // Optionally update both users' chat arrays (if you want to keep track)
    await User.findOneAndUpdate({ uid: userId1 }, { $push: { chats: savedChat._id } });
    await User.findOneAndUpdate({ uid: userId2 }, { $push: { chats: savedChat._id } });

    res.status(201).json({
      message: "Chat created successfully",
      chat: savedChat
    });

  } catch (error) {
    console.error('Create chat error:', error);
    res.status(500).json({
      message: "Failed to create chat",
      error: error.message
    });
  }
};

// Create a group chat with multiple users
export const createGroupChat = async (req, res) => {
  try {
    const { userIds, chatName, adminId } = req.body;

    if (!userIds || userIds.length < 2) {
      return res.status(400).json({ message: 'At least 2 users are required for a group chat' });
    }

    // Check if all users exist
    const users = await User.find({ uid: { $in: userIds } });
    if (users.length !== userIds.length) {
      return res.status(404).json({ message: 'One or more users not found' });
    }

    const newChat = new Chat({
      chatId: uuidv4(),
      members: userIds,
      messages: [],
      admin: adminId || userIds[0],
      chatName: chatName || `Group Chat (${userIds.length} members)`
    });

    const savedChat = await newChat.save();

    // Update all users' chat arrays
    for (const userId of userIds) {
      await User.findOneAndUpdate({ uid: userId }, { $push: { chats: savedChat._id } });
    }

    res.status(201).json({
      message: "Group chat created successfully",
      chat: savedChat
    });

  } catch (error) {
    console.error('Create group chat error:', error);
    res.status(500).json({
      message: "Failed to create group chat",
      error: error.message
    });
  }
};

// Get all chats for a user (by UID)
export const getUserChats = async (req, res) => {
  try {
    const { userId } = req.params; // userId is the Firebase UID
    console.log('Fetching chats for user UID:', userId);

    const chats = await Chat.find({
      members: { $in: [userId] }
    })
    .populate('lastMessage')
    .populate('messages')
    .sort({ updatedAt: -1 });

    // Manually populate member details for each chat
    const chatsWithMemberDetails = await Promise.all(
      chats.map(async (chat) => {
        const memberDetails = await Promise.all(
          chat.members.map(async (memberUid) => {
            const user = await User.findOne({ uid: memberUid }, 'uid displayName profilePicture');
            return user ? {
              uid: user.uid,
              displayName: user.displayName,
              profilePicture: user.profilePicture
            } : null;
          })
        );

        return {
          ...chat.toJSON(),
          members: memberDetails.filter(member => member !== null)
        };
      })
    );

    console.log('Returning chats for user', userId, chatsWithMemberDetails);
    res.status(200).json({
      message: "Chats retrieved successfully",
      chats: chatsWithMemberDetails || []
    });

  } catch (error) {
    console.error('Get user chats error:', error);
    res.status(500).json({
      message: "Failed to get user chats",
      error: error.message,
      chats: []
    });
  }
};

// Get messages for a specific chat
export const getChatMessages = async (req, res) => {
  try {
    const { chatId } = req.params;

    // Find the chat by chatId to get its MongoDB _id
    const chat = await Chat.findOne({ chatId: chatId });
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    const messages = await Message.find({ chat: chat._id })
      .sort({ timestamp: 1 });

    // Manually populate sender info since we're storing UIDs as strings
    const messagesWithSenderInfo = await Promise.all(
      messages.map(async (message) => {
        const sender = await User.findOne({ uid: message.sender }, 'uid displayName profilePicture');
        return {
          ...message.toJSON(),
          sender: sender ? {
            uid: sender.uid,
            displayName: sender.displayName,
            profilePicture: sender.profilePicture
          } : null
        };
      })
    );

    res.status(200).json({
      message: "Messages retrieved successfully",
      messages: messagesWithSenderInfo
    });

  } catch (error) {
    console.error('Get chat messages error:', error);
    res.status(500).json({
      message: "Failed to get chat messages",
      error: error.message
    });
  }
};

// Send a message
export const sendMessage = async (req, res) => {
  try {
    const { chatId, senderId, content, imageUrl } = req.body;

    // Verify the sender exists
    const sender = await User.findOne({ uid: senderId });
    if (!sender) {
      return res.status(404).json({ message: "Sender not found" });
    }

    // Find the chat by chatId to get its MongoDB _id
    const chat = await Chat.findOne({ chatId: chatId });
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    const newMessage = new Message({
      messageId: uuidv4(),
      sender: senderId, // Store Firebase UID directly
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

    // Manually populate sender info for response
    const populatedMessage = {
      ...savedMessage.toJSON(),
      sender: sender ? {
        uid: sender.uid,
        displayName: sender.displayName,
        profilePicture: sender.profilePicture
      } : null
    };

    res.status(201).json({
      message: "Message sent successfully",
      message: populatedMessage
    });

  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      message: "Failed to send message",
      error: error.message
    });
  }
};

// Mark messages as read
export const markMessagesAsRead = async (req, res) => {
  try {
    const { chatId, userId } = req.body;

    // Find the chat by chatId to get its MongoDB _id
    const chat = await Chat.findOne({ chatId: chatId });
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    await Message.updateMany(
      { 
        chat: chat._id, // Use MongoDB _id for the chat reference
        sender: { $ne: userId },
        isRead: false 
      },
      { isRead: true }
    );

    res.status(200).json({
      message: "Messages marked as read"
    });

  } catch (error) {
    console.error('Mark messages as read error:', error);
    res.status(500).json({
      message: "Failed to mark messages as read",
      error: error.message
    });
  }
};

// Add participant to chat
export const addParticipantToChat = async (req, res) => {
  try {
    const { chatId, userId } = req.body;

    // Find the chat by chatId
    const chat = await Chat.findOne({ chatId: chatId });
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    // Check if user exists
    const user = await User.findOne({ uid: userId });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if user is already in the chat
    if (chat.members.includes(userId)) {
      return res.status(400).json({ message: "User is already a member of this chat" });
    }

    // Add user to chat members
    chat.members.push(userId);
    await chat.save();

    // Update user's chat list
    await User.findOneAndUpdate({ uid: userId }, { $push: { chats: chat._id } });

    res.status(200).json({
      message: "Participant added successfully",
      chat: chat
    });

  } catch (error) {
    console.error('Add participant error:', error);
    res.status(500).json({
      message: "Failed to add participant",
      error: error.message
    });
  }
};

// Leave chat
export const leaveChat = async (req, res) => {
  try {
    const { chatId, userId } = req.body;

    // Find the chat by chatId
    const chat = await Chat.findOne({ chatId: chatId });
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    // Check if user is in the chat
    if (!chat.members.includes(userId)) {
      return res.status(400).json({ message: "User is not a member of this chat" });
    }

    // Remove user from chat members
    chat.members = chat.members.filter(member => member !== userId);
    await chat.save();

    // Remove chat from user's chat list
    await User.findOneAndUpdate({ uid: userId }, { $pull: { chats: chat._id } });

    // If no members left, delete the chat
    if (chat.members.length === 0) {
      await Chat.findByIdAndDelete(chat._id);
      // Also delete all messages in this chat
      await Message.deleteMany({ chat: chat._id });
      
      res.status(200).json({
        message: "Chat deleted (no members left)",
        chatDeleted: true
      });
    } else {
      // If admin left, assign admin to the first remaining member
      if (chat.admin === userId) {
        chat.admin = chat.members[0];
        await chat.save();
      }

      res.status(200).json({
        message: "Left chat successfully",
        chat: chat
      });
    }

  } catch (error) {
    console.error('Leave chat error:', error);
    res.status(500).json({
      message: "Failed to leave chat",
      error: error.message
    });
  }
}; 