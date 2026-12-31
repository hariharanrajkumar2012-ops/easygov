import jwt from "jsonwebtoken";
import { validationResult } from "express-validator";
import { createHash, randomInt } from "node:crypto";
import User from "../models/User.js";

function issueToken(user) {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is required");
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role };
}

function normalizePhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  return `+${digits}`;
}

function phoneLookup(phone) {
  const digits = normalizePhone(phone).replace(/\D/g, "").slice(-10);
  const formattedSuffix = digits.split("").join("[^0-9]*");
  return { phone: { $regex: `${formattedSuffix}$` } };
}

function hashOtp(code) {
  return createHash("sha256").update(code).digest("hex");
}

function smsConfigurationError() {
  if (
    process.env.NODE_ENV === "production" &&
    (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN || !process.env.TWILIO_FROM_NUMBER)
  ) {
    const error = new Error("SMS is not configured. Please use email sign-in.");
    error.status = 503;
    return error;
  }
  return null;
}

async function sendSms(phone, code) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER;
  const configurationError = smsConfigurationError();
  if (configurationError) throw configurationError;
  if (!accountSid || !authToken || !from) {
    console.log(`EasyGov development OTP for ${phone}: ${code}`);
    return code;
  }
  const body = new URLSearchParams({ To: phone, From: from, Body: `Your EasyGov login OTP is ${code}. It expires in 5 minutes.` });
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body
  });
  if (!response.ok) {
    const error = new Error("Unable to send the OTP. Please try again.");
    error.status = 503;
    throw error;
  }
  return null;
}

export async function register(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    const { name, email, password, phone = "" } = req.body;
    const existingUser = await User.findOne({ email: email.toLowerCase() }).select("+password");
    if (existingUser) {
      if (!(await existingUser.comparePassword(password))) {
        return res.status(401).json({ message: "Email or password is incorrect." });
      }
      return res.json({ token: issueToken(existingUser), user: publicUser(existingUser) });
    }

    const user = new User({ name, email, password, phone });
    const token = issueToken(user);
    await user.save();
    return res.status(201).json({ token, user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    const user = await User.findOne({ email: req.body.email.toLowerCase() }).select("+password");
    if (!user || !(await user.comparePassword(req.body.password))) return res.status(401).json({ message: "Email or password is incorrect." });
    return res.json({ token: issueToken(user), user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
}

export async function sendOtp(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    const phone = normalizePhone(req.body.phone);
    const user = await User.findOne(phoneLookup(phone));
    if (!user) return res.status(404).json({ message: "No EasyGov account is linked to this mobile number." });

    const code = String(randomInt(100000, 1000000));
    user.otpHash = hashOtp(code);
    user.otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
    user.otpAttempts = 0;
    await user.save();
    const devOtp = await sendSms(phone, code);

    return res.json({
      message: "OTP sent to your mobile number.",
      ...(process.env.NODE_ENV !== "production" && devOtp ? { devOtp } : {})
    });
  } catch (error) {
    return next(error);
  }
}

export async function verifyOtp(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    const phone = normalizePhone(req.body.phone);
    const user = await User.findOne(phoneLookup(phone)).select("+otpHash +otpExpiresAt +otpAttempts");
    if (!user || !user.otpHash || !user.otpExpiresAt) return res.status(400).json({ message: "Request a new OTP and try again." });
    if (user.otpExpiresAt.getTime() < Date.now()) return res.status(400).json({ message: "This OTP has expired. Request a new one." });
    if (user.otpAttempts >= 5) return res.status(429).json({ message: "Too many incorrect attempts. Request a new OTP." });
    if (hashOtp(req.body.otp) !== user.otpHash) {
      user.otpAttempts = (user.otpAttempts || 0) + 1;
      await user.save();
      return res.status(401).json({ message: "The OTP is incorrect." });
    }
    user.otpHash = "";
    user.otpExpiresAt = undefined;
    user.otpAttempts = 0;
    await user.save();
    return res.json({ token: issueToken(user), user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
}

export async function sendPasswordResetOtp(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    const configurationError = smsConfigurationError();
    if (configurationError) return next(configurationError);
    const phone = normalizePhone(req.body.phone);
    const user = await User.findOne(phoneLookup(phone)).select(
      "+passwordResetOtpHash +passwordResetOtpExpiresAt +passwordResetOtpAttempts"
    );
    const message = "If an account is linked to this number, a reset code has been sent.";
    if (!user) return res.json({ message });

    const code = String(randomInt(100000, 1000000));
    user.passwordResetOtpHash = hashOtp(code);
    user.passwordResetOtpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
    user.passwordResetOtpAttempts = 0;
    await user.save();

    try {
      const devOtp = await sendSms(normalizePhone(user.phone), code);
      return res.json({
        message,
        ...(process.env.NODE_ENV !== "production" && devOtp ? { devOtp } : {})
      });
    } catch (error) {
      user.passwordResetOtpHash = "";
      user.passwordResetOtpExpiresAt = undefined;
      user.passwordResetOtpAttempts = 0;
      await user.save();
      return next(error);
    }
  } catch (error) {
    return next(error);
  }
}

export async function resetPasswordWithOtp(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    const phone = normalizePhone(req.body.phone);
    const user = await User.findOne(phoneLookup(phone)).select(
      "+passwordResetOtpHash +passwordResetOtpExpiresAt +passwordResetOtpAttempts"
    );
    if (!user || !user.passwordResetOtpHash || !user.passwordResetOtpExpiresAt) {
      return res.status(400).json({ message: "Request a new reset code and try again." });
    }
    if (user.passwordResetOtpExpiresAt.getTime() < Date.now()) {
      return res.status(400).json({ message: "The reset code has expired. Request a new one." });
    }
    if (user.passwordResetOtpAttempts >= 5) {
      return res.status(429).json({ message: "Too many incorrect attempts. Request a new reset code." });
    }
    if (hashOtp(req.body.otp) !== user.passwordResetOtpHash) {
      user.passwordResetOtpAttempts += 1;
      await user.save();
      return res.status(401).json({ message: "The reset code is incorrect." });
    }

    user.password = req.body.password;
    user.passwordResetOtpHash = "";
    user.passwordResetOtpExpiresAt = undefined;
    user.passwordResetOtpAttempts = 0;
    user.otpHash = "";
    user.otpExpiresAt = undefined;
    user.otpAttempts = 0;
    const token = issueToken(user);
    await user.save();
    return res.json({ token, user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
}

export async function profile(req, res) {
  res.json({ user: publicUser(req.user) });
}
