import userRoutes from "./modules/users/user.routes.js";

import express from "express";
import { resolve, extname } from "node:path";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { csrfProtection } from "./middleware/csrf.middleware.js";
import mongoose from "mongoose";

import authRoutes from "./modules/auth/auth.routes.js";
import propertyRoutes from "./modules/properties/property.routes.js";
import unitRoutes from "./modules/units/unit.routes.js";
import maintenanceRoutes from "./modules/maintenance/maintenance.routes.js";
import contractorRoutes from "./modules/contractors/contractor.routes.js";
import quotationRoutes from "./modules/quotations/quotation.routes.js";
import workOrderRoutes from "./modules/work-orders/workOrder.routes.js";
import expenseRoutes from "./modules/expenses/expense.routes.js";
import reportRoutes from "./modules/reports/report.routes.js";
import notificationRoutes from "./modules/notifications/notification.routes.js";
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";
import settingsRoutes from "./modules/settings/settings.routes.js";


import { env } from "./config/env.js";

import {
  notFoundMiddleware,
} from "./middleware/notFound.middleware.js";

import {
  errorMiddleware,
} from "./middleware/error.middleware.js";

const app = express();

// Security middleware

app.use(helmet());

// CORS configuration

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-PropertyCare-CSRF",
    ],
  }),
);

// CSRF protection
app.use("/api", csrfProtection);

// Request body parsing

app.use(
  express.json({
    limit: "1mb",
  }),
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  }),
);

// Cookie parser

app.use(cookieParser());

// Root endpoint

app.get("/", (_req, res, next) => {
  if (env.NODE_ENV === "production") {
    next();
    return;
  }

  res.status(200).json({
    success: true,
    message: "Welcome to PropertyCare LK API",
    version: "1.0.0",
  });
});

// Health check endpoint

app.get("/api/health", (_req, res) => {
  const databaseConnected =
    mongoose.connection.readyState === 1;

  res.status(
    databaseConnected ? 200 : 503,
  ).json({
    success: databaseConnected,

    message: databaseConnected
      ? "PropertyCare LK API is running"
      : "Database connection unavailable",

    status: databaseConnected
      ? "Healthy"
      : "Unhealthy",

    database: databaseConnected
      ? "Connected"
      : "Disconnected",

    environment: env.NODE_ENV,

    uptime: Math.floor(
      process.uptime(),
    ),

    timestamp:
      new Date().toISOString(),
  });
});

// Authentication routes

app.use(
  "/api/auth",
  authRoutes,
);

// Property routes

app.use(
  "/api/properties",
  propertyRoutes,
);

// Unit routes

app.use(
  "/api/units",
  unitRoutes,
);

// Maintenance routes

app.use(
  "/api/maintenance",
  maintenanceRoutes,
);

// Contractor routes

app.use(
  "/api/contractors",
  contractorRoutes,
);



app.use("/api/quotations", quotationRoutes);
app.use("/api/work-orders", workOrderRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/settings", settingsRoutes);

// 404 middleware

app.use("/api/admin/users", userRoutes);

// Production frontend serving
if (env.NODE_ENV === "production") {
  const clientDist = resolve(
    process.cwd(),
    "../client/dist",
  );

  // Unknown API routes must return JSON errors,
  // not the React application.
  app.use("/api", notFoundMiddleware);

  // Serve compiled frontend assets.
  app.use(
    express.static(clientDist, {
      index: false,
      dotfiles: "ignore",
    }),
  );

  // Support React Router navigation and page refresh.
  app.get("/{*spaPath}", (req, res, next) => {
    if (
      !req.accepts("html") ||
      req.path === "/assets" ||
      req.path.startsWith("/assets/") ||
      extname(req.path)
    ) {
      next();
      return;
    }

    res.set("Cache-Control", "no-cache");

    res.sendFile(
      resolve(clientDist, "index.html"),
    );
  });
}

app.use(notFoundMiddleware);

// Global error middleware

app.use(errorMiddleware);

export default app;
