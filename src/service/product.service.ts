import { QueryFilter, UpdateQuery } from "mongoose";
import ProductModel, { ProductDocument } from "../model/product.model";
import { DocumentDefinition } from "../utils/types.util";

export async function createProduct(
  productData: DocumentDefinition<
    Omit<ProductDocument, "createdAt" | "updatedAt" | "productId">
  >,
) {
  return await ProductModel.create(productData);
}

export async function findProductById(
  query: QueryFilter<ProductDocument>,
  options: object = { lean: true },
) {
  return await ProductModel.findOne(query, {}, options);
}

export async function findAndUpdateProduct(
  query: QueryFilter<ProductDocument>,
  update: UpdateQuery<ProductDocument>,
  options: object = { lean: true },
) {
  return await ProductModel.findOneAndUpdate(query, update, options);
}

export async function deleteProduct(query: QueryFilter<ProductDocument>) {
  return await ProductModel.deleteOne(query);
}
