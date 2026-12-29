import { NextRequest, NextResponse } from "next/server";
import { AUTH_API_BASE_URL } from "@/lib/constants";

export async function GET(req: NextRequest) {
  const accessToken = req.cookies.get("access_token")?.value;

  if (!accessToken) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const backendRes = await fetch(`${AUTH_API_BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  const data = await backendRes.json();
  return NextResponse.json(data, { status: backendRes.status });
}
