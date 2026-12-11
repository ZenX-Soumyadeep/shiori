/** Server-only development catalogue. Never imported by src/. */
const PREFIX = "/__dev/catalog";
const ORIGIN = "https://api.themoviedb.org/3";
type JsonObject = Record<string, unknown>;
const object = (v: unknown): JsonObject =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as JsonObject) : {};
const array = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
export function validateCatalogRequest(request: Request): {
  path: string;
  query: URLSearchParams;
} {
  if (request.method !== "GET") throw new Error("method");
  const url = new URL(request.url);
  const path = url.pathname.slice(PREFIX.length);
  const allowed = new Set([
    "/genre/movie/list",
    "/movie/popular",
    "/search/movie",
    "/discover/movie",
    "/configuration",
    "/configuration/languages",
    "/watch/providers/movie",
  ]);
  const detail = /^\/movie\/[1-9]\d{0,8}$/.test(path);
  const extra = /^\/movie\/[1-9]\d{0,8}\/(?:videos|watch\/providers)$/.test(
    path,
  );
  if (
    !url.pathname.startsWith(PREFIX + "/") ||
    (!allowed.has(path) && !detail && !extra)
  )
    throw new Error("path");
  const keys =
    path === "/search/movie"
      ? ["query"]
      : path === "/discover/movie"
        ? [
            "with_genres",
            "with_original_language",
            "with_runtime.gte",
            "with_runtime.lte",
            "with_watch_providers",
            "watch_region",
            "page",
          ]
        : path === "/watch/providers/movie"
          ? ["watch_region"]
          : [];
  for (const key of url.searchParams.keys())
    if (!keys.includes(key) || url.searchParams.getAll(key).length !== 1)
      throw new Error("query");
  const query = new URLSearchParams();
  if (path !== "/configuration" && path !== "/configuration/languages")
    query.set("language", "en-US");
  if (path === "/search/movie") {
    const value = url.searchParams.get("query")?.trim() ?? "";
    if (!value || value.length > 120 || /[\u0000-\u001f\u007f]/.test(value))
      throw new Error("query");
    query.set("query", value);
  }
  if (path === "/discover/movie") {
    for (const key of ["with_genres", "with_watch_providers"]) {
      const value = url.searchParams.get(key);
      if (value !== null) {
        if (!/^[1-9]\d{0,5}(?:\|[1-9]\d{0,5}){0,11}$/.test(value))
          throw new Error("query");
        query.set(key, value);
      }
    }
    const language = url.searchParams.get("with_original_language");
    if (language !== null) {
      if (!/^[a-z]{2,3}$/.test(language)) throw new Error("query");
      query.set("with_original_language", language);
    }
    for (const key of ["with_runtime.gte", "with_runtime.lte"]) {
      const value = url.searchParams.get(key);
      if (value !== null) {
        if (
          !/^\d{1,3}$/.test(value) ||
          Number(value) < 1 ||
          Number(value) > 600
        )
          throw new Error("query");
        query.set(key, value);
      }
    }
    if (
      Number(query.get("with_runtime.gte") || 0) >
      Number(query.get("with_runtime.lte") || 600)
    )
      throw new Error("query");
    const region = url.searchParams.get("watch_region");
    if (region !== null) {
      if (!/^[A-Z]{2}$/.test(region)) throw new Error("query");
      query.set("watch_region", region);
    }
    if (query.has("with_watch_providers") && !region) throw new Error("query");
    const page = url.searchParams.get("page") ?? "1";
    if (!/^[1-3]$/.test(page)) throw new Error("query");
    query.set("page", page);
    query.set("sort_by", "popularity.desc");
    query.set("include_video", "false");
  }
  if (path === "/watch/providers/movie") {
    const region = url.searchParams.get("watch_region") ?? "IN";
    if (!/^[A-Z]{2}$/.test(region)) throw new Error("query");
    query.set("watch_region", region);
  }
  if (["/search/movie", "/discover/movie", "/movie/popular"].includes(path)) {
    query.set("include_adult", "false");
    if (!query.has("page")) query.set("page", "1");
  }
  return { path, query };
}
const pick = (value: unknown, fields: string[]) =>
  Object.fromEntries(fields.map((key) => [key, object(value)[key]]));
export function projectCatalogResponse(path: string, raw: unknown): unknown {
  const source = object(raw);
  const movie = (v: unknown) =>
    pick(v, [
      "id",
      "title",
      "release_date",
      "poster_path",
      "backdrop_path",
      "genre_ids",
      "genres",
      "original_language",
      "adult",
      "overview",
      "runtime",
    ]);
  if (path === "/genre/movie/list")
    return { genres: array(source.genres).map((v) => pick(v, ["id", "name"])) };
  if (path === "/configuration/languages")
    return array(raw).map((v) =>
      pick(v, ["iso_639_1", "english_name", "name"]),
    );
  if (path === "/configuration")
    return {
      images: pick(source.images, [
        "secure_base_url",
        "poster_sizes",
        "backdrop_sizes",
        "logo_sizes",
      ]),
    };
  if (path === "/watch/providers/movie")
    return {
      results: array(source.results).map((v) =>
        pick(v, ["provider_id", "provider_name", "logo_path"]),
      ),
    };
  if (path.endsWith("/videos"))
    return {
      results: array(source.results)
        .slice(0, 30)
        .map((v) => pick(v, ["site", "key", "type", "name", "official"])),
    };
  if (path.endsWith("/watch/providers"))
    return {
      results: Object.fromEntries(
        Object.entries(object(source.results))
          .filter(([key]) => /^[A-Z]{2}$/.test(key))
          .map(([key, value]) => [
            key,
            {
              link: object(value).link,
              ...Object.fromEntries(
                ["flatrate", "rent", "buy"].map((kind) => [
                  kind,
                  array(object(value)[kind])
                    .slice(0, 30)
                    .map((v) =>
                      pick(v, ["provider_id", "provider_name", "logo_path"]),
                    ),
                ]),
              ),
            },
          ]),
      ),
    };
  if (/^\/movie\/[1-9]\d*$/.test(path))
    return source.adult === true ? null : movie(raw);
  return {
    results: array(source.results)
      .filter((v) => object(v).adult !== true)
      .slice(0, 20)
      .map(movie),
  };
}
export function createCatalogProxy(
  credential: string,
  fetcher: typeof fetch = fetch,
  now = Date.now,
) {
  const cache = new Map<string, { expires: number; value: unknown }>();
  let windowStart = now();
  let requests = 0;
  const reply = (data: unknown, status = 200, retry: number | false = false) =>
    Response.json(data, {
      status,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        ...(retry ? { "Retry-After": String(retry) } : {}),
      },
    });
  return async (request: Request): Promise<Response> => {
    let parsed: ReturnType<typeof validateCatalogRequest>;
    try {
      parsed = validateCatalogRequest(request);
    } catch (e) {
      return reply(
        {
          error:
            e instanceof Error && e.message === "method"
              ? "Only catalogue GET requests are supported."
              : "Invalid catalogue operation or parameters.",
        },
        request.method === "GET" ? 400 : 405,
      );
    }
    if (!credential.trim())
      return reply(
        { error: "The local movie catalogue is not configured." },
        503,
      );
    if (request.signal.aborted)
      return reply({ error: "Cancelled catalogue request." }, 499);
    const key = parsed.path + "?" + parsed.query.toString();
    const hit = cache.get(key);
    if (hit && hit.expires > now()) return reply(hit.value);
    if (now() - windowStart > 60_000) {
      requests = 0;
      windowStart = now();
    }
    if (++requests > 40)
      return reply(
        { error: "Catalogue request limit reached. Please pause and retry." },
        429,
        Math.max(1, Math.ceil((60_000 - (now() - windowStart)) / 1000)),
      );
    try {
      const signal = AbortSignal.any([
        request.signal,
        AbortSignal.timeout(12_000),
      ]);
      for (let attempt = 0; attempt < 2; attempt++) {
        signal.throwIfAborted();
        const upstream = await fetcher(`${ORIGIN}${key}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${credential.trim()}`,
            Accept: "application/json",
          },
          signal,
          redirect: "error",
        });
        if (upstream.status === 401 || upstream.status === 403) {
          await upstream.body?.cancel();
          return reply(
            { error: "The local TMDB credential was not authorized." },
            401,
          );
        }
        if (
          (upstream.status === 429 || upstream.status >= 500) &&
          attempt === 0
        ) {
          const retryAfter = Number(upstream.headers.get("Retry-After"));
          if (
            upstream.status === 429 &&
            Number.isFinite(retryAfter) &&
            retryAfter > 2
          ) {
            await upstream.body?.cancel();
            return reply(
              { error: "TMDB requested a pause before retrying." },
              429,
              Math.min(60, Math.ceil(retryAfter)),
            );
          }
          await upstream.body?.cancel();
          await new Promise<void>((resolve, reject) => {
            const aborted = () => {
              clearTimeout(timer);
              reject(new DOMException("Cancelled", "AbortError"));
            };
            const timer = setTimeout(
              () => {
                signal.removeEventListener("abort", aborted);
                resolve();
              },
              retryAfter > 0 && retryAfter <= 2 ? retryAfter * 1000 : 400,
            );
            signal.addEventListener("abort", aborted, { once: true });
            if (signal.aborted) aborted();
          });
          continue;
        }
        if (!upstream.ok) {
          await upstream.body?.cancel();
          return reply(
            { error: "TMDB is temporarily unavailable." },
            upstream.status === 429 ? 429 : 502,
            upstream.status === 429 ? 2 : false,
          );
        }
        const reader = upstream.body?.getReader();
        if (!reader) return reply({ error: "Empty catalogue response." }, 502);
        let total = 0;
        const chunks: Uint8Array[] = [];
        while (true) {
          const chunk = await reader.read();
          if (chunk.done) break;
          total += chunk.value.length;
          if (total > 2_000_000) {
            await reader.cancel();
            return reply(
              { error: "Catalogue response exceeded the local limit." },
              502,
            );
          }
          chunks.push(chunk.value);
        }
        const bytes = new Uint8Array(total);
        let offset = 0;
        for (const chunk of chunks) {
          bytes.set(chunk, offset);
          offset += chunk.length;
        }
        const value = projectCatalogResponse(
          parsed.path,
          JSON.parse(new TextDecoder().decode(bytes)),
        );
        if (request.signal.aborted)
          return reply({ error: "Cancelled catalogue request." }, 499);
        if (cache.size >= 100) cache.delete(cache.keys().next().value ?? "");
        cache.set(key, { expires: now() + 300_000, value });
        return reply(value);
      }
    } catch {
      return reply(
        {
          error: request.signal.aborted
            ? "Cancelled catalogue request."
            : "The catalogue could not be reached.",
        },
        request.signal.aborted ? 499 : 502,
      );
    }
    return reply({ error: "Catalogue unavailable." }, 502);
  };
}
