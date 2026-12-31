
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import { connectDB } from "./config/db.js";
import apiRoutes from "./routes/index.js";
import { errorHandler, notFound } from "./middleware/errorMiddleware.js";

const app = express();

app.disable("x-powered-by");

// FRONTEND URL
const allowedOrigins = (process.env.CLIENT_ORIGIN || "")
  .split(",")
  .map(origin => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ""))) {
      return callback(null, true);
    }

    console.log("CORS BLOCKED:", origin);
    return callback(null, false);
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
  optionsSuccessStatus: 204
};

// CORS MUST COME BEFORE ROUTES
app.use(cors(corsOptions));

app.use(helmet());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// API ROUTES
app.use("/api", apiRoutes);

// ERROR HANDLING
app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT || 5000);

connectDB()
  .then(() => {
    app.listen(port, "0.0.0.0", () => {
      console.log(`EasyGov API running on port ${port}`);
      console.log("Allowed Origins:", allowedOrigins);
    });
  })
  .catch(error => {
    console.error("Database connection failed:", error);
    process.exit(1);
  });

export default app;

