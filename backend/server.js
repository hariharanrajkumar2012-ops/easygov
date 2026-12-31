import "dotenv/config";
import express from "express";
import { createServer } from "node:https";
import { readFileSync } from "node:fs";
import path from "node:path";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import documentRoutes from "./routes/documentRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { errorHandler, notFound } from "./middleware/errorMiddleware.js";

const app = express();
app.disable("x-powered-by");
app.use(helmet());
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("This origin is not allowed by the EasyGov API."));
  }
}));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false }));
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/admin", adminRoutes);
app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT || 5000);
const httpsPfxPath = process.env.HTTPS_PFX_PATH;
const startServer = () => {
  if (!httpsPfxPath) {
    return app.listen(port, "0.0.0.0", () => console.log(`EasyGov API listening on http://localhost:${port}`));
  }
  const pfx = readFileSync(path.resolve(process.cwd(), httpsPfxPath));
  const server = createServer({ pfx, passphrase: process.env.HTTPS_PFX_PASSPHRASE }, app);
  return server.listen(port, "0.0.0.0", () => console.log(`EasyGov API listening securely on https://10.56.155.159:${port}`));
};

connectDB()
  .then(startServer)
  .catch((error) => {
    console.error("Failed to start EasyGov API:", error.message);
    process.exitCode = 1;
  });
