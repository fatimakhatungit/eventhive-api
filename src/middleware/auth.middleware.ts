import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import type { Role } from "../types";

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // console.log(roles); ["admin"]
      // 1-> Check if the token exists
      // 2-> Verify Token
      // 3-> Check if the user exists
      // 4-> Is the user status Active

      //console.log(req.headers.authorization);
      const token = req.headers.authorization;
      if (!token) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized access!!",
        });
      }
        const decoded = jwt.verify(token as string, process.env.JWT_SECRET as string
    ) as JwtPayload;
      // console.log(decode);

      const user = await pool.query(
        `
    SELECT * FROM users WHERE email=$1
    `,
        [decoded.email],
      );
      //   console.log(user.rows[0]);
      if (user.rowCount === 0) {
        return res.status(404).json({
          success: false,
          message: "User not found!!",
        });
      }
      if (!user.rows[0].is_active) {
        return res.status(403).json({
          success: false,
          message: "Forbidden!!",
        });
      }

      // roles = ["admin", "agent", "user"]
      // user.role = "admin"
      if (roles.length && !roles.includes(user.rows[0].role)) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized access!!",
        });
      }

      //console.log(req);  req : { body : ""}
      req.user = decoded;
      //console.log(req);  req : { body : "", user : ""}

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default auth; 