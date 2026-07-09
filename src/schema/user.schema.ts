import { object, string, TypeOf } from "zod";

export const createUserSchema = object({
  body: object({
    name: string({
      error: "Name is required",
    }),
    password: string({
      error: "Password is required",
    }).min(6, "Password must be at least 6 characters long"),
    passwordConfirmation: string({
      error: "Password confirmation is required",
    }),
    email: string({
      error: "Email is required",
    }).email("Not a valid email address"),
  }).refine((data) => data.password === data.passwordConfirmation, {
    message: "Passwords do not match",
    path: ["passwordConfirmation"],
  }),
});

export type CreateUserInput = Omit<
  TypeOf<typeof createUserSchema>["body"],
  "passwordConfirmation"
>;
