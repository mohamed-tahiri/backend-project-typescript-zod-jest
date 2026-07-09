import SessionModel, { SessionDocument } from "../model/session.model";
import { QueryFilter } from "mongoose";
import { signJWT, verifyJWT } from "../utils/jwt.util";
import { get } from "lodash";
import { findUser } from "./user.service";
import config from "config";

export async function createSession(userId: string, userAgent: string) {
  const session = await SessionModel.create({ user: userId, userAgent });
  return session.toJSON();
}

export async function findSessions(query: QueryFilter<SessionDocument>) {
  return SessionModel.find(query).lean();
}

export async function updateSession(
  query: QueryFilter<SessionDocument>,
  update: Partial<SessionDocument>,
) {
  return SessionModel.updateOne(query, update);
}

export async function reIssueAccessToken({
  refreshToken,
}: {
  refreshToken: string | string[] | undefined;
}) {
  if (!refreshToken || Array.isArray(refreshToken)) return false;

  const { decoded } = verifyJWT(refreshToken);

  if (!decoded || !get(decoded, "session")) return false;

  const session = await SessionModel.findById(get(decoded, "session"));

  if (!session || !session.valid) return false;

  const user = await findUser({ _id: session.user });

  if (!user) return false;

  const accessToken = signJWT(
    { ...user, session: session._id },
    { expiresIn: config.get("accessTokenTtl") }, // 15 minutes
  );
  return accessToken;
}
