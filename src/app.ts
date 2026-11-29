
import express, { type Application, type Request, type Response } from "express";
import cors from "cors";

import globalErrorHandler from "./middleware/error.middleware";
import { authRoute } from "./modules/auth/auth.route";
import { eventRoute } from "./modules/event/event.route";
import bookingRoute from "./modules/booking/booking.route";

const app: Application = express();

// Middleware
app.use(
  cors({
    origin: ["http://localhost:3000"],
    optionsSuccessStatus: 200,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root Route
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Welcome to EventHive API!",
  });
});

// API Routes
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingRoute);

// Global Error Handler
app.use(globalErrorHandler);

export default app;
