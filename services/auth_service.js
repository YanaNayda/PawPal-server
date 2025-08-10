import User from '../models/user_model.js';
import admin from 'firebase-admin';

export const registerUser = async ({ email, password, displayName }) => {
  
    const userRecord = await admin.auth().createUser({ email, password, displayName });

    const newUser = new User({
    uid: body.uid,
    username: body.username,
    email: body.email,
    createdAt: new Date(),

  });
  await newUser.save();
  return newUser;
};

//we don't need to hash password here, because we are using firebase auth
export const loginUser = async ({ uid }) => {
  const user = await User.findOne({ uid });
  if (!user) throw new Error("User not found in DB");
  return user;
};

export const forgotPassword = async (email) => {
  try {
    await admin.auth().generatePasswordResetLink(email);
    return { message: "Password reset link sent to your email." };
  } catch (error) {
    throw new Error("Failed to send password reset link: " + error.message);
  }
};