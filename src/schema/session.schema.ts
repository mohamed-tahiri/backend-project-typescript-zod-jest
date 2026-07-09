import { object, string, TypeOf } from "zod";

export const createSessionSchema = object({
  body: object({
    email: string({
      error: "Email is required",
    }),
    password: string({
      error: "Password is required",
    }),
  }),
});
