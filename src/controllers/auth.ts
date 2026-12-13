import type { Request, Response } from "express";
import { AuthService } from "../services/auth.js";

const authService = new AuthService();

export class AuthController {
  me = async (_req: Request, res: Response): Promise<void> => {
    const user = await authService.findPublicUser(res.locals.userId);
    if (!user) {
      res.status(401).json({ message: "Account no longer exists" });
      return;
    }

    res.json(user);
  };

  login = async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body;

    // The service signs a token only after checking the credentials.
    const token = await authService.login(email, password);
    res.status(200).json({ token });
  };

  register = async (req: Request, res: Response): Promise<void> => {
    // The registration route will validate the request body before calling this handler.
    const { name, email, password } = req.body;

    // Wait for the service to save the account before sending 201 Created.
    const user = await authService.register(name, email, password);
    res.status(201).json(user);
  };
}
