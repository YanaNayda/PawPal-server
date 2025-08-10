import express from "express";
import { 
  deleteUserController, 
  getUserController, 
  followUserController, 
  unfollowUserController, 
  updateUserController,
  listAllUsers,
  searchUsers
} from "../controllers/user_controller.js";

const router = express.Router();

// List all users
router.get("/all", listAllUsers);

// Search users
router.get("/search", searchUsers);

// Get User by ID
router.get("/:uid", getUserController);

// Update user
router.put("/:uid", updateUserController);

// Follow User
router.put("/:uid/follow", followUserController);

// Unfollow User
router.put("/:uid/unfollow", unfollowUserController);

// Delete User
router.delete("/:id", deleteUserController);

export default router;

 