import { Router } from "express";
import type { RequestHandler } from "express";
import { AuthController } from "../controllers/auth.js";
import { authenticateJWT } from "../middleware/authenticate-jwt.js";
import { loginZSchema, registerZSchema } from "../validation/auth.js";

export const authRouter = Router();
const authController = new AuthController();

authRouter.get("/me", authenticateJWT, authController.me);

function validateAuthBody(
  schema: typeof registerZSchema | typeof loginZSchema,
  message: string,
): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse({ body: req.body });

    if (!result.success) {
      res.status(400).json({ message });
      return;
    }

    // Give the controller the values that Zod validated and normalised.
    req.body = result.data.body;
    next();
  };
}

authRouter.post(
  "/register",
  validateAuthBody(registerZSchema, "Invalid registration data"),
  authController.register,
);
authRouter.post(
  "/login",
  validateAuthBody(loginZSchema, "Invalid login data"),
  authController.login,
);
