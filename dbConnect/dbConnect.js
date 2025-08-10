import mongoose from "mongoose";

export const dbConnect = async () => {
  try {
    const mongoURI =  process.env.DB_URL 
   // const mongoURI = 'mongodb+srv://naydenovayn:
    await mongoose.connect(mongoURI);
    console.log('MongoDB connected successfully');

  }catch(error) {
    console.error('MongoDB connection error:', error);
    //process.exit(1);
  }
}