import express from "express";
import userRoutes from "./user_route.js";
import authRoutes from "./auth_route.js";
import postRoutes from "./post_route.js";
import marketRoutes from "./product_route.js";
import сommentRoutes from "./comments_router.js";
import chatRoutes from "./chat_route.js";
const router = express.Router();

const baseURL = "/api/v1";


router.use(`${baseURL}/users`, userRoutes);
router.use(`${baseURL}/auth`, authRoutes);
router.use(`${baseURL}/posts`, postRoutes);
router.use(`${baseURL}/market`, marketRoutes);
router.use(`${baseURL}/comments`, сommentRoutes);  
router.use(`${baseURL}/chat`, chatRoutes);
 export default router;
