import express from "express";
import { body } from "express-validator";
import {
  getUserById,
  getAllUsers,
  createUser,
} from "../controllers/user.controller.js";

const router = express.Router();

router.get("/:id", getUserById);

router.get("/", getAllUsers);

router.post(
  "/",
  [
    body("name")
      .notEmpty()
      .withMessage("Name is required")
      .isString()
      .withMessage("Name must be a string")
      .trim()
      .isLength({ min: 3 })
      .withMessage("Name must be at least 3 characters"),
    body("email")
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Please provide a valid email"),
    body("password")
      .notEmpty()
      .withMessage("Password is required")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
  ],
  createUser
);

export default router;

