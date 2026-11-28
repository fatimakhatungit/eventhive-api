import type { Request, Response } from "express";
import sendResponse from "../../utils/sencResponse";
import { eventService } from './event.service';
import AppError from "../../errors/AppError";

const createEvent = async (req: Request, res: Response) => {
  const result = await eventService.createEventIntoDB(
    req.body,
    req.user!.id,
  );

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Event created successfully!",
    data: result,
  });
};

const getAllEvents = async (req: Request, res: Response) => {
  const search = req.query.search as string | undefined;

  const result = await eventService.getAllEventsFromDB(search);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Events retrieved successfully!",
    data: result,
  });
};

const getSingleEvent = async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  const result = await eventService.getSingleEventFromDB(id);

  if (!result) {
    throw new AppError(404, "Event not found!");
  }

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event retrieved successfully!",
    data: result,
  });
};

const updateEvent = async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  const result = await eventService.updateEventIntoDB(
    id,
    req.user!.id,
    req.body,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event updated successfully!",
    data: result,
  });
};

const deleteEvent = async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  await eventService.deleteEventFromDB(id, req.user!.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event deleted successfully!",
    data: null,
  });
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};