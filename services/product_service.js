import Product from '../models/product_model.js';
import User from '../models/user_model.js';

export const createProduct = async (body ) => {
  try {
    const newProduct = new Product({
      productId: body.productId,
      seller: body.seller,
      title: body.title,
      description: body.description,
      price: body.price || 0,
      imageUrl: body.imageUrl || '',  
      createdAt: body.createdAt || new Date(),
      location: body.location || '',
      category: body.category|| 'Other',
      condition: body.condition || 'New',
      isHidden: body.isHidden || false,
      isDeleted: body.isDeleted || false,
    });

    await newProduct.save();
    return newProduct;
   
  } catch (error) {
    throw error;
  }
};

export const updateProduct = async (params, body) => {
  try {
    const updatedProduct = await Product.findById(params.id);
    if (updatedProduct.userId === body.userId) {
      await Product.updateOne({
        $set: body,
      });
      return updatedProduct;
    } else {
      throw new Error("You can update only your post");
    }
  } catch (error) {
    throw error;
  }
};

export const getProduct = async (params) => {
  try {
    const productPost = await Product.findById(params.id);
    return productPost;
  } catch (error) {
    throw error;
  }
};

export const deleteProduct = async (params, body) => {
  console.log("Deleting product:", params.productId, "by user:", body.userId);

 
  const product = await Product.findOne({ productId: params.productId });
  
  if (!product) {
    const error = new Error('Product not found');
    error.status = 404;
    throw error;
  }

  if (product.seller.toString() !== body.userId) {
    const error = new Error('Unauthorized: You can only delete your own products');
    error.status = 403;
    throw error;
  }

  await Product.deleteOne({ productId: params.productId });

  return product;
};

export const getTimelineProduct = async (params) => {
  try {
    const currentUser = await User.findOne({ username: params.username });
    const userPosts = await Product.find({ userId: currentUser._id });
    const timelinePosts = await Promise.all(
      currentUser.followings.map((friendId) => {
        return Product.find({ userId: friendId });
      })
    );

    return userPosts.concat({ ...timelinePosts });
  } catch (error) {
    throw error;
  }
};

export const getAllProduct = async () => {
  try {
    const productPost = await Product.aggregate([{ $sample: { size: 40 } }]);
    return productPost;
  } catch (error) {
    throw error;
  }
};

export const savedProduct = async (params, body) => {
  try {
    const productPost = await Product.findById(params.id);
    if (!post.likes.includes(body.userId)) {
      await productPost.updateOne({ $push: { likes: body.userId } });
    } else {
      await productPost.updateOne({ $pull: { likes: body.userId } });
    }

    return productPost;
  } catch (error) {
    throw error;
  }
};
 