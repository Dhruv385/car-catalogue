import type { NextResponse } from "next/server";

const ACCESS_TOKEN_MAX_AGE = 900;
const REFRESH_TOKEN_MAX_AGE = 60 * 60 * 24 * 7;

const baseOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
});

export function setAuthCookies(
  res: NextResponse,
  tokens: { accessToken: string; refreshToken: string },
) {
  res.cookies.set("access_token", tokens.accessToken, {
    ...baseOptions(),
    path: "/",
    maxAge: ACCESS_TOKEN_MAX_AGE,
  });

  res.cookies.set("refresh_token", tokens.refreshToken, {
    ...baseOptions(),
    path: "/api/auth",
    maxAge: REFRESH_TOKEN_MAX_AGE,
  });
}

export function clearAuthCookies(res: NextResponse) {
  res.cookies.set("access_token", "", { ...baseOptions(), path: "/", maxAge: 0 });
  res.cookies.set("refresh_token", "", { ...baseOptions(), path: "/api/auth", maxAge: 0 });
}
