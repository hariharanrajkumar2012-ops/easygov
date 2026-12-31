import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    phone: { type: String, trim: true, default: "" },
    otpHash: { type: String, select: false, default: "" },
    otpExpiresAt: { type: Date, select: false },
    otpAttempts: { type: Number, select: false, default: 0 },
    passwordResetOtpHash: { type: String, select: false, default: "" },
    passwordResetOtpExpiresAt: { type: Date, select: false },
    passwordResetOtpAttempts: { type: Number, select: false, default: 0 },
    role: { type: String, enum: ["citizen", "admin"], default: "citizen" }
  },
  { timestamps: true }
);

userSchema.pre("save", async function savePassword() {
  if (this.isModified("password")) this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.password);
};

export default mongoose.model("User", userSchema);
