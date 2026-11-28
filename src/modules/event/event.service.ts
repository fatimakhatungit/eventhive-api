
import { pool } from "../../config/db";
import AppError from "../../errors/AppError";
import { IEvent } from "./events.interface";

// Create Event
const createEventIntoDB = async (
  payload: IEvent,
  organizerId: number,
) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = payload;

  const result = await pool.query(
    `INSERT INTO events (
      title, description, category, date,
      location, total_seats, available_seats,
      price, organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ],
  );

  return result.rows[0];
};

// Get All Events
const getAllEventsFromDB = async (search?: string) => {
  const result = await pool.query(
    `SELECT * FROM events
     WHERE (
       $1::TEXT IS NULL
       OR title ILIKE '%' || $1 || '%'
       OR description ILIKE '%' || $1 || '%'
     )
     ORDER BY created_at DESC`,
    [search || null],
  );

  return result.rows;
};

// Get Single Event
const getSingleEventFromDB = async (id: number) => {
  const result = await pool.query(
    `SELECT
      e.*,
      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer
    FROM events e
    JOIN users u ON e.organizer_id = u.id
    WHERE e.id = $1`,
    [id],
  );

  return result.rows[0];
};

// Update Event
const updateEventIntoDB = async (
  id: number,
  organizerId: number,
  payload: Partial<IEvent>,
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [id],
    );

    if (eventResult.rowCount === 0) {
      throw new AppError(404, "Event not found!");
    }

    const event = eventResult.rows[0];

    if (event.organizer_id !== organizerId) {
      throw new AppError(403, "You are not authorized!");
    }

    const allowedFields: (keyof IEvent)[] = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price",
    ];

    const fields = Object.keys(payload).filter((field) =>
      allowedFields.includes(field as keyof IEvent),
    );

    if (fields.length === 0) {
      throw new AppError(400, "At least one valid field is required!");
    }

    const values = fields.map(
      (field) => payload[field as keyof IEvent],
    );

    if (fields.includes("total_seats")) {
      const bookingResult = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold_seats
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [id],
      );

      const soldSeats = Number(bookingResult.rows[0].sold_seats);
      const newTotalSeats = Number(payload.total_seats);

      if (newTotalSeats < soldSeats) {
        throw new AppError(
          400,
          "Total seats cannot be less than already booked seats!",
        );
      }

      fields.push("available_seats");
      values.push(newTotalSeats - soldSeats);
    }

    const setClause = fields
      .map((field, index) => `${field} = $${index + 1}`)
      .join(", ");

    const result = await client.query(
      `UPDATE events
       SET ${setClause}, updated_at = NOW()
       WHERE id = $${fields.length + 1}
       RETURNING *`,
      [...values, id],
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

const deleteEventFromDB = async (
  id: number,
  organizerId: number,
) => {
  const eventResult = await pool.query(
    `SELECT id FROM events
     WHERE id = $1 AND organizer_id = $2`,
    [id, organizerId],
  );

  if (eventResult.rowCount === 0) {
    throw new AppError(404, "Event not found!");
  }

  const bookingResult = await pool.query(
    `SELECT id FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [id],
  );

  if (bookingResult.rowCount !== 0) {
    throw new AppError(
      400,
      "Cannot delete event with confirmed bookings!",
    );
  }

  await pool.query(
    `DELETE FROM events WHERE id = $1`,
    [id],
  );

  return null;
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventIntoDB,
  deleteEventFromDB,
};
