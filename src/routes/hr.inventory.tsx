import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Search } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Meter, PageHeader, Panel, Pill } from "@/components/sv";
import { pageHead } from "@/lib/head";
import {
  CAPABILITY_INVENTORY,
  CATEGORIES,
  COMPETENCY_INVENTORY,
  INVENTORY,
  NEXORA_DATA_QUALITY,
  PEOPLE,
} from "@/lib/skillverse-data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/hr/inventory")({
  head: () =>
    pageHead(
      "Skills, Competency & Capability Inventory",
      "Nexora Technologies 45-skill taxonomy, 6 strategic capability goals, 20 profiled employees, and 34-check Data Quality ledger.",
    ),
  component: Inventory,
});

const th = "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground";
const td = "px-4 py-3 text-sm";

function Inventory() {
  const { skillsByEmployee, activeEmployeeId, lastUpdated } = useStore();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const term = q.trim().toLowerCase();

  const rows = INVENTORY.filter(
    (r) =>
      (cat === "All" || r.category === cat) &&
      (r.name.toLowerCase().includes(term) ||
        r.id.toLowerCase().includes(term) ||
        r.subCategory.toLowerCase().includes(term) ||
        r.lifecycleStage.toLowerCase().includes(term)),
  );

  const people = PEOPLE.map((p) => {
    const liveSkills = skillsByEmployee[p.id];
    if (!liveSkills) return p;
    const verified = liveSkills.filter(
      (k) => k.validation === "Manager verified" || k.validation === "Independently assessed",
    ).length;
    return {
      ...p,
      skills: liveSkills.length,
      verified,
      updated: p.id === activeEmployeeId ? lastUpdated : p.updated,
    };
  }).filter(
    (p) =>
      p.name.toLowerCase().includes(term) ||
      p.id.toLowerCase().includes(term) ||
      p.role.toLowerCase().includes(term) ||
      p.dept.toLowerCase().includes(term) ||
      p.location.toLowerCase().includes(term),
  );

  const competencies = COMPETENCY_INVENTORY.filter(
    (c) =>
      !term ||
      c.name.toLowerCase().includes(term) ||
      c.strategicGoal.toLowerCase().includes(term) ||
      c.skills.some((s) => s.toLowerCase().includes(term)),
  );

  const capabilities = CAPABILITY_INVENTORY.filter(
    (c) =>
      !term ||
      c.name.toLowerCase().includes(term) ||
      c.businessFunction.toLowerCase().includes(term),
  );

  const passedChecks = NEXORA_DATA_QUALITY.filter(
    (d) => d.overallResult.toUpperCase() === "PASS",
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skills, Competencies & Capabilities"
        subtitle="Nexora Technologies centralised inventory: 45 skills (SK001–SK045), 6 strategic goals (SG01–SG06), 20 profiled employees (NX10001–NX10020), and 34 data quality controls."
      />
      <Tabs defaultValue="skills">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <TabsList className="flex-wrap">
            <TabsTrigger value="skills">Skill Taxonomy ({INVENTORY.length})</TabsTrigger>
            <TabsTrigger value="competencies">
              Strategic Goals ({COMPETENCY_INVENTORY.length})
            </TabsTrigger>
            <TabsTrigger value="capabilities">
              Capabilities ({CAPABILITY_INVENTORY.length})
            </TabsTrigger>
            <TabsTrigger value="people">Employees ({PEOPLE.length})</TabsTrigger>
            <TabsTrigger value="quality">
              Data Quality ({passedChecks}/{NEXORA_DATA_QUALITY.length})
            </TabsTrigger>
          </TabsList>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                aria-label="Search inventory"
                placeholder="Search skills, goals or people"
                className="w-full bg-card pl-9 sm:w-64"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <select
              aria-label="Category"
              className="h-9 rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              value={cat}
              onChange={(e) => setCat(e.target.value)}
            >
              <option>All</option>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <TabsContent value="skills" className="mt-4">
          <Panel className="overflow-hidden p-0 sm:p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead className="border-b bg-muted/50">
                  <tr>
                    <th className={th}>Skill ID</th>
                    <th className={th}>Skill & Sub-Category</th>
                    <th className={th}>Stage</th>
                    <th className={th}>L3+ FTE / H3 Need</th>
                    <th className={th}>H3 Gap</th>
                    <th className={th}>Market YoY</th>
                    <th className={th}>Validated</th>
                    <th className={th}>Priority</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {rows.map((r) => (
                    <tr key={r.id} className="transition-colors hover:bg-muted/40">
                      <td className={`${td} font-mono text-xs text-muted-foreground`}>{r.id}</td>
                      <td className={td}>
                        <p className="font-medium">{r.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {r.category} · {r.subCategory}
                          {r.payPremiumPct > 0 ? ` · +${r.payPremiumPct}% pay premium` : ""}
                        </p>
                      </td>
                      <td className={`${td} text-xs text-muted-foreground`}>{r.lifecycleStage}</td>
                      <td className={`${td} font-mono text-xs tabular-nums`}>
                        {r.holders} / {r.requiredH3}
                      </td>
                      <td className={`${td} font-mono text-xs font-semibold tabular-nums`}>
                        <span
                          className={
                            r.gapH3 < -50
                              ? "text-destructive"
                              : r.gapH3 < 0
                                ? "text-warning-foreground"
                                : "text-success"
                          }
                        >
                          {r.gapH3 > 0 ? `+${r.gapH3}` : r.gapH3}
                        </span>
                      </td>
                      <td className={`${td} font-mono text-xs tabular-nums`}>
                        {r.marketGrowthYoY > 0 ? `+${r.marketGrowthYoY}%` : `${r.marketGrowthYoY}%`}
                      </td>
                      <td className={td}>
                        <div className="flex items-center gap-2">
                          <Meter value={r.verified} tone="success" className="w-16" />
                          <span className="font-mono text-xs tabular-nums text-muted-foreground">
                            {r.verified}%
                          </span>
                        </div>
                      </td>
                      <td className={td}>
                        <Pill
                          tone={
                            r.priority === "Critical"
                              ? "danger"
                              : r.priority === "High"
                                ? "warning"
                                : r.trend === "Rising"
                                  ? "electric"
                                  : "muted"
                          }
                        >
                          {r.priority}
                        </Pill>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {rows.length === 0 && (
              <p className="p-8 text-center text-sm text-muted-foreground">
                No skills match your search.
              </p>
            )}
          </Panel>
        </TabsContent>

        <TabsContent value="competencies" className="mt-4">
          <div className="grid gap-4 lg:grid-cols-2">
            {competencies.map((c) => (
              <Panel key={c.id}>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-semibold">
                    {c.goalId} · {c.strategicGoal}
                  </h2>
                  <Pill tone="electric">{c.name}</Pill>
                </div>
                <p className="mt-1.5 text-sm text-muted-foreground">{c.description}</p>
                <div className="mt-4 space-y-2.5 text-xs">
                  <p>
                    <span className="font-semibold text-foreground">Required capabilities: </span>
                    <span className="text-muted-foreground">{c.skills.join(" · ")}</span>
                  </p>
                  <p>
                    <span className="font-semibold text-foreground">Target KPI: </span>
                    <span className="text-muted-foreground">{c.indicators.join("; ")}</span>
                  </p>
                  {c.roles.length > 0 ? (
                    <p>
                      <span className="font-semibold text-foreground">Demand-driver roles: </span>
                      <span className="text-muted-foreground">{c.roles.join(" · ")}</span>
                    </p>
                  ) : null}
                  <p>
                    <span className="font-semibold text-foreground">Governance: </span>
                    <span className="text-muted-foreground">{c.criteria}</span>
                  </p>
                </div>
              </Panel>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="capabilities" className="mt-4">
          <div className="grid gap-4 lg:grid-cols-2">
            {capabilities.map((cap) => (
              <Panel key={cap.id}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {cap.id} · {cap.businessFunction}
                    </p>
                    <h2 className="mt-0.5 text-base font-semibold">{cap.name}</h2>
                  </div>
                  <Pill tone={cap.currentCoverage >= 65 ? "electric" : "warning"}>
                    {cap.currentCoverage}% H3 coverage
                  </Pill>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{cap.strategicObjective}</p>
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Current L3+ FTE: {cap.headcountCurrent}</span>
                    <span>H3 Required FTE: {cap.headcountNeeded}</span>
                  </div>
                  <Meter
                    value={cap.currentCoverage}
                    tone={cap.currentCoverage >= 65 ? "electric" : "warning"}
                  />
                  <p className="pt-1 text-xs text-muted-foreground">
                    Linked skills: {cap.competencies.join(" · ")}
                  </p>
                </div>
              </Panel>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="people" className="mt-4">
          <Panel className="overflow-hidden p-0 sm:p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px]">
                <thead className="border-b bg-muted/50">
                  <tr>
                    <th className={th}>Employee</th>
                    <th className={th}>Business Unit & Location</th>
                    <th className={th}>Perf / Potential</th>
                    <th className={th}>Skills (Valid.)</th>
                    <th className={th}>Role Fit</th>
                    <th className={th}>Risk / Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {people.map((p) => (
                    <tr key={p.id} className="transition-colors hover:bg-muted/40">
                      <td className={td}>
                        <p className="font-medium">
                          {p.name}{" "}
                          <span className="font-mono text-xs text-muted-foreground">({p.id})</span>
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {p.role} · {p.grade}
                        </p>
                      </td>
                      <td className={td}>
                        <p className="text-sm">{p.dept}</p>
                        <p className="text-xs text-muted-foreground">
                          {p.location} · {p.workMode}
                        </p>
                      </td>
                      <td className={`${td} text-xs`}>
                        <span className="font-mono font-semibold tabular-nums">
                          {p.perfRating}/5
                        </span>{" "}
                        · {p.potential}
                      </td>
                      <td className={`${td} font-mono text-xs tabular-nums`}>
                        {p.skills} ({p.verified} ver.)
                      </td>
                      <td className={td}>
                        <div className="flex items-center gap-2">
                          <Meter
                            value={p.readiness}
                            tone={
                              p.readiness >= 80
                                ? "success"
                                : p.readiness >= 60
                                  ? "electric"
                                  : "warning"
                            }
                            className="w-20"
                          />
                          <span className="font-mono text-xs tabular-nums text-muted-foreground">
                            {p.readiness}%
                          </span>
                        </div>
                      </td>
                      <td className={td}>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Pill
                            tone={
                              p.attritionRisk === "High"
                                ? "danger"
                                : p.attritionRisk === "Medium"
                                  ? "warning"
                                  : "success"
                            }
                          >
                            {p.attritionRisk} risk
                          </Pill>
                          <span className="text-[11px] text-muted-foreground">
                            {p.billableStatus}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {people.length === 0 && (
              <p className="p-8 text-center text-sm text-muted-foreground">
                No employees match your search.
              </p>
            )}
          </Panel>
        </TabsContent>

        <TabsContent value="quality" className="mt-4">
          <Panel className="overflow-hidden p-0 sm:p-0">
            <div className="flex items-center justify-between border-b bg-muted/30 px-5 py-3">
              <div>
                <p className="text-sm font-semibold">Nexora Dataset Integrity Checks</p>
                <p className="text-xs text-muted-foreground">
                  Automated referential, completeness, and domain checks from Data_Quality
                </p>
              </div>
              <Pill tone="success">
                <CheckCircle2 className="size-3" aria-hidden /> {passedChecks}/
                {NEXORA_DATA_QUALITY.length} PASS
              </Pill>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead className="border-b bg-muted/50">
                  <tr>
                    <th className={th}>ID</th>
                    <th className={th}>Dataset</th>
                    <th className={th}>Records</th>
                    <th className={th}>Completeness</th>
                    <th className={th}>Freshness</th>
                    <th className={th}>Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-sm">
                  {NEXORA_DATA_QUALITY.map((dq) => (
                    <tr key={dq.checkId} className="hover:bg-muted/30">
                      <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">
                        {dq.checkId}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs">{dq.dataset}</td>
                      <td className="px-4 py-2.5 font-mono text-xs tabular-nums">
                        {dq.recordCount.toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs tabular-nums">
                        {dq.completenessPct}%
                      </td>
                      <td className="px-4 py-2.5 text-xs text-muted-foreground">
                        {dq.freshnessStatus} ({dq.lastRefreshed})
                      </td>
                      <td className="px-4 py-2.5">
                        <Pill
                          tone={dq.overallResult.toUpperCase() === "PASS" ? "success" : "warning"}
                        >
                          {dq.overallResult}
                        </Pill>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </TabsContent>
      </Tabs>
    </div>
  );
}
