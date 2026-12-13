import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { isObjectIdOrHexString } from "mongoose";
import { getJwtSecret } from "../config/jwt.js";

export const authenticateJWT: RequestHandler = (req, res, next) => {
  const bearer = /^Bearer\s+(\S+)$/i.exec(req.get("Authorization") ?? "");
  if (!bearer) {
    res.status(401).json({ message: "Bearer token required" });
    return;
  }

  // Configuration failures should reach the global error handler.
  const secret = getJwtSecret();
  let claims: string | jwt.JwtPayload;
  try {
    claims = jwt.verify(bearer[1], secret, { algorithms: ["HS256"] });
  } catch (error) {
    if (!(error instanceof jwt.JsonWebTokenError)) throw error;

    res.status(401).json({ message: "Invalid or expired token" });
    return;
  }

  if (
    typeof claims === "string" ||
    typeof claims.exp !== "number" ||
    !isObjectIdOrHexString(claims.sub)
  ) {
    res.status(401).json({ message: "Invalid or expired token" });
    return;
  }

  // Keep the verified account ID available to the controller for this request.
  res.locals.userId = claims.sub;
  next();
};
