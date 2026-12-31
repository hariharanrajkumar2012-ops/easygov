import Notification from "../models/Notification.js";

export async function listNotifications(req, res, next) {
  try {
    const notifications = await Notification.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(50);
    return res.json({ notifications });
  } catch (error) {
    return next(error);
  }
}

export async function getNotification(req, res, next) {
  try {
    const notification = await Notification.findOne({ _id: req.params.id, user: req.user.id });
    if (!notification) return res.status(404).json({ message: "Notification not found." });
    return res.json({ notification });
  } catch (error) {
    return next(error);
  }
}

export async function markNotificationRead(req, res, next) {
  try {
    const notification = await Notification.findOne({ _id: req.params.id, user: req.user.id });
    if (!notification) return res.status(404).json({ message: "Notification not found." });
    if (!notification.read) {
      notification.read = true;
      await notification.save();
    }
    return res.json({ notification });
  } catch (error) {
    return next(error);
  }
}
