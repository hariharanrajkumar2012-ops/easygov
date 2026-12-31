import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    application: { type: mongoose.Schema.Types.ObjectId, ref: "Application", required: true, index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    originalName: { type: String, required: true },
    filename: { type: String, required: true, unique: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    verificationStatus: { type: String, enum: ["Pending", "Verified", "Needs changes"], default: "Pending" },
    verificationNote: { type: String, trim: true, maxlength: 500, default: "" }
  },
  { timestamps: true }
);

export default mongoose.model("Document", documentSchema);
