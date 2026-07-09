import { object, number, string, TypeOf } from "zod";

export const payload = {
  title: string({
    error: "Title is required",
  }),
  description: string({
    error: "Description is required",
  }).min(120, "Description must be at least 120 characters long"),
  price: number({
    error: "Price is required",
  }),
  image: string({
    error: "Image URL is required",
  }),
};

export const params = {
  productId: string({
    error: "Product ID is required",
  }),
};

export const CreateProductSchema = object({
  body: object({ ...payload }),
});

export const UpdateProductSchema = object({
  params: object({ ...params }),
  body: object({ ...payload }),
});

export const GetProductSchema = object({
  params: object({ ...params }),
});

export const DeleteProductSchema = object({
  params: object({ ...params }),
});

export type CreateProductBody = TypeOf<typeof CreateProductSchema>["body"];
export type UpdateProductParams = TypeOf<typeof UpdateProductSchema>["params"];
export type UpdateProductBody = TypeOf<typeof UpdateProductSchema>["body"];
export type GetProductParams = TypeOf<typeof GetProductSchema>["params"];
export type DeleteProductParams = TypeOf<typeof DeleteProductSchema>["params"];
