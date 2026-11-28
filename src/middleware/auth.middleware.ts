
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "../config/db";
import AppError from "../errors/AppError";
import type { Role } from "../types";

const auth = (...roles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader) {
        throw new AppError(401, "You are not authorized!");
      }

      const token = authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : authHeader;

      if (!token) {
        throw new AppError(401, "Invalid token!");
      }

      const decoded = jwt.verify(
        token,
        config.jwt_secret,
      ) as {
        id: number;
        role: Role;
      };

      if (
        typeof decoded.id !== "number" ||
        !["attendee", "organizer"].includes(decoded.role)
      ) {
        throw new AppError(401, "Invalid token payload!");
      }

      if (roles.length && !roles.includes(decoded.role)) {
        throw new AppError(403, "Forbidden access!");
      }

      req.user = {
        id: decoded.id,
        role: decoded.role,
      };

      next();
    } catch (error) {
  if (error instanceof AppError) {
    next(error);
  } else if (error instanceof jwt.JsonWebTokenError) {
    next(new AppError(401, "Invalid or expired token!"));
  } else {
    next(error);
  }
}
  };
};

export default auth;
