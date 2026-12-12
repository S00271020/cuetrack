import { argon2id, hash } from "argon2";
import { User } from "../models/user.js";

interface PublicUser {
  _id: string;
  name: string;
  email: string;
}

export class AuthService {
  async register(name: string, email: string, password: string): Promise<PublicUser> {
    // Hash the submitted password before writing anything to the database.
    const passwordHash = await hash(password, { type: argon2id });
    const user = await User.create({ name, email, passwordHash });

    // The newly created document still contains the hash, so return only public fields.
    return { _id: user._id.toString(), name: user.name, email: user.email };
  }
}
