import "dotenv/config";
import express from "express";
import { createServer } from "node:https";
import { readFileSync } from "node:fs";
import path from "node:path";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { connectDB } from "./config/db.js";
import apiRoutes from "./routes/index.js";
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
app.use("/api", apiRoutes);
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
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors({
    origin: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.options("*", cors());
