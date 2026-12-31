import { validationResult } from "express-validator";
import Application from "../models/Application.js";
import Notification from "../models/Notification.js";
import generateApplicationId from "../utils/generateApplicationId.js";

export async function createApplication(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    let application;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        application = await Application.create({
          ...req.body,
          applicant: req.user.id,
          applicationId: generateApplicationId(),
          history: [{ status: "Submitted", note: "Application received", updatedBy: req.user.id }]
        });
        break;
      } catch (error) {
        if (error.code !== 11000 || attempt === 2) throw error;
      }
    }
    await Notification.create({
      user: req.user.id,
      application: application.id,
      title: "Application submitted",
      message: `Your ${application.service} application has been received. Reference: ${application.applicationId}.`
    });
    return res.status(201).json({ application });
  } catch (error) {
    return next(error);
  }
}

export async function listApplications(req, res, next) {
  try {
    const query = req.user.role === "admin" ? {} : { applicant: req.user.id };
    const applications = await Application.find(query).sort({ createdAt: -1 }).populate("documents", "originalName verificationStatus size createdAt");
    return res.json({ applications });
  } catch (error) {
    return next(error);
  }
}

export async function getApplication(req, res, next) {
  try {
    const query = req.user.role === "admin"
      ? { $or: [{ _id: req.params.id }, { applicationId: req.params.id }] }
      : { applicant: req.user.id, $or: [{ _id: req.params.id }, { applicationId: req.params.id }] };
    const application = await Application.findOne(query).populate("documents", "originalName verificationStatus size createdAt");
    if (!application) return res.status(404).json({ message: "Application not found." });
    return res.json({ application });
  } catch (error) {
    return next(error);
  }
}

export async function trackApplication(req, res, next) {
  try {
    const application = await Application.findOne({ applicationId: req.params.applicationId.toUpperCase() })
      .select("applicationId service status documentStatus history createdAt updatedAt");
    if (!application) return res.status(404).json({ message: "No application was found with that reference." });
    const publicApplication = application.toObject();
    publicApplication.history = publicApplication.history.map(({ status, note, createdAt }) => ({ status, note, createdAt }));
    return res.json({ application: publicApplication });
  } catch (error) {
    return next(error);
  }
}

export async function updateApplicationStatus(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    const { status, note = "" } = req.body;
    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ message: "Application not found." });
    application.status = status;
    application.history.push({ status, note, updatedBy: req.user.id });
    await application.save();
    await Notification.create({
      user: application.applicant,
      application: application.id,
      title: `Application ${status.toLowerCase()}`,
      message: note || `Your ${application.service} application is now ${status.toLowerCase()}.`
    });
    return res.json({ application });
  } catch (error) {
    return next(error);
  }
}
