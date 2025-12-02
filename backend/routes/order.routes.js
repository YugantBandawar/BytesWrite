import express from "express";
import {
  getOrdersByUser,
  getCategoryStats,
  getTopProducts,
  getAOBByPaymentMethod,
} from "../controllers/order.controller.js";

const router = express.Router();

router.get("/user/:userId", getOrdersByUser);

router.get("/stats/category", getCategoryStats);

router.get("/stats/top-products", getTopProducts);

router.get("/stats/aob", getAOBByPaymentMethod);

export default router;


