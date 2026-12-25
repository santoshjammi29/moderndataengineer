"use client";

import { useState } from "react";
import { Container, ExternalLink, Network, ShieldCheck } from "lucide-react";

type DockerView = "dockerfile" | "compose" | "hardening";

const DOCKERFILE_SNIPPET = `# Multi-stage non-root Python 3.12 data worker
FROM python:3.12.8-slim AS builder
WORKDIR /build
COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt

FROM python:3.12.8-slim AS runtime
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
RUN groupadd -g 10001 dataeng && useradd -u 10001 -g dataeng -m dataeng
COPY --from=builder /install /usr/local
WORKDIR /app
COPY --chown=dataeng:dataeng app/ ./app/
USER 10001:10001
HEALTHCHECK --interval=30s --timeout=5s CMD python -c "import pathlib; assert pathlib.Path('/app/app/pipeline.py').exists()"
CMD ["python", "-m", "app.pipeline"]`;

const COMPOSE_SNIPPET = `services:
  postgres:
    image: postgres:16.4-alpine
    environment:
      POSTGRES_DB: warehouse
      POSTGRES_USER: etl_user
      POSTGRES_PASSWORD_FILE: /run/secrets/pg_pass
    volumes:
      - pg_data:/var/lib/postgresql/data
    networks: [data_net]
    deploy:
      resources:
        limits: { cpus: "1.0", memory: 512M }
  etl-worker:
    build: .
    depends_on: [postgres]
    volumes:
      - staging_data:/app/staging
    networks: [data_net]
    deploy:
      resources:
        limits: { cpus: "1.0", memory: 512M }
networks:
  data_net:
    driver: bridge
    internal: true
volumes:
  pg_data: {}
  staging_data: {}`;

const HARDENING_ITEMS = [
  {
    title: "Multi-Stage Build & Slim/Distroless Runtime",
    detail: "Strip gcc/build-essential in the builder stage so runtime images carry zero compilers and smaller CVE surface.",
  },
  {
    title: "Non-Root UID 10001 & Read-Only Hygiene",
    detail: "Run worker processes as unprivileged UID 10001 with PYTHONDONTWRITEBYTECODE=1 and pinned base tags.",
  },
  {
    title: "Internal Bridge Network + Named Volumes",
    detail: "Isolate Postgres on an internal Compose bridge (no host port exposure) and persist state in named volumes.",
  },
  {
    title: "Explicit CPU/Memory Limits & Healthchecks",
    detail: "Prevent runaway Pandas/DuckDB tasks from OOM-killing co-located containers on shared CI/dev runners.",
  },
];

export function DockerDataLabCard() {
  const [view, setView] = useState<DockerView>("dockerfile");

  return (
    <section
      aria-labelledby="docker-lab-heading"
      className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-4 min-w-0"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Container className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
          <h2 id="docker-lab-heading" className="text-base sm:text-lg font-bold text-balance">
            Docker for Data Engineers — Production Container Lab
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-slate-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]">
            UID 10001 · Multi-Stage · Compose
          </span>
          <a
            href="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/data-system-design/labs/docker_for_data_engineers"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)] transition"
          >
            Open Handbook Lab <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div role="tablist" aria-label="Docker lab views" className="flex flex-wrap gap-1.5">
        {[
          { id: "dockerfile" as const, label: "Multi-Stage Non-Root Dockerfile", icon: Container },
          { id: "compose" as const, label: "Compose Network & Volumes", icon: Network },
          { id: "hardening" as const, label: "Container Hardening Checklist", icon: ShieldCheck },
        ].map((t) => {
          const Icon = t.icon;
          const active = view === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setView(t.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                active
                  ? "bg-slate-700 text-white border-slate-700 e-ink:bg-transparent e-ink:border-[var(--foreground)] e-ink:text-[var(--foreground)] e-ink:underline"
                  : "bg-[var(--background)] border-[var(--border)] hover:border-[var(--primary)]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {view === "dockerfile" && (
        <pre className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 text-xs font-mono overflow-x-auto leading-relaxed">
          <code>{DOCKERFILE_SNIPPET}</code>
        </pre>
      )}

      {view === "compose" && (
        <pre className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 text-xs font-mono overflow-x-auto leading-relaxed">
          <code>{COMPOSE_SNIPPET}</code>
        </pre>
      )}

      {view === "hardening" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {HARDENING_ITEMS.map((item) => (
            <div
              key={item.title}
              className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3.5 space-y-1 min-w-0"
            >
              <div className="font-bold text-sm [overflow-wrap:anywhere]">{item.title}</div>
              <p className="text-[var(--muted-foreground)] leading-relaxed text-pretty">{item.detail}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
