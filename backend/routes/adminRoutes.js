import { Router } from "express";
import { dashboard, listAllApplications, listPendingDocuments } from "../controllers/adminController.js";
import { protect, requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect, requireAdmin);
router.get("/dashboard", dashboard);
router.get("/applications", listAllApplications);
router.get("/documents", listPendingDocuments);
export default router;
