import { Schema, model } from "mongoose";

export interface User {
  email: string;
  name: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<User>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    name: { type: String, required: true },
    passwordHash: { type: String, required: true, select: false }, // Exclude passwordHash from query results by default
  },
  {
    // Enable timestamps for createdAt and updatedAt fields
    timestamps: true,
  },
);

export const User = model<User>("User", userSchema);
