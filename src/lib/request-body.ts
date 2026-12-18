/**
 * Bounded streaming JSON body reader for Edge/Node API routes (MDE-57).
 * Enforces byte limits incrementally on the request stream without buffering unbounded payloads.
 */
export type BoundedJsonResult<T = unknown> =
  | { ok: true; data: T; byteLength: number }
  | { ok: false; status: 400 | 413; error: string };

export async function readBoundedJson<T = unknown>(
  request: Request,
  maxBytes: number,
  label = "Request body"
): Promise<BoundedJsonResult<T>> {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader !== null) {
    const declared = Number(contentLengthHeader);
    if (Number.isFinite(declared) && declared > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: `${label} exceeds ${Math.round(maxBytes / 1024)} KB limit.`,
      };
    }
  }

  let rawText = "";
  let totalBytes = 0;

  if (request.body && typeof request.body.getReader === "function") {
    const reader = request.body.getReader();
    const decoder = new TextDecoder();
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          totalBytes += value.byteLength;
          if (totalBytes > maxBytes) {
            try {
              await reader.cancel();
            } catch {
              // ignore cancel error
            }
            return {
              ok: false,
              status: 413,
              error: `${label} exceeds ${Math.round(maxBytes / 1024)} KB limit.`,
            };
          }
          rawText += decoder.decode(value, { stream: true });
        }
      }
      rawText += decoder.decode();
    } catch {
      return { ok: false, status: 400, error: "Failed to read request body." };
    }
  } else {
    try {
      rawText = await request.text();
      totalBytes = new TextEncoder().encode(rawText).byteLength;
      if (totalBytes > maxBytes) {
        return {
          ok: false,
          status: 413,
          error: `${label} exceeds ${Math.round(maxBytes / 1024)} KB limit.`,
        };
      }
    } catch {
      return { ok: false, status: 400, error: "Failed to read request body." };
    }
  }

  try {
    const data = JSON.parse(rawText) as T;
    return { ok: true, data, byteLength: totalBytes };
  } catch {
    return { ok: false, status: 400, error: "Invalid JSON payload." };
  }
}
