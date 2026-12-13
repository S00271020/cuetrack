import { argon2id, hash, verify } from "argon2";
import jwt from "jsonwebtoken";
import { mongo } from "mongoose";
import { getJwtExpiry, getJwtSecret } from "../config/jwt.js";
import { User } from "../models/user.js";

interface PublicUser {
  _id: string;
  name: string;
  email: string;
}

export class DuplicateEmailError extends Error {
  constructor() {
    super("An account with this email already exists");
    this.name = "DuplicateEmailError";
  }
}

export class InvalidCredentialsError extends Error {
  constructor() {
    super("Invalid email or password");
    this.name = "InvalidCredentialsError";
  }
}

export class AuthService {
  async login(email: string, password: string): Promise<string> {
    const user = await this.verifyCredentials(email, password);
    const secret = getJwtSecret();

    // The subject identifies the account. The expiry comes from server configuration.
    return jwt.sign({ email: user.email }, secret, {
      algorithm: "HS256",
      subject: user._id,
      expiresIn: getJwtExpiry(),
    });
  }

  async findPublicUser(userId: string): Promise<PublicUser | null> {
    const user = await User.findById(userId).select("_id name email");
    if (!user) return null;

    return { _id: user._id.toString(), name: user.name, email: user.email };
  }

  async register(name: string, email: string, password: string): Promise<PublicUser> {
    // Hash the submitted password before writing anything to the database.
    const passwordHash = await hash(password, { type: argon2id });
    try {
      const user = await User.create({ name, email, passwordHash });

      // The newly created document still contains the hash, so return only public fields.
      return { _id: user._id.toString(), name: user.name, email: user.email };
    } catch (error) {
      // The unique index also catches duplicates when requests arrive together.
      if (error instanceof mongo.MongoServerError && error.code === 11000 && error.keyPattern?.email === 1) {
        throw new DuplicateEmailError();
      }

      throw error;
    }
  }

  async verifyCredentials(email: string, password: string): Promise<PublicUser> {
    // Login needs the hash, which the model normally excludes from queries.
    const user = await User.findOne({ email }).select("+passwordHash");

    // Use the same error for an unknown email and a wrong password.
    if (!user || !(await verify(user.passwordHash, password))) {
      throw new InvalidCredentialsError();
    }

    return { _id: user._id.toString(), name: user.name, email: user.email };
  }
}
