import { NextRequest, NextResponse } from "next/server";
import { visitorCountry } from "@/lib/demo-country";

/** Not cached: the country depends on the visitor, and catalog URLs include it. */
export async function GET(request: NextRequest) {
  return NextResponse.json(
    { country: visitorCountry(request.headers) },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
