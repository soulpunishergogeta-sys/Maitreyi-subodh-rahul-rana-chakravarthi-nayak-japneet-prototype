import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BadgeCheck,
  Briefcase,
  CalendarClock,
  Download,
  Loader2,
  MapPin,
  PencilLine,
  Quote,
  UserRound,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { LevelPips, PageHeader, Panel, PanelTitle, Pill, ValidationBadge } from "@/components/sv";
import { pageHead } from "@/lib/head";
import { buildPassportPdf, downloadBlob } from "@/lib/passport-pdf";
import {
  CATEGORIES,
  getEmployeeCertifications,
  getEmployeeCompetencies,
  getEmployeeEndorsements,
  getEmployeeProjects,
  getEmployeeWorkExperience,
  levelName,
} from "@/lib/skillverse-data";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/employee/passport")({
  validateSearch: (search: Record<string, unknown>): { category?: string } => {
    const c = search["category"];
    return typeof c === "string" && c ? { category: c } : {};
  },
  head: () =>
    pageHead(
      "Digital Skills Passport",
      "Your verified skills, competencies, certifications, work history, and project contributions.",
    ),
  component: Passport,
});

function Passport() {
  const { activeEmployee, skills, lastUpdated, history, targetRole } = useStore();
  const { category } = Route.useSearch();
  const active = CATEGORIES.find((c) => c === category);
  const shown = active ? skills.filter((k) => k.category === active) : skills;
  const [busy, setBusy] = useState(false);

  const certifications = useMemo(
    () => getEmployeeCertifications(activeEmployee.id),
    [activeEmployee.id],
  );
  const projects = useMemo(() => getEmployeeProjects(activeEmployee.id), [activeEmployee.id]);
  const endorsements = useMemo(
    () => getEmployeeEndorsements(activeEmployee.id),
    [activeEmployee.id],
  );
  const workExp = useMemo(() => getEmployeeWorkExperience(activeEmployee.id), [activeEmployee.id]);
  const competencies = useMemo(() => getEmployeeCompetencies(skills), [skills]);

  const skillGrowth = useMemo(() => {
    const total = skills.length;
    return [
      { period: "2022", skills: Math.max(2, Math.round(total * 0.38)) },
      { period: "2023", skills: Math.max(3, Math.round(total * 0.52)) },
      { period: "2024", skills: Math.max(4, Math.round(total * 0.68)) },
      { period: "H1 2025", skills: Math.max(5, Math.round(total * 0.78)) },
      { period: "H2 2025", skills: Math.max(6, Math.round(total * 0.86)) },
      { period: "H1 2026", skills: Math.max(6, Math.round(total * 0.93)) },
      { period: "Dec 2026", skills: total },
    ];
  }, [skills.length]);

  useEffect(() => {
    void import("jspdf");
  }, []);

  const download = async () => {
    setBusy(true);
    try {
      const blob = await buildPassportPdf(skills, lastUpdated, activeEmployee.id);
      downloadBlob(blob, `Skills-Passport-${activeEmployee.name.replace(/\s+/g, "-")}.pdf`);
      toast.success(`Skills Passport downloaded for ${activeEmployee.name}`);
    } catch {
      toast.error("We couldn't create the PDF. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const chip = "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Digital Skills Passport"
        subtitle={`Living, verified capability record for ${activeEmployee.name} (${activeEmployee.id}) — yours to grow and share internally.`}
      >
        <Button variant="outline" asChild>
          <Link to="/employee/update">
            <PencilLine aria-hidden /> Update skills
          </Link>
        </Button>
        <Button onClick={download} disabled={busy}>
          {busy ? <Loader2 className="animate-spin" aria-hidden /> : <Download aria-hidden />}{" "}
          Download PDF
        </Button>
      </PageHeader>

      <section className="overflow-hidden rounded-3xl border bg-card shadow-soft">
        <div className="bg-hero h-24" />
        <div className="-mt-10 flex flex-col gap-5 px-6 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex min-w-0 items-end gap-4">
            <span className="flex size-20 shrink-0 items-center justify-center rounded-2xl border-4 border-card bg-primary text-2xl font-semibold text-primary-foreground">
              {activeEmployee.initials}
            </span>
            <div className="min-w-0 pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-xl font-semibold tracking-tight">
                  {activeEmployee.name}
                </p>
                <Pill tone="primary">{activeEmployee.grade}</Pill>
                <Pill tone="electric">{activeEmployee.billableStatus}</Pill>
              </div>
              <p className="truncate text-sm text-muted-foreground">
                {activeEmployee.role} · {activeEmployee.department} · Target:{" "}
                <span className="font-medium text-foreground">{targetRole}</span>
              </p>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                Career interests: {activeEmployee.careerInterests.join(" · ")} · Experience:{" "}
                {activeEmployee.totalExperienceYrs} yrs ({activeEmployee.tenureYears} yrs at Nexora)
              </p>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
            {[
              { icon: UserRound, k: "Employee ID", v: activeEmployee.id },
              {
                icon: MapPin,
                k: "Location",
                v: `${activeEmployee.location} (${activeEmployee.workMode})`,
              },
              { icon: BadgeCheck, k: "Manager", v: activeEmployee.manager },
              { icon: CalendarClock, k: "Last updated", v: activeEmployee.lastProfileUpdate },
            ].map((d) => (
              <div key={d.k}>
                <dt className="flex items-center gap-1 text-xs text-muted-foreground">
                  <d.icon className="size-3" aria-hidden /> {d.k}
                </dt>
                <dd className="font-medium">{d.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Panel>
        <PanelTitle
          title="Skills inventory"
          hint={`${shown.length} of ${skills.length} skills shown · Proficiency scale: 1 Awareness → 5 Expert`}
        />
        <div
          className="mb-5 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter skills by category"
        >
          <Link
            to="/employee/passport"
            className={cn(
              chip,
              !active
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            All
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c}
              to="/employee/passport"
              search={{ category: c }}
              className={cn(
                chip,
                active === c
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {c}
            </Link>
          ))}
        </div>
        {shown.length === 0 ? (
          <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
            No {active?.toLowerCase()} skills recorded yet. Add one from Update Skills.
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((k) => (
              <li
                key={k.id}
                className="group rounded-xl border p-4 transition-colors hover:border-electric/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{k.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {k.category}
                      {k.skillId ? ` · ${k.skillId}` : ""}
                    </p>
                  </div>
                  <Link
                    to="/employee/update"
                    search={{ edit: k.id }}
                    aria-label={`Edit ${k.name}`}
                    className="shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <PencilLine className="size-3.5" aria-hidden />
                  </Link>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <LevelPips level={k.level} />
                  <span className="text-xs font-medium">
                    L{k.level} · {levelName(k.level)}
                  </span>
                </div>
                <p className="mt-2 truncate text-xs text-muted-foreground">
                  {k.evidence || k.applied}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <ValidationBadge status={k.validation} />
                  <span className="text-xs text-muted-foreground">Updated {k.updated}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <PanelTitle
            title="Competency profile"
            hint="Current capability average across skill clusters vs target"
          />
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={competencies} outerRadius="72%">
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                />
                <Radar
                  name="Target"
                  dataKey="target"
                  stroke="var(--warning)"
                  fill="var(--warning)"
                  fillOpacity={0.12}
                  strokeDasharray="4 4"
                />
                <Radar
                  name="Current"
                  dataKey="current"
                  stroke="var(--electric)"
                  fill="var(--electric)"
                  fillOpacity={0.3}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel>
          <PanelTitle
            title="Skills acquired over time"
            hint="Cumulative skills tracked in passport"
          />
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={skillGrowth} margin={{ left: -20, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="growth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--electric)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--electric)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="period"
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="skills"
                  stroke="var(--electric)"
                  strokeWidth={2}
                  fill="url(#growth)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <PanelTitle
            title="Completed Courses & Certifications"
            hint={`${certifications.length} records from Nexora Learning History`}
          />
          {certifications.length === 0 ? (
            <p className="text-sm text-muted-foreground">No completed courses logged yet.</p>
          ) : (
            <ul className="space-y-3">
              {certifications.map((c) => (
                <li
                  key={c.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{c.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.issuer} · {c.date}
                      {c.score ? ` · Score ${c.score}%` : ""}
                      {c.credentialId ? ` · ${c.credentialId}` : ""}
                    </p>
                  </div>
                  {c.verified ? (
                    <Pill tone="success">Verified</Pill>
                  ) : (
                    <Pill tone="electric">Completed</Pill>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel>
          <PanelTitle
            title="Work Experience & Endorsements"
            hint="HRIS career history and project contribution feedback"
          />
          <ul className="space-y-3">
            {workExp.map((w) => (
              <li key={w.experienceId} className="flex items-start gap-3 rounded-xl border p-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-electric">
                  <Briefcase className="size-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium">{w.jobTitle}</p>
                  <p className="text-xs text-muted-foreground">
                    {w.organisation} · {w.industryBu} ({w.experienceType})
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                    {w.startDate} – {w.endDate} · {w.durationYrs} yrs
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <ul className="mt-4 space-y-3">
            {endorsements.slice(0, 2).map((e, i) => (
              <li key={`${e.by}-${i}`} className="rounded-xl bg-muted/60 p-4">
                <Quote className="mb-1.5 size-4 text-electric" aria-hidden />
                <p className="text-sm">{e.note}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">{e.by}</span> · {e.role} · {e.skill}{" "}
                  · {e.date}
                </p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <PanelTitle
            title="Project Contributions"
            hint={`${projects.length} client & internal engagements from Project_Contributions`}
          />
          {projects.length === 0 ? (
            <p className="text-sm text-muted-foreground">No project contributions logged yet.</p>
          ) : (
            <ul className="space-y-4">
              {projects.map((p) => (
                <li key={p.id} className="rounded-xl border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium">{p.name}</p>
                    <Pill tone={p.status === "Active" ? "electric" : "success"}>{p.status}</Pill>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {p.client} ({p.industry}) · {p.role} · {p.period} · Rated {p.rating}/5
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">{p.outcome}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {p.skills.map((k) => (
                      <Pill key={k} tone="primary">
                        {k}
                      </Pill>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel>
          <PanelTitle
            title="Profile Update & Validation Audit Log"
            hint="Live audit log from Profile_Updates & validation events"
          />
          <ol className="relative space-y-5 border-l pl-5">
            {history.map((h, idx) => (
              <li key={`${h.title}-${idx}`} className="relative">
                <span className="absolute -left-[26px] top-1.5 size-2.5 rounded-full bg-success ring-4 ring-card" />
                <p className="text-xs text-muted-foreground">{h.date}</p>
                <p className="text-sm font-medium">{h.title}</p>
                <p className="text-xs text-muted-foreground">{h.detail}</p>
              </li>
            ))}
          </ol>
        </Panel>
      </div>
    </div>
  );
}
