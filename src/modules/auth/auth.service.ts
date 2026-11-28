import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../../config/db";
import config from "../../config/db";
import AppError from "../../errors/AppError";

// Signup
const registerUserIntoDB = async (payload: {
  name: string;
  email: string;
  password: string;
  role?: "attendee" | "organizer";
}) => {
  const { name, email, password, role = "attendee" } = payload;

  // Check existing email
  const existingUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [email],
  );

  if (existingUser.rowCount !== 0) {
    throw new AppError(400, "Email already exists!");
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at`,
    [name, email, hashedPassword, role],
  );

  return result.rows[0];
};

// Login
const loginUserIntoDB = async (payload: {
  email: string;
  password: string;
}) => {
  const { email, password } = payload;

  const result = await pool.query(
    `SELECT id, name, email, password, role
     FROM users
     WHERE email = $1`,
    [email],
  );

  if (result.rowCount === 0) {
    throw new AppError(401, "Invalid credentials!");
  }

  const user = result.rows[0];

  const isPasswordMatched = await bcrypt.compare(
    password,
    user.password,
  );

  if (!isPasswordMatched) {
    throw new Error("Invalid credentials!");
  }

  // Assignment requirement: JWT payload only id and role
  const jwtPayload = {
    id: user.id,
    role: user.role,
  };

  const accessToken = jwt.sign(
    jwtPayload,
    config.jwt_secret,
    {
      expiresIn: config.jwt_expires_in as jwt.SignOptions["expiresIn"],
    },
  );

  // Never return password
  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  return {
    accessToken,
    user: safeUser,
  };
};

export const authService = {
  registerUserIntoDB,
  loginUserIntoDB,
};