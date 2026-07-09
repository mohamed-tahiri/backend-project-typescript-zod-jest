import { Express } from "express";
import {
  createUserSessionHandler,
  deleteSessionHandler,
  getUserSessionsHandler,
} from "../controller/session.controller";
import { createSessionSchema } from "../schema/session.schema";
import validate from "../middleware/validateResource";
import requireUser from "../middleware/requireUser";

function sessionRoutes(app: Express) {
  app.post(
    "/api/sessions",
    validate(createSessionSchema),
    createUserSessionHandler,
  );

  app.get("/api/sessions", requireUser, getUserSessionsHandler);
  app.delete("/api/sessions", requireUser, deleteSessionHandler);
}

export default sessionRoutes;
