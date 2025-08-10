import e from 'express';
import Comment from '../models/comment_model.js';
import User from '../models/user_model.js';
import Post from '../models/post_model.js';
import mongoose from 'mongoose';

export const createComment = async (body) => {
  try {
    const { commentId, postId, content, authorId } = body;

    if (!commentId || !postId || !content || !authorId) {
      throw new Error('Missing required fields');
    }
    const user = await User.findOne({ uid: authorId });
    if (!user) {
      throw new Error('User not found');
    }

    const newComment = new Comment({
      commentId,
      postId,  
      author: user.uid, 
      authorDisplayName: user.displayName, 
      authorPhotoURL: user.photoURL, 
      content,
      createdAt: new Date(),
    });

    await newComment.save();
    return newComment;
  } catch (error) {
    throw error;
  }
};

export const deleteComment = async (commentId, userId) => {
  try {
    const deletedComment = await Comment.findById(commentId);
    if (!deletedComment) {
      throw new Error("Comment not found");
    }

    if (deletedComment.author !== userId) {
      throw new Error("You can delete only your comment");
    }

    await Comment.deleteOne({ _id: deletedComment._id });

    await Post.findOneAndUpdate(
      { postId: deletedComment.postId },
      { $pull: { comments: deletedComment._id } }
    );

    return deletedComment;
  } catch (error) {
    throw error;
  }
};