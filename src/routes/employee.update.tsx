import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheckBig,
  FileUp,
  Hourglass,
  PencilLine,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader, Panel, Pill } from "@/components/sv";
import { pageHead } from "@/lib/head";
import {
  ACQUIRED_VIA,
  CATEGORIES,
  LEVELS,
  TAXONOMY,
  levelName,
  type Category,
  type Skill,
} from "@/lib/skillverse-data";
import { useStore, type SaveResult, type SkillDraft } from "@/lib/store";
import { suggestSkills, type Suggestion } from "@/lib/suggest";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/employee/update")({
  validateSearch: (search: Record<string, unknown>): { edit?: string } => {
    const e = search["edit"];
    return typeof e === "string" && e ? { edit: e } : {};
  },
  head: () =>
    pageHead(
      "Update My Skills",
      "Add or update skills in a few guided steps, with AI-assisted suggestions.",
    ),
  component: UpdateSkills,
});

const EMPTY: SkillDraft = {
  name: "",
  category: "Technical",
  level: 2,
  years: 0,
  months: 6,
  acquired: "On the job",
  applied: "",
  project: "",
  evidence: "",
  fileName: "",
  interest: true,
};

const STEPS = ["Skill", "Proficiency", "Experience", "Evidence", "Review"];
const EXAMPLE =
  "I built a Spring Boot microservice on AWS with Python RAG pipelines and Kubernetes CI/CD for Helios Bank.";
const select =
  "h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

function fromSkill(k: Skill): SkillDraft {
  return {
    id: k.id,
    name: k.name,
    category: k.category,
    level: k.level,
    years: Math.floor(k.months / 12),
    months: k.months % 12,
    acquired: k.acquired,
    applied: k.applied,
    project: k.project,
    evidence: k.evidence,
    fileName: "",
    interest: k.interest,
  };
}

function UpdateSkills() {
  const { skills, saveSkills } = useStore();
  const { edit } = Route.useSearch();
  const [form, setForm] = useState<SkillDraft>(() => {
    const k = skills.find((x) => x.id === edit);
    return k ? fromSkill(k) : EMPTY;
  });
  const [step, setStep] = useState(0);
  const [drafts, setDrafts] = useState<SkillDraft[]>([]);
  const [editing, setEditing] = useState<number | null>(null);
  const [description, setDescription] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [result, setResult] = useState<SaveResult | null>(null);

  const set = <K extends keyof SkillDraft>(key: K, value: SkillDraft[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const runSuggest = () => {
    const found = suggestSkills(description);
    setSuggestions(found);
    setPicked(found.map((f) => f.name));
  };

  const addSuggested = () => {
    const chosen = (suggestions ?? []).filter((x) => picked.includes(x.name));
    if (chosen.length === 0) return;
    const existing = new Set(drafts.map((d) => d.name.toLowerCase()));
    const fresh = chosen
      .filter((c) => !existing.has(c.name.toLowerCase()))
      .map<SkillDraft>((c) => ({
        ...EMPTY,
        name: c.name,
        category: c.category,
        project: description.trim(),
      }));
    setDrafts((d) => [...d, ...fresh]);
    setSuggestions(null);
    setDescription("");
    setStep(4);
    toast.success(
      `${fresh.length} suggested skill${fresh.length === 1 ? "" : "s"} added for review`,
    );
  };

  const next = () => {
    if (step === 0 && !form.name.trim()) {
      toast.error("Enter a skill name to continue");
      return;
    }
    if (step === 3) {
      setDrafts((d) =>
        editing !== null ? d.map((x, i) => (i === editing ? form : x)) : [...d, form],
      );
      setEditing(null);
      setForm(EMPTY);
    }
    setStep((v) => Math.min(4, v + 1));
  };

  const submit = () => {
    if (drafts.length === 0) return;
    setResult(saveSkills(drafts));
    setDrafts([]);
  };

  const restart = () => {
    setResult(null);
    setForm(EMPTY);
    setStep(0);
  };

  if (result) {
    const waiting = result.awaiting > 0;
    return (
      <div className="mx-auto max-w-2xl">
        <Panel className="text-center sm:p-10">
          <span
            className={cn(
              "mx-auto flex size-16 items-center justify-center rounded-full",
              waiting ? "bg-electric/10 text-electric" : "bg-success/12 text-success",
            )}
          >
            {waiting ? (
              <Hourglass className="size-7" aria-hidden />
            ) : (
              <CircleCheckBig className="size-7" aria-hidden />
            )}
          </span>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight">
            {waiting ? "Submitted — awaiting validation" : "Your Skills Passport has been updated"}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {result.added} skill{result.added === 1 ? "" : "s"} added and {result.updated} updated.{" "}
            {waiting
              ? `${result.awaiting} record${result.awaiting === 1 ? " has" : "s have"} evidence attached and ${result.awaiting === 1 ? "is" : "are"} now with your manager for validation.`
              : "They appear in your passport as self-declared. Add evidence any time to have them verified."}
          </p>
          <p className="mt-4">
            <Pill tone="primary">+{result.xp} XP earned</Pill>
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link to="/employee/passport">View Skills Passport</Link>
            </Button>
            <Button variant="outline" onClick={restart}>
              <Plus aria-hidden /> Add more skills
            </Button>
          </div>
        </Panel>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Update My Skills"
        subtitle="A few short steps — no long questionnaire. Add as many skills as you like before submitting."
      />

      <ol className="mb-6 grid grid-cols-5 gap-2" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined}>
            <div
              className={cn(
                "h-1.5 rounded-full transition-colors",
                i < step ? "bg-success" : i === step ? "bg-electric" : "bg-muted",
              )}
            />
            <p
              className={cn(
                "mt-2 text-xs font-medium",
                i === step ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <span className="hidden sm:inline">{i + 1}. </span>
              {s}
            </p>
          </li>
        ))}
      </ol>

      <Panel>
        {step === 0 && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-electric/25 bg-accent/60 p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-electric">
                <Sparkles className="size-4" aria-hidden /> AI skill assistant
              </p>
              <Label
                htmlFor="desc"
                className="mt-2 block text-sm font-normal text-muted-foreground"
              >
                Describe something you worked on and we'll suggest the skills it shows.
              </Label>
              <Textarea
                id="desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={EXAMPLE}
                className="mt-3 min-h-20 bg-card"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <Button type="button" onClick={runSuggest} disabled={description.trim().length < 8}>
                  <Sparkles aria-hidden /> Suggest skills
                </Button>
                <Button type="button" variant="ghost" onClick={() => setDescription(EXAMPLE)}>
                  Try an example
                </Button>
              </div>
              {suggestions && (
                <div className="mt-4 border-t border-electric/20 pt-4">
                  {suggestions.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No suggestions for that description. Add a little more detail, or enter the
                      skill yourself below.
                    </p>
                  ) : (
                    <>
                      <p className="text-sm font-medium">
                        Suggested skills — confirm the ones that apply
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {suggestions.map((sg) => {
                          const on = picked.includes(sg.name);
                          return (
                            <button
                              key={sg.name}
                              type="button"
                              aria-pressed={on}
                              onClick={() =>
                                setPicked((p) =>
                                  on ? p.filter((x) => x !== sg.name) : [...p, sg.name],
                                )
                              }
                              className={cn(
                                "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                                on
                                  ? "border-electric bg-electric text-primary-foreground"
                                  : "bg-card text-muted-foreground hover:text-foreground",
                              )}
                            >
                              {on ? (
                                <Check className="size-3.5" aria-hidden />
                              ) : (
                                <Plus className="size-3.5" aria-hidden />
                              )}
                              {sg.name}
                            </button>
                          );
                        })}
                      </div>
                      <Button
                        type="button"
                        className="mt-4"
                        onClick={addSuggested}
                        disabled={picked.length === 0}
                      >
                        Add {picked.length} confirmed skill{picked.length === 1 ? "" : "s"}
                      </Button>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="existing">Edit a skill already in your passport (optional)</Label>
                <select
                  id="existing"
                  className={cn(select, "mt-2")}
                  value={form.id ?? ""}
                  onChange={(e) => {
                    const k = skills.find((x) => x.id === e.target.value);
                    setForm(k ? fromSkill(k) : EMPTY);
                  }}
                >
                  <option value="">Add a new skill</option>
                  {skills.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.name} · L{k.level}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="name">Skill name</Label>
                <Input
                  id="name"
                  list="taxonomy"
                  className="mt-2 bg-card"
                  value={form.name}
                  placeholder="e.g. Power BI"
                  onChange={(e) => {
                    const name = e.target.value;
                    const match = TAXONOMY.find(
                      (t) => t.name.toLowerCase() === name.trim().toLowerCase(),
                    );
                    setForm((f) => ({
                      ...f,
                      name,
                      ...(match ? { category: match.category } : {}),
                    }));
                  }}
                />
                <datalist id="taxonomy">
                  {TAXONOMY.map((t) => (
                    <option key={t.name} value={t.name} />
                  ))}
                </datalist>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Not in the list? Type it anyway — new skills are welcome.
                </p>
              </div>
              <div>
                <Label htmlFor="category">Skill category</Label>
                <select
                  id="category"
                  className={cn(select, "mt-2")}
                  value={form.category}
                  onChange={(e) => set("category", e.target.value as Category)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <fieldset>
              <legend className="text-sm font-medium">
                How proficient are you in {form.name}?
              </legend>
              <div className="mt-3 grid gap-2">
                {LEVELS.map((l) => (
                  <button
                    key={l.level}
                    type="button"
                    aria-pressed={form.level === l.level}
                    onClick={() => set("level", l.level)}
                    className={cn(
                      "flex items-center gap-4 rounded-xl border p-3.5 text-left transition-colors",
                      form.level === l.level
                        ? "border-electric bg-accent"
                        : "hover:border-electric/40",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-lg text-sm font-semibold",
                        form.level === l.level
                          ? "bg-electric text-primary-foreground"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      {l.level}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">
                        Level {l.level}: {l.name}
                      </span>
                      <span className="block text-sm text-muted-foreground">{l.desc}</span>
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="grid grid-cols-2 gap-5 sm:max-w-sm">
              <div>
                <Label htmlFor="years">Years of experience</Label>
                <Input
                  id="years"
                  type="number"
                  min={0}
                  max={40}
                  className="mt-2 bg-card"
                  value={form.years}
                  onChange={(e) => set("years", Math.max(0, Number(e.target.value) || 0))}
                />
              </div>
              <div>
                <Label htmlFor="months">Months</Label>
                <Input
                  id="months"
                  type="number"
                  min={0}
                  max={11}
                  className="mt-2 bg-card"
                  value={form.months}
                  onChange={(e) =>
                    set("months", Math.min(11, Math.max(0, Number(e.target.value) || 0)))
                  }
                />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="acquired">How did you acquire this skill?</Label>
              <select
                id="acquired"
                className={cn(select, "mt-2")}
                value={form.acquired}
                onChange={(e) => set("acquired", e.target.value)}
              >
                {ACQUIRED_VIA.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="applied">Where have you applied it?</Label>
              <Input
                id="applied"
                className="mt-2 bg-card"
                value={form.applied}
                placeholder="e.g. Monthly attrition reporting"
                onChange={(e) => set("applied", e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="project">Relevant project or work experience</Label>
              <Textarea
                id="project"
                className="mt-2 min-h-28 bg-card"
                value={form.project}
                placeholder="Briefly describe what you did and the result."
                onChange={(e) => set("project", e.target.value)}
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <Label htmlFor="evidence">Certification or supporting evidence</Label>
              <Input
                id="evidence"
                className="mt-2 bg-card"
                value={form.evidence}
                placeholder="e.g. Microsoft PL-300 certificate"
                onChange={(e) => set("evidence", e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="file">Upload a certificate or document</Label>
              <label
                htmlFor="file"
                className="mt-2 flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed p-6 text-center transition-colors hover:border-electric/50 hover:bg-accent/40"
              >
                <FileUp className="size-5 text-muted-foreground" aria-hidden />
                <span className="text-sm font-medium">{form.fileName || "Choose a file"}</span>
                <span className="text-xs text-muted-foreground">PDF, JPG or PNG</span>
              </label>
              <input
                id="file"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                className="sr-only"
                onChange={(e) => set("fileName", e.target.files?.[0]?.name ?? "")}
              />
              <p className="mt-2 text-xs text-muted-foreground">
                Skills with evidence are sent to your manager for validation.
              </p>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-xl border p-4">
              <div className="min-w-0">
                <Label htmlFor="interest">I'd like to develop this skill further</Label>
                <p className="text-xs text-muted-foreground">
                  We'll use this to tailor your learning recommendations.
                </p>
              </div>
              <Switch
                id="interest"
                checked={form.interest}
                onCheckedChange={(v) => set("interest", v)}
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div>
            <h2 className="text-base font-semibold">Review before submitting</h2>
            {drafts.length === 0 ? (
              <p className="mt-3 rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                Nothing to submit yet. Add a skill to begin.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {drafts.map((d, i) => (
                  <li
                    key={`${d.name}-${i}`}
                    className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{d.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {d.category} · {d.acquired}
                        {d.years || d.months ? ` · ${d.years}y ${d.months}m` : ""}
                      </p>
                      <div className="mt-2">
                        <Pill tone={d.evidence || d.fileName ? "electric" : "muted"}>
                          {d.evidence || d.fileName ? "Evidence attached" : "Self-declared"}
                        </Pill>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <label className="sr-only" htmlFor={`lvl-${i}`}>
                        Proficiency for {d.name}
                      </label>
                      <select
                        id={`lvl-${i}`}
                        className={cn(select, "w-44")}
                        value={d.level}
                        onChange={(e) =>
                          setDrafts((all) =>
                            all.map((x, j) =>
                              j === i ? { ...x, level: Number(e.target.value) } : x,
                            ),
                          )
                        }
                      >
                        {LEVELS.map((l) => (
                          <option key={l.level} value={l.level}>
                            L{l.level} · {levelName(l.level)}
                          </option>
                        ))}
                      </select>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${d.name}`}
                        onClick={() => {
                          setForm(d);
                          setEditing(i);
                          setStep(0);
                        }}
                      >
                        <PencilLine aria-hidden />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${d.name}`}
                        onClick={() => setDrafts((all) => all.filter((_, j) => j !== i))}
                      >
                        <Trash2 aria-hidden />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                setForm(EMPTY);
                setEditing(null);
                setStep(0);
              }}
            >
              <Plus aria-hidden /> Add another skill
            </Button>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between gap-3 border-t pt-5">
          <Button
            variant="ghost"
            onClick={() => setStep((v) => Math.max(0, v - 1))}
            disabled={step === 0 || step === 4}
          >
            <ArrowLeft aria-hidden /> Back
          </Button>
          {step < 4 ? (
            <div className="flex items-center gap-3">
              {step === 0 && drafts.length > 0 ? (
                <Button variant="ghost" onClick={() => setStep(4)}>
                  Review {drafts.length} skill{drafts.length === 1 ? "" : "s"}
                </Button>
              ) : null}
              <Button onClick={next}>
                {step === 3 ? "Save skill" : "Continue"} <ArrowRight aria-hidden />
              </Button>
            </div>
          ) : (
            <Button onClick={submit} disabled={drafts.length === 0}>
              Submit {drafts.length} skill{drafts.length === 1 ? "" : "s"}
            </Button>
          )}
        </div>
      </Panel>
    </div>
  );
}
