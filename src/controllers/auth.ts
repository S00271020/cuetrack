import type { Request, Response } from "express";
import { AuthService } from "../services/auth.js";

const authService = new AuthService();

export class AuthController {
  register = async (req: Request, res: Response): Promise<void> => {
    // The registration route will validate the request body before calling this handler.
    const { name, email, password } = req.body;

    // Wait for the service to save the account before sending 201 Created.
    const user = await authService.register(name, email, password);
    res.status(201).json(user);
  };
}
