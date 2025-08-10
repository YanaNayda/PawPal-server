import express from 'express';
import { getUserPostsController, createPostController, getAllPostsController, updatePostController, deletePostController, getTimelinePostsController, getPostController, likeAndDislikeController, searchPosts } from '../controllers/post_controller.js';

const router = express.Router();
// Create a new post
//create post
router.post("/createPost", createPostController);
//update post
router.put("/update-post/:postId", updatePostController);

//delete post
router.delete("/delete-post/:postId", deletePostController);

//getAllPosts
router.get("/", getAllPostsController);

// Search posts
router.get("/search", searchPosts);

//get post
router.get("/get-post/:postId", getPostController);
 
 //timeline Posts
router.get("/get-timeline-posts/:username", getTimelinePostsController);

//like and dislike
router.put("/like-post/:postId", likeAndDislikeController);

//get user's posts
router.get("/user/:id", getUserPostsController);

export default router;