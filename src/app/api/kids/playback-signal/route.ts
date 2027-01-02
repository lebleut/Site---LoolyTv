import { NextRequest, NextResponse } from "next/server";
import { API_URL } from "@/lib/site";

const KINDS = new Set(["blocked", "playable", "unavailable"]);

/** Embed failure from the kids player. The API key stays on the server. */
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

  const videoId = typeof body.videoId === "string" ? body.videoId.trim() : "";
  const kind = typeof body.kind === "string" ? body.kind : "";
  const deviceKey = typeof body.deviceKey === "string" ? body.deviceKey.trim() : "";
  if (!videoId || videoId.length > 32 || !KINDS.has(kind) || deviceKey.length < 8) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const apiKey = process.env.LOOLY_API_KEY?.trim() ?? "";
  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
    "X-Install-Id": deviceKey.slice(0, 80),
  };
  if (apiKey) headers["X-Api-Key"] = apiKey;

  const country = typeof body.country === "string" ? body.country.slice(0, 8) : undefined;
  const upstream = await fetch(`${API_URL}/v1/playback-signals`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      signals: [
        {
          videoId,
          playlistId: typeof body.playlistId === "string" ? body.playlistId.slice(0, 80) : undefined,
          kind,
        },
      ],
      context: { country, appVersion: "web" },
    }),
  });

  return NextResponse.json({ ok: upstream.ok }, { status: upstream.ok ? 200 : upstream.status });
}
