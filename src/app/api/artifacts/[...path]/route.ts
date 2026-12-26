import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const ALLOWED_ORIGINS = new Set([
  'https://moderndataengineer.uk',
  'https://www.moderndataengineer.uk',
]);

function stripCorsHeaders(headers: Headers) {
  headers.delete('Access-Control-Allow-Origin');
  headers.delete('Access-Control-Allow-Methods');
  headers.delete('Access-Control-Allow-Headers');
  headers.delete('Access-Control-Allow-Credentials');
  headers.delete('Access-Control-Expose-Headers');
}

function appendVaryOrigin(headers: Headers) {
  const existing = headers.get('Vary');
  if (!existing) {
    headers.set('Vary', 'Origin');
    return;
  }
  const tokens = existing.split(',').map((t) => t.trim().toLowerCase());
  if (!tokens.includes('origin')) {
    headers.set('Vary', `${existing}, Origin`);
  }
}

const SAFE_ASSET_ENTITY_HEADERS = ['content-type', 'etag', 'last-modified', 'content-encoding'] as const;

function setCorsHeaders(headers: Headers, request: Request | NextRequest) {
  stripCorsHeaders(headers);
  // RFC 9110 §12.5.5: always emit Vary: Origin when CORS headers depend on request Origin
  // so browser/intermediary caches never poison cross-origin fetches with non-CORS entries.
  appendVaryOrigin(headers);

  const origin = request.headers.get('origin');
  if (!origin) return;

  const isLocalhost =
    process.env.NODE_ENV !== 'production' &&
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

  if (ALLOWED_ORIGINS.has(origin) || isLocalhost) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }
}

export async function OPTIONS(request: NextRequest) {
  const headers = new Headers();
  setCorsHeaders(headers, request);
  return new NextResponse(null, { status: 204, headers });
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path: pathSegments } = await params;

  // Strict path traversal defense: validate all path segments
  if (!pathSegments || pathSegments.length === 0 || pathSegments.length > 12) {
    return NextResponse.json({ error: 'Artifact path is required' }, { status: 400 });
  }

  const decodedSegments: string[] = [];
  for (const segment of pathSegments) {
    let decoded: string;
    try {
      decoded = decodeURIComponent(segment);
    } catch {
      return NextResponse.json({ error: 'Invalid artifact path encoding' }, { status: 400 });
    }
    if (
      !decoded ||
      decoded.length > 128 ||
      decoded === '..' ||
      decoded === '.' ||
      decoded.includes('/') ||
      decoded.includes('\\') ||
      decoded.includes('\0')
    ) {
      return NextResponse.json({ error: 'Path traversal attempt detected' }, { status: 400 });
    }
    decodedSegments.push(decoded);
  }

  const normalizedKey = path.posix.normalize(decodedSegments.join('/'));
  if (normalizedKey.startsWith('..') || path.posix.isAbsolute(normalizedKey)) {
    return NextResponse.json({ error: 'Path traversal attempt detected' }, { status: 400 });
  }
  if (normalizedKey.toLowerCase().endsWith('.pdf')) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  // Normalize Cache API key without query string so ?cb=<rand> cannot bust cache or amplify R2 reads
  const cacheKeyUrl = new URL(request.url);
  cacheKeyUrl.search = '';
  const cacheKey = cacheKeyUrl.toString();

  // 1. Edge Cache: Check Cloudflare Cache API first to eliminate Worker & R2 Class B reads
  const cache = typeof caches !== 'undefined' && (caches as any).default ? ((caches as any).default as Cache) : null;
  if (cache) {
    try {
      const cachedResponse = await cache.match(cacheKey);
      if (cachedResponse) {
        const response = new NextResponse(cachedResponse.body, cachedResponse);
        setCorsHeaders(response.headers, request);
        return response;
      }
    } catch {}
  }

  // 2. Try Cloudflare Workers context (Static Assets first for zero-cost Class B reads, then R2)
  try {
    const { getCloudflareContext } = await import('@opennextjs/cloudflare');
    const cloudflareContext = await getCloudflareContext({ async: true });
    const assets = (cloudflareContext?.env as any)?.ASSETS as { fetch: (req: Request) => Promise<Response> } | undefined;
    const bucket = (cloudflareContext?.env as any)?.ARTIFACTS_BUCKET as R2Bucket | undefined;

    // Check Cloudflare Static Assets (Zero Class A / Class B cost, global edge delivery)
    if (assets) {
      const assetUrl = new URL(`/_artifacts/${normalizedKey}`, request.url);
      const assetRes = await assets.fetch(new Request(assetUrl.toString()));
      if (assetRes.ok && assetRes.body) {
        const headers = new Headers();
        for (const key of SAFE_ASSET_ENTITY_HEADERS) {
          const val = assetRes.headers.get(key);
          if (val) headers.set(key, val);
        }
        setCorsHeaders(headers, request);
        if (normalizedKey.endsWith('manifest.json')) {
          headers.set('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600');
        } else {
          headers.set('Cache-Control', 'public, max-age=31536000, immutable');
        }
        if (normalizedKey.endsWith('.json')) {
          headers.set('Content-Type', 'application/json; charset=utf-8');
        }

        const response = new NextResponse(assetRes.body as any, { status: 200, headers });
        if (cache && cloudflareContext?.ctx?.waitUntil) {
          const toCache = response.clone();
          stripCorsHeaders(toCache.headers);
          cloudflareContext.ctx.waitUntil(cache.put(cacheKey, toCache));
        }
        return response;
      }
    }

    // Fallback to Cloudflare Worker R2 Bucket
    if (bucket) {
      const object = await bucket.get(normalizedKey);
      if (object) {
        const headers = new Headers();
        object.writeHttpMetadata(headers);
        headers.set('etag', object.httpEtag);
        setCorsHeaders(headers, request);

        if (normalizedKey.endsWith('manifest.json')) {
          headers.set('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600');
        } else {
          headers.set('Cache-Control', 'public, max-age=31536000, immutable');
        }

        const response = new NextResponse(object.body as any, { status: 200, headers });
        if (cache && cloudflareContext?.ctx?.waitUntil) {
          const toCache = response.clone();
          stripCorsHeaders(toCache.headers);
          cloudflareContext.ctx.waitUntil(cache.put(cacheKey, toCache));
        }
        return response;
      }
    }
  } catch {
    // getCloudflareContext is not available in Node.js dev/build context
  }

  // 2. Local Fallback for Dev Server & Vitest Testing (Strictly contained)
  const allowedBaseDirs = [
    path.resolve(process.cwd(), '.build-artifacts', 'r2'),
    path.resolve(process.cwd(), 'public', '_artifacts'),
  ];

  for (const baseDir of allowedBaseDirs) {
    const candidatePath = path.resolve(baseDir, normalizedKey);
    const rel = path.relative(baseDir, candidatePath);

    // Guard against traversing out of baseDir
    if (rel.startsWith('..') || path.isAbsolute(rel)) {
      return NextResponse.json({ error: 'Path traversal attempt detected' }, { status: 400 });
    }

    if (fs.existsSync(candidatePath) && fs.statSync(candidatePath).isFile()) {
      const realBase = fs.realpathSync(baseDir);
      const realCandidate = fs.realpathSync(candidatePath);
      if (!realCandidate.startsWith(realBase + path.sep)) {
        return NextResponse.json({ error: 'Path traversal attempt detected' }, { status: 400 });
      }
      const fileBuffer = fs.readFileSync(realCandidate);
      const headers = new Headers();
      setCorsHeaders(headers, request);

      if (normalizedKey.endsWith('.json')) {
        headers.set('Content-Type', 'application/json; charset=utf-8');
      } else if (normalizedKey.endsWith('.webp')) {
        headers.set('Content-Type', 'image/webp');
      }

      if (normalizedKey.endsWith('manifest.json')) {
        headers.set('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600');
      } else {
        headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      }

      return new NextResponse(fileBuffer, { status: 200, headers });
    }
  }

  console.warn('[artifacts] Not found:', normalizedKey);
  return NextResponse.json({ error: 'Not found' }, { status: 404 });
}
