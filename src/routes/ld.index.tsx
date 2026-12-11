import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  GraduationCap,
  Search,
  TrendingUp,
  Users,
} from "lucide-react";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Meter, PageHeader, Panel, PanelTitle, Pill, StatCard } from "@/components/sv";
import { pageHead } from "@/lib/head";
import { NEXORA_LEARNING_HISTORY, NEXORA_LEARNING_RECS } from "@/lib/skillverse-data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/ld/")({
  head: () =>
    pageHead(
      "L&D Administration Dashboard",
      "Nexora Academy 48-course catalogue, 94 learning history records, 105 personalised recommendations, and Career Quest governance.",
    ),
  component: LdDashboard,
});

const tick = { fontSize: 11, fill: "var(--muted-foreground)" };

function LdDashboard() {
  const { quests, courses } = useStore();
  const [query, setQuery] = useState("");
  const [onlyCred, setOnlyCred] = useState(false);

  const activeQuests = quests.filter((q) => q.status === "active").length;
  const completedQuests = quests.filter((q) => q.status === "completed").length;
  const needsAction = quests.filter(
    (q) => q.status === "pending_approval" || q.status === "awaiting_assessment",
  );
  const completedHistory = NEXORA_LEARNING_HISTORY.filter((h) => h.status === "Completed").length;
  const avgCompletion = Math.round(
    (completedHistory / Math.max(1, NEXORA_LEARNING_HISTORY.length)) * 100,
  );
  const avgEffectiveness = Math.round(
    courses.reduce((a, c) => a + c.effectiveness, 0) / Math.max(1, courses.length),
  );

  const chartData = courses
    .filter((c) =>
      [
        "Generative AI & LLMs",
        "Retrieval-Augmented Generation (RAG)",
        "Agentic AI Frameworks",
        "MLOps / LLMOps",
        "Cloud Security",
        "Kubernetes",
      ].includes(c.skills[0] ?? ""),
    )
    .slice(0, 6)
    .map((c) => ({
      name: (c.skills[0] ?? c.title)
        .replace("Retrieval-Augmented Generation (RAG)", "RAG")
        .replace("Agentic AI Frameworks", "Agentic AI")
        .replace("Generative AI & LLMs", "GenAI"),
      completion: c.completionRate,
      effectiveness: c.effectiveness,
    }));

  const term = query.trim().toLowerCase();
  const filteredCourses = courses.filter(
    (c) =>
      (!onlyCred || c.leadsToCredential) &&
      (!term ||
        c.title.toLowerCase().includes(term) ||
        c.id.toLowerCase().includes(term) ||
        c.provider.toLowerCase().includes(term) ||
        c.skills.some((s) => s.toLowerCase().includes(term))),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nexora Academy · L&D Portal"
        subtitle={`48 mapped courses (C001–C048) · ${NEXORA_LEARNING_HISTORY.length} historical completions/enrolments · ${NEXORA_LEARNING_RECS.length} gap-driven recommendations.`}
      >
        <Button asChild>
          <Link to="/ld/quests">
            Manage Quests & Approvals ({needsAction.length}){" "}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Button>
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={GraduationCap}
          label="Mapped Courses"
          value={String(courses.length)}
          hint={`${courses.filter((c) => c.leadsToCredential).length} credential-bearing`}
          tone="primary"
        />
        <StatCard
          icon={Users}
          label="Learning History"
          value={String(NEXORA_LEARNING_HISTORY.length)}
          hint={`${completedHistory} completed · ${NEXORA_LEARNING_RECS.length} recs`}
          tone="electric"
        />
        <StatCard
          icon={TrendingUp}
          label="History Completion"
          value={`${avgCompletion}%`}
          hint={`${activeQuests} active · ${completedQuests} validated quests`}
          tone="success"
        />
        <StatCard
          icon={Award}
          label="Learner Effectiveness"
          value={`${avgEffectiveness}%`}
          hint="Derived from learner ratings"
          tone="warning"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <PanelTitle
            title="Priority Frontier Courses: Completion vs Effectiveness"
            hint="Tracking GenAI, RAG, Agentic AI, MLOps, Cloud Security & Kubernetes programmes"
          />
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ left: -16, right: 8, top: 8 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ ...tick, fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                />
                <YAxis tick={tick} tickLine={false} axisLine={false} unit="%" />
                <Tooltip cursor={{ fill: "var(--muted)" }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  name="Completion %"
                  dataKey="completion"
                  fill="var(--electric)"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  name="Effectiveness %"
                  dataKey="effectiveness"
                  fill="var(--success)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel>
          <PanelTitle title="Awaiting L&D Action" hint="Plan approvals and practical assessments" />
          {needsAction.length === 0 ? (
            <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              <CheckCircle2 className="mx-auto mb-2 size-6 text-success" aria-hidden />
              All development plans and assessments are up to date.
            </div>
          ) : (
            <ul className="space-y-3">
              {needsAction.map((q) => (
                <li key={q.id} className="rounded-xl border p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium">{q.title}</p>
                    <Pill tone="warning">
                      {q.status === "pending_approval" ? "Plan Approval" : "Assessment"}
                    </Pill>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Learner: {q.employeeName} · Mentor: {q.mentor}
                  </p>
                  <Link
                    to="/ld/quests"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    Review & decide <ArrowRight className="size-3" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold tracking-tight">
              Nexora Academy Catalogue ({filteredCourses.length} of {courses.length} courses)
            </h2>
            <p className="text-xs text-muted-foreground">
              Every course links directly to a skill ID, proficiency progression, and provider cost
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                aria-label="Search courses"
                placeholder="Search course, skill or provider"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-56 bg-card pl-9"
              />
            </div>
            <Button
              size="sm"
              variant={onlyCred ? "default" : "outline"}
              onClick={() => setOnlyCred((v) => !v)}
            >
              Credential-bearing only
            </Button>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.slice(0, 18).map((c) => (
            <div key={c.id} className="rounded-xl border p-4">
              <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span className="truncate">
                  {c.id} · {c.provider}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 font-mono tabular-nums">
                  <Clock className="size-3" aria-hidden /> {c.hours}h
                </span>
              </div>
              <p className="mt-1.5 font-medium text-sm">{c.title}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
                <Pill tone="electric">{c.skills.join(", ")}</Pill>
                {c.levelFrom !== undefined && c.levelTo !== undefined ? (
                  <span className="font-mono text-[11px] text-muted-foreground">
                    L{c.levelFrom}→L{c.levelTo}
                  </span>
                ) : null}
                {c.leadsToCredential ? <Pill tone="success">Credential</Pill> : null}
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                {c.format} · {c.costInr ? `₹${c.costInr.toLocaleString("en-IN")}` : "Internal (₹0)"}
              </p>
              <div className="mt-3 space-y-1">
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>Effectiveness ({c.enrolments} enrolled)</span>
                  <span className="font-mono font-medium tabular-nums text-foreground">
                    {c.effectiveness}%
                  </span>
                </div>
                <Meter value={c.effectiveness} tone="success" />
              </div>
            </div>
          ))}
        </div>
        {filteredCourses.length > 18 && (
          <div className="mt-4 text-center">
            <Button asChild variant="outline" size="sm">
              <Link to="/ld/quests">
                View all {filteredCourses.length} courses in Catalogue Studio{" "}
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </Button>
          </div>
        )}
      </Panel>
    </div>
  );
}
