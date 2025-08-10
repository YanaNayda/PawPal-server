import { createPost, deletePost,getAllPosts,getTimelinePosts,likeAndDislike,updatePost,getPost, } from "../services/post_service.js ";
import User from '../models/user_model.js';
import Post from '../models/post_model.js';


export const createPostController = async (req, res) => {
  try {
    const newPost = await createPost(req.body);
     await User.findOneAndUpdate( 
       { uid: req.body.author },  
       {
        $push: { userPost: newPost.id },
        $inc: { userPostsCount: 1 } //update user (only for posts)
      }
    );
    res.status(200).json({
      message: "Post created successfully",
      post: newPost,
    });
  } catch (err) {
    res.status(500).json({
      message: "Error occurred while creating post",
      error: err.message,
    });
    console.error('Error creating post:', err);
    throw err;
  }
}


export const updatePostController = async (req, res) => {
  try {
    const updatedPost = await updatePost(req.params, req.body);
    res.status(200).json({
      updatedPost,
      message: "Post has been updated Successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "Post update failed",
      err,
    });
  }
};

export const deletePostController = async (req, res) => {
  try {
    const deletedPost = await deletePost(req.params, req.body);
    res.status(200).json({
      deletedPost,
      message: "Post has been deleted Successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "Post deletion failed",
      err,
    });
  }
};
 
 
export const getPostController = async (req, res) => {
 try {
    console.log('ПРИШЁЛ ЗАПРОС НА ПОСТ С ID:', req.params.postId);
    const postId = req.params.postId;
    if (!postId) {
      console.log('PostId is undefined or missing');
      return res.status(400).json({ message: 'Post ID is missing' });
    }
    // Try to find by postId first, then by _id if that fails
    let post = await Post.findOne({ postId, isDeleted: false })
      .populate({
        path: 'comments',
        populate: { path: 'author', select: 'uid displayName profilePicture' },
      })
      .lean();
    
        if (!post) {
      // If not found by postId, try by _id
      post = await Post.findOne({ _id: postId, isDeleted: false })
        .populate({
          path: 'comments',
          populate: { path: 'author', select: 'uid displayName profilePicture' },
        })
        .lean();
    }
    if (!post) {
      console.log('Post not found for postId:', postId);
      return res.status(404).json({ message: 'Post not found' });
    }
    
    // Manually populate post author information
    const populatedPost = post;
    try {
      const author = await User.findOne({ uid: post.author }, 'uid displayName profilePicture');
      populatedPost.author = author ? {
        uid: author.uid,
        displayName: author.displayName,
        profilePicture: author.profilePicture
      } : null;
    } catch (authorError) {
      console.error('Error populating post author:', authorError);
      populatedPost.author = null;
    }
    
    console.log('Found post:', populatedPost);
    res.status(200).json({ post: populatedPost });
  } catch (err) {
    console.error('Error fetching post:', err);
    res.status(500).json({
      message: 'Post fetch failed',
      error: err.message,
    });
  }
};

export const getAllPostsController = async (req, res) => {
  try {
    const posts = await getAllPosts();
    
    // Get all unique author UIDs
    const authorUids = [...new Set(posts.map(post => post.author))];
    
    // Fetch all authors in a single query
    const authors = await User.find({ uid: { $in: authorUids } }, 'uid displayName profilePicture');
    
    // Create a map for fast lookup
    const authorMap = new Map();
    authors.forEach(author => {
      authorMap.set(author.uid, {
        uid: author.uid,
        displayName: author.displayName,
        profilePicture: author.profilePicture
      });
    });
    
    // Populate posts with author info
    const populatedPosts = posts.map(post => {
      const postData = post.toJSON ? post.toJSON() : post;
      return {
        ...postData,
        author: authorMap.get(post.author) || null
      };
    });
    
    res.status(200).json({
      posts: populatedPosts,
      message: "Posts have been fetched Successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "Posts fetch failed",
      err,
    });
  }
};

export const likeAndDislikeController = async (req, res) => {
  try {
    const post = await likeAndDislike({ id: req.params.postId }, req.body);
    res.status(200).json({
      post,
      message: "Post like or dislike action has been completed",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "Post Like or dislike action failed",
      err,
    });
  }
};

export const getTimelinePostsController = async (req, res) => {
  try {
    const posts = await getTimelinePosts(req.params);
    res.status(200).json({
      posts,
      message: "Timeline Post fetched Successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "Post fetch failed",
      err,
    });
  }
};

export const getUserPostsController = async (req, res) =>{
  try{
    const userId = req.params.id;
    const posts = await Post.find({ author: userId, isDeleted: false }).sort({ createdAt: -1 });
    
    // Since all posts are from the same user, we can fetch the author once
    const author = await User.findOne({ uid: userId }, 'uid displayName profilePicture');
    const authorInfo = author ? {
      uid: author.uid,
      displayName: author.displayName,
      profilePicture: author.profilePicture
    } : null;
    
    // Populate posts with author info
    const populatedPosts = posts.map(post => {
      const postData = post.toJSON ? post.toJSON() : post;
      return {
        ...postData,
        author: authorInfo
      };
    });
    res.status(200).json(populatedPosts);

  }catch(err){
     console.log(err);
    res.status(500).json({
      message: "Users Post fetch failed",
      err,
    });
  }
};

// Search posts by content or author
export const searchPosts = async (req, res) => {
  try {
    const { query, searchMode } = req.query;
    
    if (!query) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    let posts;
    
    if (searchMode === 'user') {
      // Search posts by author (user)
      const user = await User.findOne({ 
        $or: [
          { displayName: { $regex: query, $options: 'i' } },
          { email: { $regex: query, $options: 'i' } }
        ]
      });
      
      if (!user) {
        return res.status(200).json({ posts: [] });
      }
      
      posts = await Post.find({ 
        author: user.uid, 
        isDeleted: false 
      }).sort({ createdAt: -1 });
    } else {
      // Search posts by content
      posts = await Post.find({ 
        content: { $regex: query, $options: 'i' }, 
        isDeleted: false 
      }).sort({ createdAt: -1 });
    }

    // Manually populate author info for all posts
    const populatedPosts = [];
    for (const post of posts) {
      try {
        const author = await User.findOne({ uid: post.author }, 'uid displayName profilePicture');
        // Handle both Mongoose documents and plain objects
        const postData = post.toJSON ? post.toJSON() : post;
        populatedPosts.push({
          ...postData,
          author: author ? {
            uid: author.uid,
            displayName: author.displayName,
            profilePicture: author.profilePicture
          } : null
        });
      } catch (populateError) {
        console.error('Error populating author for post:', post._id, populateError);
        const postData = post.toJSON ? post.toJSON() : post;
        populatedPosts.push({
          ...postData,
          author: null
        });
      }
    }

    res.status(200).json({ posts: populatedPosts });
  } catch (error) {
    console.error('Search posts error:', error);
    res.status(500).json({ message: 'Failed to search posts', error: error.message });
  }
};