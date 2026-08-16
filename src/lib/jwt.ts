import { SignJWT, jwtVerify } from "jose";

export const COOKIE_NAME = "lazzat_session";

export type SessionPayload = {
  id: number;
  ism: string;
  rol: "owner" | "staff";
  login: string;
};

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("JWT_SECRET .env faylida ko'rsatilmagan");
  return new TextEncoder().encode(s);
}

export async function signSession(payload: SessionPayload) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
}

export async function verifySession(
  token: string | undefined,
): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return {
      id: payload.id as number,
      ism: payload.ism as string,
      rol: payload.rol as "owner" | "staff",
      login: payload.login as string,
    };
  } catch {
    return null;
  }
}
