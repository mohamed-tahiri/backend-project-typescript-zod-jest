import UserModel, { UserDocument } from "../model/user.model";
import { omit } from "lodash";
import { AnyKeys } from "mongoose";

export async function createUser(
  input: AnyKeys<
    Omit<UserDocument, "createdAt" | "updatedAt" | "comparePassword">
  >,
) {
  try {
    const user = await UserModel.create(input);
    return omit(user.toJSON(), ["password"]);
  } catch (error: any) {
    throw new Error("Error creating user: " + error.message);
  }
}

export async function validatePassword({
  email,
  password,
}: {
  email: string;
  password: string;
}) {
  const user = await UserModel.findOne({ email });

  if (!user) {
    return false;
  }

  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    return false;
  }

  return omit(user.toJSON(), ["password"]);
}

export async function findUser(query: AnyKeys<UserDocument>) {
  return UserModel.findOne(query).lean();
}
