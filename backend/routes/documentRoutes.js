import { Router } from "express";
import { getDocument, upload, uploadDocuments, verifyDocument } from "../controllers/documentController.js";
import { protect, requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);
router.post("/upload", upload.array("documents", 5), uploadDocuments);
router.get("/:id", getDocument);
router.patch("/:id/verify", requireAdmin, verifyDocument);
export default router;
