import { Express, Request, Response } from "express";
import { createUserHandler } from "./controller/user.controller";
import validate from "./middleware/validateResource";
import { createUserSchema } from "./schema/user.schema";
import {
  createUserSessionHandler,
  deleteSessionHandler,
  getUserSessionsHandler,
} from "./controller/session.controller";
import { createSessionSchema } from "./schema/session.schema";
import requireUser from "./middleware/requireUser";

import {
  createProductHandler,
  deleteProductHandler,
  getProductHandler,
  updateProductHandler,
} from "./controller/product.controller";
import {
  CreateProductSchema,
  DeleteProductSchema,
  GetProductSchema,
  UpdateProductSchema,
} from "./schema/product.schema";

function routes(app: Express) {
  app.get("/health", (req: Request, res: Response) => {
    res.sendStatus(200).json({ status: "OK" });
  });

  app.post("/api/users", validate(createUserSchema), createUserHandler);

  app.post(
    "/api/sessions",
    validate(createSessionSchema),
    createUserSessionHandler,
  );

  app.get("/api/sessions", requireUser, getUserSessionsHandler);
  app.delete("/api/sessions", requireUser, deleteSessionHandler);

  app
    .route("/api/products")
    .post([requireUser, validate(CreateProductSchema)], createProductHandler);

  app
    .route("/api/products/:productId")
    .get([requireUser, validate(GetProductSchema)], getProductHandler)
    .put([requireUser, validate(UpdateProductSchema)], updateProductHandler)
    .delete([requireUser, validate(DeleteProductSchema)], deleteProductHandler);
}

export default routes;
