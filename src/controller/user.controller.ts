import { Request, Response } from "express";
import { omit } from "lodash";
import log from "../utils/logger.util";
import { createUser } from "../service/user.service";
import { CreateUserInput } from "../schema/user.schema";

export async function createUserHandler(
  req: Request<{}, {}, CreateUserInput>,
  res: Response,
) {
  try {
    const user = await createUser(req.body);
    return res.status(201).send(omit(user, "password"));
  } catch (error: any) {
    log.error("Error creating user", error);
    return res.status(409).send({ message: error || "Error creating user" });
  }
}
