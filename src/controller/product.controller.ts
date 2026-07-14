import { Request, Response } from "express";
import {
  createProduct,
  deleteProduct,
  findAndUpdateProduct,
  findProductById,
} from "../service/product.service";
import {
  CreateProductBody,
  DeleteProductParams,
  GetProductParams,
  UpdateProductBody,
  UpdateProductParams,
} from "../schema/product.schema";

export async function createProductHandler(
  req: Request<Record<string, never>, Record<string, never>, CreateProductBody>,
  res: Response,
) {
  const userId = res.locals.user._id;

  const body = req.body;

  const product = await createProduct({ ...body, user: userId });
  return res.status(201).json(product);
}

export async function updateProductHandler(
  req: Request<UpdateProductParams, Record<string, never>, UpdateProductBody>,
  res: Response,
) {
  const userId = res.locals.user._id;

  const productId = req.params.productId;
  const update = req.body;
  const product = await findProductById({ productId, user: userId });

  if (!product) {
    return res.sendStatus(404);
  }

  if (product.user.toString() !== userId) {
    return res.sendStatus(403);
  }

  const updateProduct = await findAndUpdateProduct(
    { productId, user: userId },
    update,
    { new: true },
  );

  return res.send(updateProduct);
}

export async function getProductHandler(
  req: Request<GetProductParams>,
  res: Response,
) {
  const userId = res.locals.user._id;

  const productId = req.params.productId;

  const product = await findProductById({ productId, user: userId });

  if (!product) {
    return res.sendStatus(404);
  }

  if (product.user.toString() !== userId) {
    return res.sendStatus(403);
  }

  return res.send(product);
}

export async function deleteProductHandler(
  req: Request<DeleteProductParams>,
  res: Response,
) {
  const userId = res.locals.user._id;

  const productId = req.params.productId;

  const product = await findProductById({ productId, user: userId });

  if (!product) {
    return res.sendStatus(404);
  }

  if (product.user.toString() !== userId) {
    return res.sendStatus(403);
  }

  await deleteProduct({ productId, user: userId });

  return res.sendStatus(200);
}
