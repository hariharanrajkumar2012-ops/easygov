
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import { connectDB } from "./config/db.js";
import apiRoutes from "./routes/index.js";
import {
  errorHandler,
  notFound
} from "./middleware/errorMiddleware.js";

const app = express();

app.disable("x-powered-by");

// CORS CONFIGURATION
const allowedOrigins = (
  process.env.CLIENT_ORIGIN || ""
)
  .split(",")
  .map(origin => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    if (
      !origin ||
      allowedOrigins.includes(origin.replace(/\/$/, ""))
    ) {
      return callback(null, true);
    }

    console.log("CORS BLOCKED:", origin);
    return callback(null, false);
  },

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS"
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization"
  ],

  credentials: true,
  optionsSuccessStatus: 204
};

// Middleware
app.use(cors(corsOptions));
app.use(helmet());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// Health Check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "EasyGov Backend API is running"
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server healthy"
  });
});

// API ROUTES
app.use("/api", apiRoutes);

// Error Handling
app.use(notFound);
app.use(errorHandler);

// SERVER START
const PORT = Number(process.env.PORT || 5000);

connectDB()
  .then(() => {
    app.listen(PORT, "0.0.0.0", () => {
      console.log("EasyGov API Started");
      console.log("PORT:", PORT);
      console.log("Allowed Origins:", allowedOrigins);
    });
  })
  .catch(error => {
    console.error("Database Connection Error:", error);
    process.exit(1);
  });

export default app;

