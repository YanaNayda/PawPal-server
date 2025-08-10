
import { getTimelineProduct, createProduct, updateProduct, deleteProduct,getProduct,getAllProduct,savedProduct} from "../services/product_service.js";
 import User from "../models/user_model.js";
 import Product from "../models/product_model.js";


export const createProductController = async (req, res) => {
  try {
    const newProductPost = await createProduct(req.body);
    await User.findOneAndUpdate( 
           { uid: req.body.seller },  
           {
            $push: { userProducts: newProductPost.id },
            $inc: { userProductsCount: 1 } //update user  
          }
    );
    res.status(200).json({
        message: "Post created successfully",
        newProductPost,
        });
    await newProductPost.save();
    return newProductPost;
  } catch (err) {
    res.status(500).json({
      message: "Error occurred while creating  marketplace post",
        error: err.message,
    });
    console.error('Error creating post:', err);
    throw err;
  }
}

export const updateProductController = async (req, res) => {
  try {
    const updatedProductPost = await updateProduct(req.params, req.body);
    res.status(200).json({
      updatedProductPost,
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

export const deleteProductController = async (req, res) => {
  try {
    const deletedProduct = await deleteProduct(req.params, req.body);
    res.status(200).json({
      deletedProduct,
      message: 'Product deleted successfully',
    });
  } catch (err) {
    console.error('Deletion error:', err.message, err.stack);
    res.status(err.status || 500).json({
      message: err.message || 'Product deletion failed',
      error: err.message,
    });
  }
};
 
export const getProductController = async (req, res) => {
  try {
    const productPost = await getProduct (req.params);
    res.status(200).json({
      productPost,
      message: "productPost has been fetched Successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "productPost fetch failed",
      err,
    });
  }
};

export const getAllProductController = async (req, res) => {
  try {
    const productPosts = await getAllProduct();
    res.status(200).json({
      productPosts,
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

export const savedProductController  = async (req, res) => {
  try {
    const productPost = await savedProduct(req.params, req.body);
    res.status(200).json({
      productPost,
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

export const getTimelineProductController = async (req, res) => {
  try {
    const productPosts = await getTimelineProduct(req.params);
    res.status(200).json({
      productPosts,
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

export const searchProductsController = async (req, res) => {
  try {
    const { query, searchMode } = req.query;
    
    if (!query || !searchMode) {
      return res.status(400).json({
        message: "Query and searchMode are required"
      });
    }

    let searchQuery = {};
    
    if (searchMode === 'name') {
      // Search by product title
      searchQuery = {
        title: { $regex: query, $options: 'i' },
        isDeleted: false
      };
    } else if (searchMode === 'seller') {
      // Search by seller username
      const users = await User.find({
        displayName: { $regex: query, $options: 'i' }
      }, 'uid');
      
      const sellerUids = users.map(user => user.uid);
      searchQuery = {
        seller: { $in: sellerUids },
        isDeleted: false
      };
    }

    const products = await Product.find(searchQuery).sort({ createdAt: -1 });
    
    res.status(200).json({
      products,
      message: "Products search completed successfully"
    });
  } catch (err) {
    console.error('Product search error:', err);
    res.status(500).json({
      message: "Product search failed",
      error: err.message
    });
  }
};