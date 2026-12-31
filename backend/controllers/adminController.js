import User from "../models/User.js";
import Application from "../models/Application.js";
import Document from "../models/Document.js";

export async function dashboard(req, res, next) {
  try {
    const [citizens, total, pending, approved, rejected, recent] = await Promise.all([
      User.countDocuments({ role: "citizen" }),
      Application.countDocuments(),
      Application.countDocuments({ status: { $in: ["Submitted", "Under Review", "Documents Required"] } }),
      Application.countDocuments({ status: "Approved" }),
      Application.countDocuments({ status: "Rejected" }),
      Application.find().sort({ createdAt: -1 }).limit(8).populate("applicant", "name email")
    ]);
    return res.json({ stats: { citizens, total, pending, approved, rejected }, applications: recent });
  } catch (error) {
    return next(error);
  }
}

export async function listAllApplications(req, res, next) {
  try {
    const applications = await Application.find()
      .sort({ createdAt: -1 })
      .populate("applicant", "name email phone")
      .populate("documents", "originalName verificationStatus size createdAt");
    return res.json({ applications });
  } catch (error) {
    return next(error);
  }
}

export async function listPendingDocuments(req, res, next) {
  try {
    const documents = await Document.find({ verificationStatus: "Pending" })
      .sort({ createdAt: 1 })
      .populate("owner", "name email")
      .populate("application", "applicationId service");
    return res.json({ documents });
  } catch (error) {
    return next(error);
  }
}
