import { Router } from "express";
import { body } from "express-validator";
import rateLimit from "express-rate-limit";
import {
  login,
  profile,
  register,
  resetPasswordWithOtp,
  sendOtp,
  sendPasswordResetOtp,
  verifyOtp
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
const passwordResetSendLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false });
const passwordResetVerifyLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });
const validatePhone = () => body("phone")
  .trim()
  .matches(/^[+\d][\d\s()-]*$/)
  .bail()
  .custom((value) => {
    const digitCount = value.replace(/\D/g, "").length;
    return digitCount >= 10 && digitCount <= 15;
  })
  .withMessage("Enter a valid mobile number.");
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
router.post("/otp/send", [
  validatePhone()
], sendOtp);
router.post("/otp/verify", [
  validatePhone(),
  body("otp").trim().matches(/^\d{6}$/).withMessage("Enter the 6-digit OTP.")
], verifyOtp);
router.post("/password-reset/send", passwordResetSendLimit, [
  validatePhone()
], sendPasswordResetOtp);
router.post("/password-reset/verify", passwordResetVerifyLimit, [
  validatePhone(),
  body("otp").trim().matches(/^\d{6}$/).withMessage("Enter the 6-digit reset code."),
  body("password").isString().isLength({ min: 8, max: 128 }).withMessage("Password must contain 8 to 128 characters.")
], resetPasswordWithOtp);
router.get("/profile", protect, profile);
export default router;
