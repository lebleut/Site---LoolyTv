import { NextRequest, NextResponse } from "next/server";
import { API_URL } from "@/lib/site";

const REASONS = new Set(["inappropriate", "not_kids", "broken", "spam", "other"]);

/** Parent report from Grown-ups. The API key stays on the server. */
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const playlistId = typeof body.playlistId === "string" ? body.playlistId.trim() : "";
  const reason = typeof body.reason === "string" ? body.reason : "";
  const mathA = Number(body.mathA);
  const mathB = Number(body.mathB);
  const mathAnswer = Number(body.mathAnswer);
  const deviceKey = typeof body.deviceKey === "string" ? body.deviceKey.trim() : "";
  if (!playlistId || !REASONS.has(reason) || !deviceKey || mathAnswer !== mathA * mathB) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const apiKey = process.env.LOOLY_API_KEY?.trim() ?? "";
  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };
  if (apiKey) headers["X-Api-Key"] = apiKey;

  const upstream = await fetch(`${API_URL}/v1/reports`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      playlistId,
      playlistTitle: typeof body.playlistTitle === "string" ? body.playlistTitle.slice(0, 300) : undefined,
      reason,
      mathA,
      mathB,
      mathAnswer,
      context: {
        deviceKey: deviceKey.slice(0, 80),
        device: "web",
        language: typeof body.language === "string" ? body.language.slice(0, 16) : undefined,
        country: typeof body.country === "string" ? body.country.slice(0, 8) : undefined,
      },
    }),
  });

  return NextResponse.json({ ok: upstream.ok }, { status: upstream.ok ? 200 : upstream.status });
}
