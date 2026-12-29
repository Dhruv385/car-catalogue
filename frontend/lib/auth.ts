import { cookies } from "next/headers";

export interface CurrentUser {
  email: string;
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const payload = token.split(".")[1];
    const json = Buffer.from(payload, "base64url").toString("utf-8");
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const cookieStore = await cookies();

  const accessToken = cookieStore.get("access_token")?.value;
  if (!accessToken) return null;

  const payload = decodeJwtPayload(accessToken);
  if (payload && typeof payload.email === "string") {
    return { email: payload.email };
  }

  return null;
}
