import { Document, Types } from "mongoose";

// This strips out all the standard Mongoose Document properties/methods,
// leaving you with just your custom schema properties.
export type DocumentDefinition<T> = Omit<
  T,
  keyof Document | "any" | "equals" | "id" | "toObject" | "toJSON"
>;
