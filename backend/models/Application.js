import mongoose from "mongoose";

const statusEventSchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, trim: true, maxlength: 500, default: "" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    applicationId: { type: String, required: true, unique: true, index: true },
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    service: { type: String, required: true, trim: true },
    applicantName: { type: String, required: true, trim: true },
    dateOfBirth: { type: Date, required: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    details: { type: String, trim: true, maxlength: 2000, default: "" },
    status: {
      type: String,
      enum: ["Submitted", "Under Review", "Documents Required", "Approved", "Rejected"],
      default: "Submitted",
      index: true
    },
    documentStatus: { type: String, enum: ["Not submitted", "Pending", "Verified", "Needs changes"], default: "Not submitted" },
    documents: [{ type: mongoose.Schema.Types.ObjectId, ref: "Document" }],
    history: { type: [statusEventSchema], default: [] }
  },
  { timestamps: true }
);

export default mongoose.model("Application", applicationSchema);
