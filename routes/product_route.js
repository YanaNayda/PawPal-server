import express from 'express';
import { createProductController,updateProductController, deleteProductController,getAllProductController,getProductController,getTimelineProductController,savedProductController,searchProductsController} from '../controllers/product_controller.js';
const router = express.Router();
// Create a new post
//create post
router.post("/create-product-post",  createProductController);
 
//update post
router.put("/update-product-post/:id", updateProductController);

//delete post
router.delete("/delete-product-post/:productId", deleteProductController);

//getAllPosts
router.get("/", getAllProductController);

//get post
router.get("/get-product-post/:id", getProductController);

 //timeline Posts
router.get("/get-timeline-product-posts/:username", getTimelineProductController);

//like and dislike
router.put("/saved-product-post/:id", savedProductController);

//search products
router.get("/search", searchProductsController);

export default router;