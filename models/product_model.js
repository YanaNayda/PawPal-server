import e from "express";
import mongoose from "mongoose";
import { Schema } from "mongoose";

const productSchema = new Schema({
  productId: { type: String, required: true, unique: true },  
  seller: {  type: String, ref: 'User', required: true },
  title: { type: String, required: true },
  description:{ type: String, required: true },
  price: { type: Number, required: true },
  imageUrl:{ type: String, required: false },
  createdAt: { type: Date, default: Date.now },
  location: { type: String, required: false },
  category: {type: String,enum: ['Other', 'Pet Supplies', 'Food', 'Toys', 'Accessories', 'Clothing', 'Health', 'Grooming', 'Training', 'Adoption','Animal', 'Services', 'Veterinary'],required: false,},
  condition: {
        type: String,
        enum: ['New', 'Used'],
        required: false,
    },
    isHidden: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
     
});

const Product = mongoose.model('Product', productSchema);
export default Product;