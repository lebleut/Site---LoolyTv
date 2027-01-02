import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { catalogFetch } from "./api-server";
import { visitorCountry } from "./demo-country";

type ProxyOptions = {
  allowedParams: readonly string[];
  revalidate?: number;
};

function pickQueryParams(
  request: NextRequest,
  allowedParams: readonly string[],
): URLSearchParams {
  const source = request.nextUrl.searchParams;
  const params = new URLSearchParams();

  for (const key of allowedParams) {
    const value = source.get(key);
    if (value != null && value.trim() !== "") {
      params.set(key, value.trim());
    }
  }

  return params;
}

function readInstallId(request: NextRequest): string | undefined {
  const value = request.headers.get("x-demo-install-id")?.trim();
  return value || undefined;
}

function sortedQuery(params: URLSearchParams): string {
  return [...params.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join("&");
}

export async function proxyCatalogGet(
  request: NextRequest,
  apiPath: string,
  options: ProxyOptions,
): Promise<NextResponse> {
  const usesCountry = options.allowedParams.includes("country");
  const country = visitorCountry(request.headers);
  const params = pickQueryParams(request, options.allowedParams);
  if (usesCountry) params.set("country", country);

  // The CDN caches by URL. Country must be in that URL, and a request for another
  // country must not be stored, or one family's blocked videos are served to another.
  if (usesCountry) {
    const requested = request.nextUrl.searchParams.get("country")?.trim().toUpperCase() ?? "";
    if (requested !== country) {
      const next = new URL(request.url);
      for (const [key, value] of params.entries()) next.searchParams.set(key, value);
      next.searchParams.set("country", country);
      // Keep only the normalized query so equivalent requests share one cache entry.
      next.search = sortedQuery(next.searchParams);
      const redirect = NextResponse.redirect(next, 307);
      redirect.headers.set("Cache-Control", "private, no-store");
      return redirect;
    }
  }

  const query = sortedQuery(params);
  const path = query ? `${apiPath}?${query}` : apiPath;

  try {
    const upstream = await catalogFetch(path, {
      installId: readInstallId(request),
      revalidate: options.revalidate,
    });

    if (upstream.status === 429) {
      const retryAfter = upstream.headers.get("Retry-After") ?? "60";
      return NextResponse.json(
        { message: "Too many requests", retryAfterSeconds: Number(retryAfter) || 60 },
        { status: 429, headers: { "Retry-After": retryAfter } },
      );
    }

    if (!upstream.ok) {
      const body = await upstream.text().catch(() => "");
      return NextResponse.json(
        { message: body || "Upstream error" },
        { status: upstream.status >= 400 ? upstream.status : 502 },
      );
    }

    const data = await upstream.json();
    const cacheSeconds = options.revalidate ?? 300;

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": `public, s-maxage=${cacheSeconds}, stale-while-revalidate=${cacheSeconds * 2}`,
      },
    });
  } catch {
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
