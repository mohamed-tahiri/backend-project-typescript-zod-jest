import { Express } from "express";
import healthRoutes from "./health.routes";
import userRoutes from "./user.routes";
import sessionRoutes from "./session.routes";
import productRoutes from "./product.routes";

function routes(app: Express) {
  healthRoutes(app);
  userRoutes(app);
  sessionRoutes(app);
  productRoutes(app);
}

export default routes;
