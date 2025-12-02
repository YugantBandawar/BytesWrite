import Product from "../models/product.model.js";
import mongoose from "mongoose";
import { validationResult } from "express-validator";

export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json({
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const cleanId = id.trim();

    if (!mongoose.Types.ObjectId.isValid(cleanId)) {
      return res.status(400).json({ message: "Invalid product id format" });
    }

    const product = await Product.findById(cleanId);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    console.error("Error fetching product:", error);
    res.status(400).json({ message: "Invalid product id" });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    const { id } = req.params;
    
    // Trim and clean the ID
    const cleanId = id.trim();

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(cleanId)) {
      console.error("Invalid ObjectId format received:", cleanId, "Length:", cleanId.length);
      return res.status(400).json({ 
        message: "Invalid product id format",
        receivedId: cleanId,
        hint: "ID must be a valid 24-character hexadecimal string"
      });
    }

    // Prepare update data - convert stock to number if provided
    const updateData = { ...req.body };
    if (updateData.stock !== undefined) {
      updateData.stock = parseInt(updateData.stock);
      if (isNaN(updateData.stock) || updateData.stock < 0) {
        return res.status(422).json({ 
          message: "Stock must be a valid number >= 0" 
        });
      }
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      cleanId,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({
      message: "Product updated",
      product: updatedProduct,
    });
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(400).json({ message: "Invalid product id" });
  }
};

