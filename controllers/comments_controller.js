 

import { createComment } from '../services/comments_service.js';
import { deleteComment } from '../services/comments_service.js';
import User from '../models/user_model.js';
import Post from '../models/post_model.js';
import Comment from '../models/comment_model.js';

export const createCommentController  = async (req, res) => {
  try {
    const newComment = await createComment(req.body);

    await User.findOneAndUpdate(
     { uid: req.body.authorId }, 
      {
        $push: { userComments: newComment._id }, 
        $inc: { userCommentsCount: 1 },  
      }
      
    );
     await Post.findOneAndUpdate(
      { postId: req.body.postId },  
      {
        $push: { comments: newComment._id },
      }
    );

    res.status(200).json({
      message: "Comment created successfully",
      comment: newComment,
    });
  } catch (err) {
    console.error('Error creating comment:', err);
    res.status(500).json({
      message: "Error occurred while creating comment",
      error: err.message,
    });
  }
};

export const deleteCommentController = async (req, res) => {
  try {
    const { commentId } = req.params;
    const { userId } = req.body; 

    const deletedComment = await deleteComment(commentId, userId);

    res.status(200).json({
      deletedComment,
      message: "Comment has been deleted Successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "Comment deletion failed",
      error: err.message,
    });
  }
};