import { Router } from "express";
import { getNotification, listNotifications, markNotificationRead } from "../controllers/notificationController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);
router.get("/", listNotifications);
router.get("/:id", getNotification);
router.patch("/:id/read", markNotificationRead);
export default router;
