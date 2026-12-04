import { z } from "zod";

const evidence = z.object({
  startedAt: z.string().optional(),
  studiedAt: z.string().optional(),
  practicedAt: z.string().optional(),
  attempts: z.array(z.object({ at: z.string(), passed: z.boolean() })).max(20),
});

const progressSchema = z.object({
  entryLevel: z.number().int().min(0).max(6).optional(),
  modules: z.record(z.string(), evidence),
  applied: z.record(z.string(), z.string()).default({}),
});
type Progress = z.infer<typeof progressSchema>;
export type ModuleEvidence = z.infer<typeof evidence>;
type Action = "start" | "study" | "practice" | "pass" | "retry";

export const academyProgressKey = "mde.academy.progress.v1";
export const emptyEvidence: ModuleEvidence = { attempts: [] };

export function readProgress(raw: string | null): Progress {
  if (raw) {
    try {
      const result = progressSchema.safeParse(JSON.parse(raw));
      if (result.success) return result.data;
    } catch {
      // Older or damaged data cannot provide usable evidence.
    }
  }
  return { modules: {}, applied: {} };
}

export function applyEvidence(previous: ModuleEvidence, action: Action, at: string): ModuleEvidence {
  const next = { ...previous, startedAt: previous.startedAt ?? at };
  if (action === "study") next.studiedAt ??= at;
  if (action === "practice") next.practicedAt ??= at;
  if (action === "pass" || action === "retry") {
    next.attempts = [...previous.attempts, { at, passed: action === "pass" }].slice(-20);
  }
  return next;
}

export function passedModule(progress: Progress, id: string) {
  const history = progress.modules[id];
  return Boolean(history?.studiedAt && history.attempts.at(-1)?.passed);
}
