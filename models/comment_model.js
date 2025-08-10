import mongoose from "mongoose";
import { Schema } from "mongoose";

const commentSchema = new Schema({
  commentId: { type: String, required: true, unique: true },  
  postId: { type: String, required: true },
  author: { type: String, required: true },
  authorDisplayName: { type: String, default: 'No name' },  
  authorPhotoURL: { type: String, default: null },
  content: { type: String, required: true },  
  createdAt: { type: Date, default: Date.now },
});


const Comment = mongoose.model('Comment', commentSchema);

export default Comment