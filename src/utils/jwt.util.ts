import jwt from "jsonwebtoken";
import config from "config";

const privateKey = config.get<string>("privateKey");
const publicKey = config.get<string>("publicKey");

export function signJWT(object: object, options?: jwt.SignOptions | undefined) {
  return jwt.sign(object, privateKey, {
    algorithm: "RS256",
    ...(options && options),
  });
}

export function verifyJWT(token: string) {
  try {
    const decoded = jwt.verify(token, publicKey);
    return {
      valid: true,
      expired: false,
      decoded,
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Error creating user";
    return {
      valid: false,
      expired: errorMessage === "jwt expired",
      decoded: null,
    };
  }
}
