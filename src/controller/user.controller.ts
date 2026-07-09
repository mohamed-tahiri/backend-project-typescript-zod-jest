import { Request, Response } from "express";
import { omit } from "lodash";
import log from "../utils/logger.util";
import { createUser } from "../service/user.service";
import { CreateUserInput } from "../schema/user.schema";

export async function createUserHandler(
  req: Request<Record<never, never>, Record<never, never>, CreateUserInput>,
  res: Response,
) {
  try {
    const user = await createUser(req.body);
    return res.status(201).send(omit(user, "password"));
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Error creating user";
    log.error("Error creating user" + errorMessage);
    return res
      .status(409)
      .send({ message: errorMessage || "Error creating user" });
  }
}
