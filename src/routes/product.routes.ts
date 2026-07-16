import { Express } from "express";
import {
  createProductHandler,
  deleteProductHandler,
  getProductHandler,
  updateProductHandler,
} from "../controller/product.controller";
import {
  CreateProductSchema,
  DeleteProductSchema,
  GetProductSchema,
  UpdateProductSchema,
} from "../schema/product.schema";
import validate from "../middleware/validateResource";
import requireUser from "../middleware/requireUser";
import deserializeUser from "../middleware/deserializeUser";

function productRoutes(app: Express) {
  app.use(deserializeUser);

  app
    .route("/api/products")
    .post([requireUser, validate(CreateProductSchema)], createProductHandler);

  app
    .route("/api/products/:productId")
    .get([requireUser, validate(GetProductSchema)], getProductHandler)
    .put([requireUser, validate(UpdateProductSchema)], updateProductHandler)
    .delete([requireUser, validate(DeleteProductSchema)], deleteProductHandler);
}

export default productRoutes;
