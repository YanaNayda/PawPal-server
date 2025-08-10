import Post from '../models/post_model.js';
import User from '../models/user_model.js';

export const createPost = async (body) => {
  try {
    const newPost = new Post({
      postId: body.postId,
      author: body.author,
      content: body.content,
      imageUrl: body.imageUrl,
      createdAt: body.createdAt || new Date(),
      tags: body.tags || [],
      likes: body.likes || [],
      comments: body.comments || [],
      isDeleted: body.isDeleted || false,
    });
    await newPost.save();
    return newPost;
  } catch (error) {
    throw error;
  }
};

export const updatePost = async (params, body) => {
  try {
    const updatedPost = await Post.findById(params.id);
    if (updatedPost.userId === body.userId) {
      await Post.updateOne({
        $set: body,
      });
      return updatedPost;
    } else {
      throw new Error("You can update only your post");
    }
  } catch (error) {
    throw error;
  }
};

export const getPost = async (postId) => {
  try {
    return await Post.findOne({ postId }); 
  } catch (error) {
    throw error;
  }
};

export const deletePost = async (params, body) => {
   try {
   
    const post = await Post.findOne({ postId: params.postId });

    if (!post) {
      const error = new Error("Post not found");
      error.status = 404;
      throw error;
    }

    if (post.author !== body.userId) {
      const error = new Error("Unauthorized: You can delete only your own posts");
      error.status = 403;
      throw error;
    }

    await Post.deleteOne({ postId: params.postId });

    return post;
  } catch (error) {
    throw error;
  }
};

export const getTimelinePosts = async (params) => {
  try {
    const currentUser = await User.findOne({ username: params.username });
    const userPosts = await Post.find({ userId: currentUser._id });
    const timelinePosts = await Promise.all(
      currentUser.followings.map((friendId) => {
        return Post.find({ userId: friendId });
      })
    );

    return userPosts.concat({ ...timelinePosts });
  } catch (error) {
    throw error;
  }
};

export const getAllPosts = async () => {
  try {
    const posts = await Post.find({ isDeleted: false }).sort({ createdAt: -1 }).limit(40);
    return posts;
  } catch (error) {
    throw error;
  }
};

export const likeAndDislike = async (params, body) => {
  try {
    const post = await Post.findOne({ postId: params.id });
    if (!post) {
      throw new Error("Post not found");
    }

    if (post.likes.includes(body.userId)) {
      // убираем лайк
      return await Post.findOneAndUpdate(
        { postId: params.id },
        { $pull: { likes: body.userId } },
        { new: true }
      );
    } else {
      // добавляем лайк
      return await Post.findOneAndUpdate(
        { postId: params.id },
        { $push: { likes: body.userId } },
        { new: true }
      );
    }
  } catch (error) {
    throw error;
  }
};
 
export const getUserPosts = async (userId) => {
  try {
    const userPosts = await Post.find({ author: userId }).sort({ createdAt: -1 });
    return userPosts;
  } catch (error) {
    throw error;
  }
};