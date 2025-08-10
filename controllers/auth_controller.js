import mongoose from 'mongoose';
import admin from '../firebase/firebase_admin.js';
import axios from 'axios';
import User from '../models/user_model.js';

// Register a new user
export const register = async (req, res) => {
  const { email, password, displayName } = req.body;

  try {
    const userRecord = await admin.auth().createUser({
      email,
      password,
      displayName,
    });

    const newUser = new User({
      uid: userRecord.uid,
      email: userRecord.email,
      displayName: userRecord.displayName
    });
console.log("Saving to MongoDB:", newUser);

    await newUser.save();

    res.status(200).json({
      message: "User registered successfully",
      user: newUser,
    });

  } catch (error) {
    if (error.code === 'auth/email-already-exists') {
      return res.status(400).json({
        message: "This email is already registered. Please log in.",
      });
    }

    res.status(500).json({
      message: "Registration failed",
      error: error.message,
    });
  }
};

// Login an existing user
export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
     const accountInfo = await axios.post(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=AIzaSyAj75ig-SRJ9hVDBug3mp_KG2YulyYmPm4`,
      {
        email,
        password,
        returnSecureToken: true,
      }
    );
 // Get id for verify email 
   // const accountInfoData =  await axios.post(
   // )

   


    const { localId: uid, idToken } = accountInfo.data;

      

    const user = await User.findOne({ uid });
    if (!user) {
      return res.status(404).json({ message: "User not found in DB" });
    }

    res.status(200).json({
      message: "Login successful",
      user,
      token: idToken,
    });

  } catch (error) {
    console.error("Login error:", error.response?.data || error.message);
    res.status(401).json({
      message: "Login failed",
      error: error.response?.data?.error?.message || error.message,
    });
  }
};
// Forgot password functionality
export const forgotpassword  = async (req, res) => {
  const { email } = req.body;
  try {
    const resetLink= await axios.post(
      'https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=AIzaSyAj75ig-SRJ9hVDBug3mp_KG2YulyYmPm4',
      {
        requestType: "PASSWORD_RESET",
        email,
      }
    );
    res.status(200).json({
      message: "Password reset email sent successfully",
    });
  } 
  catch (error) {
    console.error("Forgot password error:", error.response?.data || error.message);
    res.status(500).json({
      message: "Failed to send password reset email",
      error: error.message,
    });
  }
};  

