import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  HeartPulse,
  Layers,
  Shuffle,
  TriangleAlert,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { PageHeader, Panel, PanelTitle, Pill, StatCard } from "@/components/sv";
import { pageHead } from "@/lib/head";
import {
  EMERGING_SKILLS,
  NEXORA_META,
  PROFICIENCY_DISTRIBUTION,
  SKILLS_BY_CATEGORY,
  SURVEY_SUMMARY,
  UPDATE_ACTIVITY,
  WORKFORCE_KPIS,
  WORKFORCE_RISKS,
} from "@/lib/skillverse-data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/hr/")({
  head: () =>
    pageHead(
      "Workforce Overview",
      "Live Nexora Technologies workforce capability, skill coverage, Pulse Q3 FY27 engagement, and critical risks.",
    ),
  component: Overview,
});

const tick = { fontSize: 11, fill: "var(--muted-foreground)" };

function Overview() {
  const { submissions, vacancies, quests } = useStore();
  const pending = submissions.filter((x) => x.status === "pending").length;
  const openReqs = vacancies
    .filter((v) => v.status !== "Filled")
    .reduce((sum, v) => sum + v.openings, 0);
  const completedQuests = quests.filter((q) => q.status === "completed").length;
  const k = WORKFORCE_KPIS;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nexora Workforce Overview"
        subtitle={`${NEXORA_META.organisation} · As of ${NEXORA_META.asOfDate} · ${openReqs} open requisitions across ${vacancies.length} roles · ${completedQuests} validated Career Quests.`}
      >
        <Button asChild variant="outline">
          <Link to="/hr/forecasting">Predictive Planning (H0–H3)</Link>
        </Button>
        <Button asChild>
          <Link to="/hr/validations">
            Review {pending} pending validation{pending === 1 ? "" : "s"} <ArrowRight aria-hidden />
          </Link>
        </Button>
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <StatCard
          icon={Users}
          label="Org Headcount"
          value={k.employees.toLocaleString("en-IN")}
          hint={`${k.profiledEmployees} profiled sample`}
          tone="primary"
        />
        <StatCard
          icon={Layers}
          label="Skills Tracked"
          value={String(k.skillsTracked)}
          hint="SK001–SK045"
          tone="electric"
        />
        <StatCard
          icon={BriefcaseBusiness}
          label="Open Requisitions"
          value={String(openReqs)}
          hint={`Across ${vacancies.length} roles`}
          tone="electric"
        />
        <StatCard
          icon={BadgeCheck}
          label="Skills Validated"
          value={`${k.verifiedShare}%`}
          hint="167 / 189 records"
          tone="success"
        />
        <StatCard
          icon={TriangleAlert}
          label="Critical Skill Gaps"
          value={String(k.criticalGaps)}
          hint="H3 shortage priority"
          tone="warning"
        />
        <StatCard
          icon={Shuffle}
          label="Mobility Readiness"
          value={`${k.mobilityReady}%`}
          hint={`eNPS +${SURVEY_SUMMARY.eNpsScore}`}
          tone="success"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <PanelTitle
            title="Profile updates and approvals (Jul–Dec 2026)"
            hint="101 audit trail records from Profile_Updates across HRIS, LMS, and Manager reviews"
          />
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={UPDATE_ACTIVITY} margin={{ left: -16, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="upd" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--electric)" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="var(--electric)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="ver" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--success)" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="var(--success)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tick={tick} tickLine={false} axisLine={false} />
                <YAxis tick={tick} tickLine={false} axisLine={false} />
                <Tooltip />
                <Area
                  name="Profile Updates"
                  type="monotone"
                  dataKey="updates"
                  stroke="var(--electric)"
                  strokeWidth={2}
                  fill="url(#upd)"
                />
                <Area
                  name="Approved"
                  type="monotone"
                  dataKey="verified"
                  stroke="var(--success)"
                  strokeWidth={2}
                  fill="url(#ver)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel>
          <PanelTitle title="Critical org skill gaps (H3)" hint="From Skill_Gap_Org forecast" />
          <ul className="space-y-2.5">
            {WORKFORCE_RISKS.map((r) => (
              <li key={r.skillId} className="rounded-xl border p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-medium">{r.title}</p>
                  <Pill tone={r.severity === "critical" ? "danger" : "warning"}>{r.gapH3} FTE</Pill>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{r.detail}</p>
              </li>
            ))}
          </ul>
          <Link
            to="/hr/gaps"
            className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            Open gap analysis & nudges <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </Panel>
      </div>

      {/* Pulse Q3 FY27 Survey Strip */}
      <Panel>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <HeartPulse className="size-5" aria-hidden />
            </span>
            <div>
              <h2 className="text-base font-semibold tracking-tight">
                Employee Pulse · {SURVEY_SUMMARY.wave} ({SURVEY_SUMMARY.respondents} respondents)
              </h2>
              <p className="text-xs text-muted-foreground">
                Reskilling readiness, AI tool adoption, and 12-month retention intent from
                Employee_Survey
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: "eNPS", val: `+${SURVEY_SUMMARY.eNpsScore}` },
              { label: "Engagement", val: `${SURVEY_SUMMARY.engagement}/5` },
              { label: "Reskill Willingness", val: `${SURVEY_SUMMARY.reskillWillingness}/5` },
              { label: "AI Tool Readiness", val: `${SURVEY_SUMMARY.aiReadiness}/5` },
              { label: "Intent to Stay", val: `${SURVEY_SUMMARY.intentToStayPct}%` },
              { label: "Study Capacity", val: `${SURVEY_SUMMARY.avgLearningHoursPerWeek}h/wk` },
            ].map((m) => (
              <div key={m.label} className="rounded-xl border bg-muted/30 px-3 py-2">
                <p className="text-[11px] text-muted-foreground">{m.label}</p>
                <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums">{m.val}</p>
              </div>
            ))}
          </div>
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel>
          <PanelTitle title="Skill records by category" hint="Total records vs validated" />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SKILLS_BY_CATEGORY} margin={{ left: -20, right: 4, top: 8 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="category"
                  tick={{ ...tick, fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                />
                <YAxis tick={tick} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: "var(--muted)" }} />
                <Bar
                  name="Employee Records"
                  dataKey="records"
                  fill="var(--primary)"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  name="Validated"
                  dataKey="verified"
                  fill="var(--success)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel>
          <PanelTitle
            title="Proficiency distribution"
            hint="Share of 189 employee-skill records (L1 Awareness → L5 Expert)"
          />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={PROFICIENCY_DISTRIBUTION} margin={{ left: -20, right: 4, top: 8 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="level" tick={tick} tickLine={false} axisLine={false} />
                <YAxis tick={tick} tickLine={false} axisLine={false} unit="%" />
                <Tooltip cursor={{ fill: "var(--muted)" }} />
                <Bar name="Share %" dataKey="share" fill="var(--electric)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel>
          <PanelTitle
            title="Emerging skills radar"
            hint="Market YoY demand growth & internal L3+ FTE"
          />
          <ul className="space-y-3">
            {EMERGING_SKILLS.slice(0, 6).map((e) => (
              <li key={e.skillId} className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{e.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {e.holders} L3+ FTE · {e.weeksL1ToL3} wks L1→L3 · Peak {e.horizon}
                  </p>
                </div>
                <Pill tone="success">
                  <TrendingUp className="size-3" aria-hidden /> +{e.growth}%
                </Pill>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
