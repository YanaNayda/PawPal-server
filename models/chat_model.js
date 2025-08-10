import mongoose from "mongoose";
import { Schema } from "mongoose";

const chatSchema = new Schema({
  chatId: { type: String, required: true, unique: true },  
  members: [{ type: String, ref: 'User' }],  // Store Firebase UID
  messages: [{ type: Schema.Types.ObjectId, ref: 'Message' }],
  lastMessage: { type: Schema.Types.ObjectId, ref: 'Message' },  
  createdAt: { type: Date, default: Date.now },
  admin: { type: String, ref: 'User' }, // Store Firebase UID
});

const Chat = mongoose.model('Chat', chatSchema);
export default Chat;