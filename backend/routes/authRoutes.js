import { Router } from "express";
import { body } from "express-validator";
import { login, profile, register } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.post("/register", [
  body("name").trim().isLength({ min: 2, max: 100 }).withMessage("Enter your full name."),
  body("email").isEmail().withMessage("Enter a valid email address."),
  body("password").isLength({ min: 8 }).withMessage("Password must contain at least 8 characters."),
  body("phone").optional().isMobilePhone("any").withMessage("Enter a valid phone number.")
], register);
router.post("/login", [
  body("email").isEmail().withMessage("Enter a valid email address."),
  body("password").isString().notEmpty().withMessage("Enter your password.")
], login);
router.get("/profile", protect, profile);
export default router;
