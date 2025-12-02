import express from "express";
import { body } from "express-validator";
import {
  getAllProducts,
  getProductById,
  updateProduct,
} from "../controllers/product.controller.js";

const router = express.Router();

router.get("/", getAllProducts);

router.get("/:id", getProductById);

router.put(
  "/:id",
  [
    body("name").optional().isString().trim(),
    body("price").optional().isFloat({ min: 0 }),
    body("category").optional().isString().trim(),
    body("stock").optional().isInt({ min: 0 }),
  ],
  updateProduct
);

export default router;

