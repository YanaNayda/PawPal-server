import mongoose from "mongoose";
import { Schema } from "mongoose";


const postSchema = new Schema({
  postId: { type: String, required: true, unique: true },  
  author: { type: String, required: true },
  content: {type :String},
  imageUrl: {type :String},
  createdAt: { type: Date, default: Date.now },
  tags: { type: Array, default: [] },
   likes: [{ type: String }], 
  comments: [{ type: Schema.Types.ObjectId, ref: 'Comment' }],
  isDeleted: { type: Boolean, default: false },
});

// Add indexes for better query performance
postSchema.index({ isDeleted: 1, createdAt: -1 }); // For getAllPosts
postSchema.index({ author: 1, isDeleted: 1 }); // For getUserPosts
// Note: postId already has an index due to unique: true constraint
const Post = mongoose.model('Post', postSchema);
export default Post; 
 