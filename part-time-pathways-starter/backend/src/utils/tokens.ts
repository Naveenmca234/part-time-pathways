import jwt from "jsonwebtoken";
import { env } from "../config/env";

export const signAccessToken = (id: string, role: string) => {
  return jwt.sign({ id, role, type: "access" }, env.jwtSecret, { expiresIn: env.jwtExpiresIn as any });
};

export const signRefreshToken = (id: string, role: string) => {
  return jwt.sign({ id, role, type: "refresh" }, env.refreshTokenSecret, { expiresIn: env.refreshTokenExpiresIn as any });
};

export const verifyRefreshToken = (token: string) => {
  return jwt.verify(token, env.refreshTokenSecret) as { id: string; role: "WORKER" | "WORK_GIVER" | "ADMIN"; type: string };
};

export const createSixDigitOtp = () => String(Math.floor(100000 + Math.random() * 900000));
