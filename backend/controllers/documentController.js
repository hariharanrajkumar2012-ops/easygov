import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import multer from "multer";
import Application from "../models/Application.js";
import Document from "../models/Document.js";
import Notification from "../models/Notification.js";

const uploadDirectory = path.resolve("uploads");
await fs.mkdir(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadDirectory,
  filename: (req, file, callback) => callback(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`)
});

const allowedTypes = new Set(["application/pdf", "image/jpeg", "image/png"]);
export const upload = multer({
  storage,
  limits: { fileSize: Number(process.env.MAX_UPLOAD_MB || 5) * 1024 * 1024, files: 5 },
  fileFilter: (req, file, callback) => {
    if (!allowedTypes.has(file.mimetype)) {
      const error = new Error("Only PDF, JPG and PNG documents are accepted.");
      error.status = 400;
      return callback(error);
    }
    return callback(null, true);
  }
});

export async function uploadDocuments(req, res, next) {
  const storedPaths = (req.files || []).map((file) => file.path);
  try {
    if (!req.files?.length) return res.status(400).json({ message: "Choose at least one PDF, JPG or PNG document." });
    const application = await Application.findOne({
      applicationId: req.body.applicationId?.toUpperCase(),
      applicant: req.user.id
    });
    if (!application) {
      await Promise.all(storedPaths.map((filePath) => fs.unlink(filePath).catch(() => {})));
      return res.status(404).json({ message: "Application not found for your account." });
    }
    const documents = await Document.insertMany(req.files.map((file) => ({
      application: application.id,
      owner: req.user.id,
      originalName: path.basename(file.originalname),
      filename: file.filename,
      mimeType: file.mimetype,
      size: file.size
    })));
    application.documents.push(...documents.map((document) => document.id));
    application.documentStatus = "Pending";
    await application.save();
    await Notification.create({
      user: req.user.id,
      application: application.id,
      title: "Documents received",
      message: `${documents.length} document${documents.length === 1 ? "" : "s"} added to ${application.applicationId}.`
    });
    return res.status(201).json({ documents: documents.map(({ id, originalName, size, verificationStatus }) => ({ id, originalName, size, verificationStatus })) });
  } catch (error) {
    await Promise.all(storedPaths.map((filePath) => fs.unlink(filePath).catch(() => {})));
    return next(error);
  }
}

export async function getDocument(req, res, next) {
  try {
    const document = await Document.findById(req.params.id).populate("application", "applicant");
    if (!document) return res.status(404).json({ message: "Document not found." });
    if (req.user.role !== "admin" && String(document.owner) !== req.user.id) return res.status(403).json({ message: "You cannot access this document." });
    const filePath = path.join(uploadDirectory, path.basename(document.filename));
    await fs.access(filePath);
    res.setHeader("Content-Type", document.mimeType);
    res.setHeader("Content-Disposition", `inline; filename="${encodeURIComponent(document.originalName)}"`);
    return res.sendFile(filePath);
  } catch (error) {
    return next(error);
  }
}

export async function verifyDocument(req, res, next) {
  try {
    const { status, note = "" } = req.body;
    if (!["Verified", "Needs changes"].includes(status)) return res.status(400).json({ message: "Status must be Verified or Needs changes." });
    const document = await Document.findById(req.params.id);
    if (!document) return res.status(404).json({ message: "Document not found." });
    document.verificationStatus = status;
    document.verificationNote = note;
    await document.save();
    const application = await Application.findById(document.application);
    const applicationDocuments = await Document.find({ application: application.id });
    if (applicationDocuments.every((item) => item.verificationStatus === "Verified")) application.documentStatus = "Verified";
    else if (applicationDocuments.some((item) => item.verificationStatus === "Needs changes")) application.documentStatus = "Needs changes";
    else application.documentStatus = "Pending";
    await application.save();
    await Notification.create({
      user: document.owner,
      application: application.id,
      title: "Document verification update",
      message: note || `${document.originalName} was marked ${status.toLowerCase()}.`
    });
    return res.json({ document, application });
  } catch (error) {
    return next(error);
  }
}
