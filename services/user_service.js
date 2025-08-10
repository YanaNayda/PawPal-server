 import User from "../models/user_model.js";

 
//update user profile information
 //export const updateProfilePicture = async (userId, newProfilePicture) => {
 // try {
 //   const user = await User.findByIdAndUpdate(
 //     userId,
 //     {
  //      $set: { profilePicture: newProfilePicture },
  //    },
 //     {
 //       new: true,
  //    }
  //  );
 //   return user;
 /// } catch (err) {
 //   throw err;
 // }
//};

export const updateUser = async (userId, updatedFields) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updatedFields },
      { new: true }   
    );

    return updatedUser;
  } catch (err) {
    throw err;
  }
};

// Delete a user by ID
export const deleteUser = async (userId) => {
  try {
    await User.findByIdAndDelete(userId);
  } catch (err) {
    throw err;
  }
};

// Get a user by ID
export const getUserById = async (userId) => {
    try {
        const user = await User.findById(userId);
        return user;
    } catch (err) {
        throw err;  
    }
};
        
// Follow a user
export const followUser = async (userdata, updateData) => {
  if (userdata.userId === updateData.uid) {
    throw new Error("You cannot follow yourself");
  } else {
    try {
      const user = await User.findOne({ uid: userdata.userId });
      const currentUser = await User.findOne({ uid: updateData.uid });
      
      if (!user || !currentUser) {
        throw new Error("User not found");
      }
      
      if (!user.followings.includes(updateData.uid)) {
        await currentUser.updateOne({ $push: { followers: userdata.userId } });
        await user.updateOne({ $push: { followings: updateData.uid } });
        return { user, currentUser };
      } else {
        throw new Error("You have already followed this user");
      }
    } catch (error) {
      throw error;
    }
  }
};

// Unfollow a user
export const unfollowUser = async (userdata, updateData) => {
  if (userdata.userId === updateData.uid) {
    throw new Error("You cannot unfollow yourself");
  } else {
    try {
      const user = await User.findOne({ uid: userdata.userId });
      const currentUser = await User.findOne({ uid: updateData.uid });
      
      if (!user || !currentUser) {
        throw new Error("User not found");
      }
      
      if (user.followings.includes(updateData.uid)) {
        await currentUser.updateOne(
          { $pull: { followers: userdata.userId } },
          { new: true }
        );
        await user.updateOne(
          {
            $pull: { followings: updateData.uid },
          },
          { new: true }
        );
        return { user, currentUser };
      } else {
        throw new Error("You don't follow this user");
      }
    } catch (error) {
      throw error;
    }
  }
};