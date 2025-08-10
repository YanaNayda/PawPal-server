import mongoose from "mongoose";
import { Schema } from "mongoose";

const messageSchema = new Schema({

  messageId: { type: String, required: true, unique: true },  
  sender: { type: String, ref: 'User' }, // Changed to String for Firebase UID
  content: { type: String, required: true },
  imageUrl: { type: String, default: '' },
  timestamp: { type: Date, default: Date.now },
  chat: { type: Schema.Types.ObjectId, ref: 'Chat' },
  isRead: { type: Boolean, default: false },

});

// Remove _id and __v from all JSON responses
messageSchema.set('toJSON', {
  transform: function (doc, ret, options) {
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

const Message = mongoose.model('Message', messageSchema);
export default Message;