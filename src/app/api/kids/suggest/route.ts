import { NextRequest, NextResponse } from "next/server";
import { API_URL } from "@/lib/site";

/** Parent suggestion from Grown-ups. The API key stays on the server. */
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

  const input = typeof body.input === "string" ? body.input.trim() : "";
  const mathA = Number(body.mathA);
  const mathB = Number(body.mathB);
  const mathAnswer = Number(body.mathAnswer);
  if (!input || input.length > 500 || mathAnswer !== mathA * mathB) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const apiKey = process.env.LOOLY_API_KEY?.trim() ?? "";
  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };
  if (apiKey) headers["X-Api-Key"] = apiKey;

  const upstream = await fetch(`${API_URL}/v1/suggestions`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      input: input.slice(0, 500),
      note: typeof body.note === "string" ? body.note.slice(0, 500) : undefined,
      context: {
        device: "web",
        language: typeof body.language === "string" ? body.language.slice(0, 16) : undefined,
        country: typeof body.country === "string" ? body.country.slice(0, 8) : undefined,
      },
    }),
  });

  return NextResponse.json({ ok: upstream.ok }, { status: upstream.ok ? 200 : upstream.status });
}
