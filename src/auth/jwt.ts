import jwt from "jsonwebtoken";
import { env } from "../env";

export const signAccess = (payload: object) =>
  jwt.sign(payload, env.accessSecret, { expiresIn: env.accessExp });

export const signRefresh = (payload: object) =>
  jwt.sign(payload, env.refreshSecret, { expiresIn: env.refreshExp });

export const verifyAccess = (t: string) => jwt.verify(t, env.accessSecret);
export const verifyRefresh = (t: string) => jwt.verify(t, env.refreshSecret);
