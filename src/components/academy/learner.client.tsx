"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import type { AcademyModule } from "@/academy/content";
import {
  academyProgressKey, applyEvidence, emptyEvidence, passedModule, readProgress,
} from "@/academy/progress";

const changed = "mde:academy-progress";
const button = "rounded-md border border-border bg-card px-3 py-2 text-sm font-medium hover:bg-muted";
const link = "font-medium text-primary underline underline-offset-4";

function subscribe(onChange: () => void) {
  window.addEventListener(changed, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(changed, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function snapshot() {
  try {
    return window.localStorage.getItem(academyProgressKey);
  } catch {
    return null;
  }
}

function useProgress() {
  return readProgress(useSyncExternalStore(subscribe, snapshot, () => null));
}

function save(update: (progress: ReturnType<typeof readProgress>) => void) {
  try {
    const progress = readProgress(snapshot());
    update(progress);
    localStorage.setItem(academyProgressKey, JSON.stringify(progress));
    window.dispatchEvent(new Event(changed));
    return true;
  } catch {
    return false;
  }
}

type LearnerModule = {
  id: string;
  title: string;
  href: string;
  level: number;
  objective: string;
  requires: { id: string; title: string; href: string }[];
  projectHref?: string;
  practice: { title: string; href: string };
};

export function LearningPlan({ modules, showEvidence = false }: { modules: LearnerModule[]; showEvidence?: boolean }) {
  const progress = useProgress();
  const milestones = Object.keys(progress.applied).length;
  const gapCount = modules.filter(({ id }) => !passedModule(progress, id)).length;
  const unfinished = modules.filter(({ id, level }) =>
    !passedModule(progress, id) && level >= (progress.entryLevel ?? 0)
  );
  const eligible = (module: LearnerModule) => module.requires.every(({ id }) => passedModule(progress, id));
  const next = unfinished.find((module) => progress.modules[module.id]?.startedAt)
    ?? (progress.entryLevel === undefined ? unfinished.find(eligible) : unfinished[0]);
  const recent = modules
    .flatMap((module) => {
      const latest = progress.modules[module.id]?.attempts.at(-1);
      return latest ? [{ title: module.title, href: module.href, ...latest }] : [];
    })
    .sort((a, b) => b.at.localeCompare(a.at));
  const missing = next?.requires.filter(({ id }) => !passedModule(progress, id)) ?? [];
  const nextHeading = progress.modules[next?.id ?? ""]?.startedAt ? "Continue learning" : "Recommended lesson";

  return (
    <section className="space-y-5 rounded-lg border border-border bg-card p-5 sm:p-7" aria-labelledby="academy-next">
      {next ? (
        <>
          <h2 id="academy-next" className="text-xl font-semibold">{nextHeading}</h2>
          <p className="text-sm text-muted-foreground">Current learning level L{next.level} · {gapCount} modules awaiting evidence</p>
          <h3 className="text-2xl font-semibold"><Link className={link} href={next.href}>{next.title}</Link></h3>
          <p>{next.objective}</p>
          {missing.length > 0 && <p className="text-sm">Review prerequisites when needed. {missing.map(({ id, title, href }) => <Link key={id} className={`${link} mr-3`} href={href}>{title}</Link>)}</p>}
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <li><Link className={link} href={next.practice.href}>{next.practice.title}</Link></li>
            {next.projectHref && <li><Link className={link} href={next.projectHref}>Related banking milestone</Link></li>}
          </ul>
        </>
      ) : (
        <>
          <h2 id="academy-next" className="text-xl font-semibold">Review your evidence</h2>
          <p>Each module in your selected range has a recorded study action and a passing knowledge check.</p>
          <Link className={link} href="/learn/knowledge-map">Review the full knowledge map</Link>
        </>
      )}
      <ul className="flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-4 text-sm">
        <li><Link className={link} href="/assess/diagnostic">Choose a starting point</Link></li>
        <li><Link className={link} href="/build/workspace">Saved work</Link></li>
        <li><Link className={link} href="/operate/incidents">Production incident challenge</Link></li>
        <li><Link className={link} href="/build/project/versions">{milestones} banking {milestones === 1 ? "milestone" : "milestones"} applied</Link></li>
      </ul>
      {showEvidence && (
        <div className="space-y-2 border-t border-border pt-4">
          <h3 className="font-semibold">Latest knowledge checks</h3>
          {recent.length === 0 ? <p className="text-sm text-muted-foreground">Your results appear after you submit a knowledge check.</p> :
            <ul className="space-y-2">{recent.map(({ title, href, passed }) => (
              <li key={href}><Link className={link} href={href}>{title}</Link> · {passed ? "Passed" : "Revision required"}</li>
            ))}</ul>}
        </div>
      )}
    </section>
  );
}

export function ModuleEvidencePanel({ id, check }: { id: string; check: AcademyModule["check"] }) {
  const recent = useProgress().modules[id] ?? emptyEvidence;
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState(false);
  function record(action: Parameters<typeof applyEvidence>[1]) {
    const success = save((progress) => {
      progress.modules[id] = applyEvidence(progress.modules[id] ?? emptyEvidence, action, new Date().toISOString());
    });
    setError(!success);
    return success;
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const answer = new FormData(event.currentTarget).get("answer");
    if (answer === null) return;
    const passed = Number(answer) === check.answer;
    if (record(passed ? "pass" : "retry")) {
      setFeedback(`${passed ? "Passed." : "Revision required."} ${check.reasoning}`);
    }
  }
  return (
    <section className="space-y-4 rounded-lg border border-border bg-card p-5" aria-labelledby="practice-evidence">
      <h2 id="practice-evidence" className="text-xl font-semibold">Record learning evidence</h2>
      <p className="text-sm text-muted-foreground">Progress is saved in this browser. The check records understanding of this question. Use the project and practice tasks to verify implementation.</p>
      <ul className="flex flex-wrap gap-3 text-sm">
        <li><button className={button} type="button" disabled={Boolean(recent.startedAt)} onClick={() => record("start")}>{recent.startedAt ? "Started" : "Start lesson"}</button></li>
        <li><button className={button} type="button" disabled={Boolean(recent.studiedAt)} onClick={() => record("study")}>{recent.studiedAt ? "Studied" : "Mark studied"}</button></li>
        <li><button className={button} type="button" disabled={Boolean(recent.practicedAt)} onClick={() => record("practice")}>{recent.practicedAt ? "Practiced" : "Record practice"}</button></li>
      </ul>
      <form onSubmit={submit} className="space-y-3 border-t border-border pt-4">
        <fieldset className="space-y-2">
          <legend className="mb-2 font-semibold">Knowledge check</legend>
          <p id={`${id}-question`}>{check.question}</p>
          {check.choices.map((choice, index) => (
            <label className="flex items-start gap-3 rounded-md px-2 py-1 hover:bg-muted" key={choice}>
              <input type="radio" name="answer" value={index} className="mt-1 accent-primary" required aria-describedby={`${id}-question`} />
              <span>{choice}</span>
            </label>
          ))}
        </fieldset>
        <button className={button} type="submit">Check answer</button>
      </form>
      <p role="status" className="text-sm">{feedback || (recent.attempts.length ? (recent.attempts.at(-1)?.passed ? "Last check passed." : "Last check requires revision.") : "")}</p>
      {error && <p role="alert">Your browser could not save this learning event.</p>}
    </section>
  );
}

const entryPoints = [
  ["Complete beginner", 0], ["Python or SQL developer", 1], ["Data engineering developer", 2],
  ["Senior data engineer", 4], ["Databricks specialist", 3], ["DevOps or DataOps engineer", 5],
  ["Data platform architect", 6], ["AI data engineer", 3],
] as const;

export function StartingPoint() {
  const [saved, setSaved] = useState<string>();
  function choose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const selection = new FormData(event.currentTarget).get("entry");
    const entry = entryPoints.find(([title]) => title === selection);
    if (!entry) return;
    setSaved(save((progress) => { progress.entryLevel = entry[1]; }) ? entry[0] : "");
  }
  return (
    <section className="space-y-4 rounded-lg border border-border bg-card p-5">
      <p>Choose the work you already do comfortably. Your recommendation will show any prerequisites that need review.</p>
      <form className="space-y-3" onSubmit={choose}>
        <fieldset className="space-y-2">
          <legend className="mb-2 font-semibold">What best describes your current experience?</legend>
          {entryPoints.map(([title]) => <label key={title} className="flex items-start gap-3"><input type="radio" name="entry" value={title} required className="mt-1 accent-primary" />{title}</label>)}
        </fieldset>
        <button className={button}>Update my plan</button>
      </form>
      {saved !== undefined && <p role="status">{saved ? `${saved} saved.` : "Your browser could not save this choice."}</p>}
      {saved && <Link className={link} href="/learn/my-plan">Open my learning plan</Link>}
    </section>
  );
}

export function ProjectEvidence({ version }: { version: string }) {
  const applied = useProgress().applied[version];
  const [error, setError] = useState(false);
  function record() {
    setError(!save((progress) => {
      progress.applied[version] ??= new Date().toISOString();
    }));
  }
  return (
    <>
      <button className={button} disabled={Boolean(applied)} onClick={record}>
        {applied ? "Marked as applied" : "Record completed acceptance checks"}
      </button>
      <p className="text-sm text-muted-foreground">Record your result after running and checking the project locally.</p>
      {error && <p role="alert">Your browser could not save this milestone.</p>}
    </>
  );
}
