import { NextRequest, NextResponse } from "next/server";
import { AUTH_API_BASE_URL } from "@/lib/constants";
import { clearAuthCookies, setAuthCookies } from "@/lib/cookies";

export async function POST(req: NextRequest) {
  const refreshToken = req.cookies.get("refresh_token")?.value;

  if (!refreshToken) {
    return NextResponse.json({ message: "No refresh token" }, { status: 401 });
  }

  const backendRes = await fetch(`${AUTH_API_BASE_URL}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });

  const data = await backendRes.json();

  if (!backendRes.ok) {
    const res = NextResponse.json(data, { status: backendRes.status });
    clearAuthCookies(res);
    return res;
  }

  const { accessToken, refreshToken: newRefreshToken, user } = data;
  const res = NextResponse.json({ user });
  setAuthCookies(res, { accessToken, refreshToken: newRefreshToken });
  return res;
}
