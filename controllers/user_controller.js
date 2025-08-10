 
 import User from '../models/user_model.js';
import { deleteUser,  followUser, unfollowUser, getUserById, updateUser} from "../services/user_service.js";

 
 //export const updateProfilePictureController = async (req, res) => {
 // try {
 //   const userId = req.params.id;
 //   const newProfilePicture = req.file?.path; 
//
 //   const updatedUser = await updateProfilePicture(userId, newProfilePicture);
  //  res.status(200).json({
  //    message: "Profile picture updated successfully",
  //    user: updatedUser,
  //  });
 // } catch (error) {
 //   res.status(500).json({
 //     error: error.message,
 //     message: "Error occurred while updating profile picture",
  //  });
 // }
//}
export const updateUserController = async (req, res) => {
  try {
    const updatedUser = await User.findOneAndUpdate(
      { uid: req.params.uid },
      { $set: req.body },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "User updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error updating user:", error);
    return res.status(500).json({ 
      error: "Error updating user", 
      details: error.message 
    });
  }
};



export const deleteUserController = async (req, res) => {
  if (req.body.userId === req.params.id || req.body.isAdmin) {
    try {
      await deleteUser(req.params.id);
      res.status(200).json({
        message: "Account has been deleted Successfully",
      });
    } catch (err) {
      console.log(err);
      res.status(500).json(err);
    }
  } else {
    res.status(500).json("you can only delete your account");
  }
};

export const getUserController = async (req, res) => {
    try {
        const user = await User.findOne({ uid: req.params.uid });
        res.status(200).json({user,message: "User fetched successfully"}); 
    } catch (error) {
        console.error("Error fetching user:", error);
        res.status(500).json({ error: "Error fetching user", details: error.message });
    }
}

export const followUserController = async (req, res) => {
    try {
        const data = await followUser(req.body ,req.params );
        res.status(200).json({data,message: "User fetched successfully"}); 

    } catch (error) {
        console.error("Error fetching user:", error);
        res.status(500).json({ error: "Error fetching user", details: error.message });
    }
}

export const unfollowUserController = async (req, res) => {
  try {
    const data = await unfollowUser(req.body, req.params);
    res.status(200).json({
      data,
      message: "UnFollow User Successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};
// List all users with their UID, email, and displayName
export const listAllUsers = async (req, res) => {
  try {
    const users = await User.find({}, 'uid email displayName profilePicture');
    res.status(200).json({ users });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users', error: error.message });
  }
};

// Search users by string (name/email) or UID
export const searchUsers = async (req, res) => {
  try {
    const { query, searchMode } = req.query;
    
    if (!query) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    let users;
    
    if (searchMode === 'uid') {
      // Search by UID (exact match)
      users = await User.find({ uid: query }, 'uid email displayName profilePicture');
    } else {
      // Search by string (name or email) - case insensitive
      users = await User.find({
        $or: [
          { displayName: { $regex: query, $options: 'i' } },
          { email: { $regex: query, $options: 'i' } }
        ]
      }, 'uid email displayName profilePicture');
    }

    res.status(200).json({ users });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ message: 'Failed to search users', error: error.message });
  }
};