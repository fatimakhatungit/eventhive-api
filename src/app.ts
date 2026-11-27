import express, { Application, Request, Response } from "express";
const app: Application = express();

// Root Route
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Welcome to EventHive API!",
  });
});




export default app;