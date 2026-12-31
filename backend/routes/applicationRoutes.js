import { Router } from "express";
import { body, param } from "express-validator";
import { createApplication, getApplication, listApplications, trackApplication, updateApplicationStatus } from "../controllers/applicationController.js";
import { protect, requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();
router.get("/track/:applicationId", trackApplication);
router.use(protect);
router.post("/", [
  body("service").trim().isLength({ min: 3, max: 100 }).withMessage("Select a valid service."),
  body("applicantName").trim().isLength({ min: 2, max: 100 }).withMessage("Enter the applicant's name."),
  body("dateOfBirth").isISO8601().withMessage("Enter a valid date of birth."),
  body("phone").isMobilePhone("any").withMessage("Enter a valid phone number."),
  body("address").trim().isLength({ min: 8, max: 500 }).withMessage("Enter a complete address."),
  body("details").optional().isString().isLength({ max: 2000 })
], createApplication);
router.get("/", listApplications);
router.get("/:id", param("id").isMongoId().withMessage("Invalid application ID."), getApplication);
router.patch("/:id/status", requireAdmin, [
  param("id").isMongoId().withMessage("Invalid application ID."),
  body("status").isIn(["Submitted", "Under Review", "Documents Required", "Approved", "Rejected"]).withMessage("Choose a valid application status."),
  body("note").optional().trim().isLength({ max: 500 })
], updateApplicationStatus);
export default router;
