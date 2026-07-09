import { get } from "lodash";
import { Request, Response, NextFunction } from "express";
import { verifyJWT } from "../utils/jwt.util";
import { reIssueAccessToken } from "../service/session.service";

const deserializeUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const accessToken = get(req, "headers.authorization", "").replace(
    /^Bearer\s/,
    "",
  );

  const refreshToken = get(req, "headers.x-refresh");

  if (!accessToken) {
    return res.status(403).json({ error: "Access token missing" });
  }

  try {
    const { decoded, expired } = verifyJWT(accessToken);
    if (!decoded) {
      return res.status(403).json({ error: "Invalid access token" });
    }

    if (decoded) {
      res.locals.user = decoded;
      return next();
    }

    if (expired && refreshToken) {
      const newAccessToken = await reIssueAccessToken({ refreshToken });

      if (!newAccessToken) {
        return res.status(403).json({ error: "Invalid refresh token" });
      }
      res.setHeader("x-access-token", newAccessToken);

      const result = verifyJWT(newAccessToken);
      res.locals.user = result.decoded;
      return next();
    }
  } catch (error) {
    return res.status(403).json({ error: "Invalid access token" });
  }
};

export default deserializeUser;
