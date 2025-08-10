import express from 'express';
import { createCommentController , deleteCommentController} from '../controllers/comments_controller.js';

 const router = express.Router();

// Create a new comment
router.post("/createComment", createCommentController);

router.delete("/deleteComment/:commentId", deleteCommentController);


export default router;