import mongoose from "mongoose";
import { Schema } from "mongoose";


const userSchema = new Schema({
  uid: { type: String, required: true, unique: true   },
  email: { type: String, required: true },
  displayName: { type: String, required: true, min :3 , max: 20  },
  profilePicture: { type: String, required: false },
  phoneNumber: { type: String, required: false },
  createdAt: { type: Date, default: Date.now , required: false },

  bio: { type: String, default: '' , required: false },

  followers: [{ type: String, default: [] }],
  followings: [{ type: String, default: [] }],

  friends: [{ type: String, default: [] }],
  friendsCount: { type: Number, default: 0 },
  friendRequestsSent: [{ type: String, default: [] }],
  friendRequestsReceived: [{ type: String, default: [] }],

  userPost: [{ type: Schema.Types.ObjectId, ref: 'Post' }],
  userPostsCount: { type: Number, default: 0 },
  savedPosts: [{ type: String, default: [] }],
  savedProducts: [{ type: String, default: [] }],


  userProducts: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
  userProductsCount: { type: Number, default: 0 },
  
   // Array of ObjectIds referencing Chat documents????
  chats: [{ type: Schema.Types.ObjectId, ref: 'Chat' }],


  notifications: [
    {
      type: { type: String, required: true }, // 'friendRequest', 'message', etc.
      content: { type: String, required: true },
      timestamp: { type: Date, default: Date.now },
    },
  ],
  
  email: { type: String, required: false },


  isOnline: { type: Boolean, default: false },
  lastSeen: { type: Date },
  isDeleted: { type: Boolean, default: false },
});

userSchema.set('toJSON', {
  transform: function (doc, ret, options) {
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});
const User = mongoose.model('User', userSchema);
export default User;
 
