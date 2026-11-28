import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { eventController } from './event.controller';

const router = Router();

// Create Event (Organizer only)
router.post("/", auth("organizer"), eventController.createEvent);
// Get All Events (Public)
router.get("/", eventController.getAllEvents);
// Get Single Event (Public)
router.get("/:id", eventController.getSingleEvent);

export const eventRoute = router;