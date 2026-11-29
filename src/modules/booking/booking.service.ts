import { pool } from "../../config/db";
import { IBooking } from "./booking.interface";
import AppError from "../../errors/AppError";

const createBookingIntoDB = async (
  payload: IBooking,
  attendeeId: number,
) => {
  const { event_id, tickets_booked } = payload;

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      `SELECT * FROM events
       WHERE id = $1
       FOR UPDATE`,
      [event_id],
    );

    if (eventResult.rowCount === 0) {
      throw new AppError(404, "Event not found!");
    }

    const event = eventResult.rows[0];

    if (event.organizer_id === attendeeId) {
      throw new AppError(403, "You cannot book your own event!");
    }

    if (new Date(event.date) <= new Date()) {
      throw new AppError(400, "This event has already passed!");
    }

    if (
      !Number.isInteger(tickets_booked) ||
      tickets_booked <= 0
    ) {
      throw new AppError(400, "Tickets must be greater than zero!");
    }

    if (event.available_seats < tickets_booked) {
      throw new AppError(400, "Not enough available seats!");
    }

    const totalPrice = Number(event.price) * tickets_booked;

    const bookingResult = await client.query(
      `INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price
      )
      VALUES ($1, $2, $3, $4)
      RETURNING *`,
      [event_id, attendeeId, tickets_booked, totalPrice],
    );

    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1,
           updated_at = NOW()
       WHERE id = $2`,
      [tickets_booked, event_id],
    );

    await client.query("COMMIT");

    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getMyBookingsFromDB = async (userId: number) => {
  const result = await pool.query(
    `SELECT
      b.*,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event
    FROM bookings b
    JOIN events e ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC`,
    [userId],
  );

  return result.rows;
};

const cancelBookingIntoDB = async (
  bookingId: number,
  attendeeId: number,
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const bookingResult = await client.query(
      `SELECT * FROM bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId],
    );

    if (bookingResult.rowCount === 0) {
      throw new AppError(404, "Booking not found!");
    }

    const booking = bookingResult.rows[0];

    if (booking.attendee_id !== attendeeId) {
      throw new AppError(403, "You are not authorized!");
    }

    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking already cancelled!");
    }

    const eventResult = await client.query(
      `SELECT * FROM events
       WHERE id = $1
       FOR UPDATE`,
      [booking.event_id],
    );

    const event = eventResult.rows[0];

    if (new Date(event.date) <= new Date()) {
      throw new AppError(400, "Cannot cancel booking after event has passed!");
    }

    const result = await client.query(
      `UPDATE bookings
       SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [bookingId],
    );

    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1,
           updated_at = NOW()
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id],
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  createBookingIntoDB,
  getMyBookingsFromDB,
  cancelBookingIntoDB,
};