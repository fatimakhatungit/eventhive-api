import { Router } from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth.middleware";

const router = Router();

router.post("/", auth(), bookingController.createBooking);

export default router;