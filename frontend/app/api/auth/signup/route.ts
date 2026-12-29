import { NextRequest, NextResponse } from "next/server";
import { AUTH_API_BASE_URL } from "@/lib/constants";
import { setAuthCookies } from "@/lib/cookies";

export async function POST(req: NextRequest) {
  const body = await req.json();

  const backendRes = await fetch(`${AUTH_API_BASE_URL}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await backendRes.json();

  if (!backendRes.ok) {
    return NextResponse.json(data, { status: backendRes.status });
  }

  const { accessToken, refreshToken, user } = data;
  const res = NextResponse.json({ user }, { status: 201 });
  setAuthCookies(res, { accessToken, refreshToken });
  return res;
}
