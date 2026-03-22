import { z } from "zod";

export const usernameValidation = z
  .string()
  .min(2, "username is too short")
  .max(20, "username cannot be longer than 20 characters")
  .regex(
    /^[a-zA-Z0-9_]{2,20}$/,
    "username can only contain letters, numbers and underscores",
  );
export const signupSchema = z.object({
  username: usernameValidation,
  email: z.string().email({ message: "email is not valid" }),
  password: z.string().min(6, { message: "password is too short" }),
});
