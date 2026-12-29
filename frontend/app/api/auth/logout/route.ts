import { NextRequest, NextResponse } from "next/server";
import { AUTH_API_BASE_URL } from "@/lib/constants";
import { clearAuthCookies } from "@/lib/cookies";

export async function POST(req: NextRequest) {
  const refreshToken = req.cookies.get("refresh_token")?.value;

  await fetch(`${AUTH_API_BASE_URL}/auth/logout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });

  const res = NextResponse.json({ message: "Logged out" });
  clearAuthCookies(res);
  return res;
}
