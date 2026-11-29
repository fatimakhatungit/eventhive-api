import type { Request, Response } from "express";
import sendResponse from "../../utils/sencResponse";
import { bookingService } from "./booking.service";

const createBooking = async (req: Request, res: Response) => {
  const result = await bookingService.createBookingIntoDB(
    req.body,
    req.user!.id, 
  );

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Booking created successfully!",
    data: result,
  });
};

export const bookingController = {
  createBooking,
};