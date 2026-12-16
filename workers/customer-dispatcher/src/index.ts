interface DispatchNamespace {
  get(
    name: string,
    props: Record<string, never>,
    options: { limits: { cpuMs: number; subRequests: number } },
  ): {
    fetch(request: Request): Promise<Response>;
  };
}

interface Env {
  USER_WORKERS: DispatchNamespace;
}

const WORKER_NAME_PATTERN = /^t-[a-f0-9]{24}-[a-z0-9](?:[a-z0-9-]{0,30}[a-z0-9])?$/;
const WORKER_LIMITS = {
  cpuMs: 1000,
  subRequests: 50,
};

const dispatcher = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    // Require per-tenant subdomain origin isolation (<workerName>.<dispatch-domain>) so untrusted
    // tenant responses never share a browser origin with each other or the primary site (MDE-56).
    const hostLabels = url.hostname.toLowerCase().split(".");
    const workerName = hostLabels.length >= 3 ? hostLabels[0] : "";
    if (!WORKER_NAME_PATTERN.test(workerName)) {
      return new Response("Not found", { status: 404 });
    }

    // Strip ambient credentials before forwarding to untrusted tenant isolate
    const sanitizedHeaders = new Headers(request.headers);
    sanitizedHeaders.delete("cookie");
    sanitizedHeaders.delete("authorization");

    try {
      const worker = env.USER_WORKERS.get(
        workerName,
        {},
        { limits: WORKER_LIMITS },
      );
      const upstream = await worker.fetch(
        new Request(url, {
          method: request.method,
          headers: sanitizedHeaders,
          body: request.method === "GET" || request.method === "HEAD" ? undefined : request.body,
        })
      );
      const responseHeaders = new Headers(upstream.headers);
      responseHeaders.delete("set-cookie");
      responseHeaders.set("X-Content-Type-Options", "nosniff");
      responseHeaders.set("Referrer-Policy", "no-referrer");
      responseHeaders.set("Content-Security-Policy", "sandbox; default-src 'none'");
      return new Response(upstream.body, {
        status: upstream.status,
        statusText: upstream.statusText,
        headers: responseHeaders,
      });
    } catch (error) {
      console.error("Customer Worker invocation failed", {
        workerName,
        error: error instanceof Error ? error.message : "Unknown dispatch error",
      });
      return new Response("Customer Worker invocation failed.", { status: 502 });
    }
  },
};

export default dispatcher;
