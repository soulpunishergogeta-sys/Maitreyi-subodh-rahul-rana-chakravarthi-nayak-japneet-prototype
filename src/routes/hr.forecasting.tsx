import { createFileRoute } from "@tanstack/react-router";
import {
  AlertCircle,
  BarChart3,
  LineChart as LineChartIcon,
  Shuffle,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Slider } from "@/components/ui/slider";
import { PageHeader, Panel, PanelTitle, Pill, StatCard } from "@/components/sv";
import { pageHead } from "@/lib/head";
import {
  NEXORA_LABOR_MARKET_ROLES,
  NEXORA_META,
  NEXORA_PLANNING_HORIZONS,
  NEXORA_ROLES,
  NEXORA_WORKFORCE_DEMAND,
  NEXORA_WORKFORCE_GAP_FORECAST,
  NEXORA_WORKFORCE_SUPPLY,
  WORKFORCE_SCENARIOS,
  type ForecastHorizon,
  type ScenarioKey,
} from "@/lib/skillverse-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/hr/forecasting")({
  head: () =>
    pageHead(
      "Predictive Workforce Planning",
      "Forecast Nexora H0–H3 role supply vs demand across 4 strategic scenarios (S1–S4) and balance internal reskilling vs external hiring.",
    ),
  component: PredictivePlanning,
});

const tick = { fontSize: 11, fill: "var(--muted-foreground)" };

const SUPPLY_BY_ID = new Map(NEXORA_WORKFORCE_SUPPLY.map((s) => [s.roleId, s]));
const DEMAND_BY_ID = new Map(NEXORA_WORKFORCE_DEMAND.map((d) => [d.roleId, d]));
const GAP_BY_ID = new Map(NEXORA_WORKFORCE_GAP_FORECAST.map((g) => [g.roleId, g]));
const MARKET_BY_ID = new Map(NEXORA_LABOR_MARKET_ROLES.map((m) => [m.roleId, m]));

function PredictivePlanning() {
  const [horizon, setHorizon] = useState<ForecastHorizon>("H3");
  const [scenarioKey, setScenarioKey] = useState<ScenarioKey>("S1");
  const [reskillOverride, setReskillOverride] = useState<number | null>(null);
  const [attritionOverride, setAttritionOverride] = useState<number | null>(null);

  const scenario =
    WORKFORCE_SCENARIOS.find((s) => s.key === scenarioKey) ?? WORKFORCE_SCENARIOS[0]!;
  const horizonMeta =
    NEXORA_PLANNING_HORIZONS.find((h) => h.horizonId === horizon) ?? NEXORA_PLANNING_HORIZONS[3]!;

  const activeReskillPct = reskillOverride ?? Math.round(scenario.reskillShare * 100);
  const activeAttritionMult = attritionOverride ?? scenario.attritionMultiplier;

  const horizonWeight = horizon === "H0" ? 0 : horizon === "H1" ? 0.35 : horizon === "H2" ? 0.7 : 1;

  const roleProjections = useMemo(() => {
    return NEXORA_ROLES.map((role) => {
      const sup = SUPPLY_BY_ID.get(role.roleId);
      const dem = DEMAND_BY_ID.get(role.roleId);
      const baseGap = GAP_BY_ID.get(role.roleId);
      const market = MARKET_BY_ID.get(role.roleId);

      const h0 = sup?.currentHeadcountH0 ?? 0;
      const baseSupply =
        horizon === "H0"
          ? h0
          : horizon === "H1"
            ? (sup?.projectedSupplyH1 ?? h0)
            : horizon === "H2"
              ? (sup?.projectedSupplyH2 ?? h0)
              : (sup?.projectedSupplyH3 ?? h0);

      // Adjust supply if attrition multiplier differs from 1.0
      const rawAtt = sup?.annualAttritionRate ?? 0.12;
      const attRate = rawAtt > 1 ? rawAtt / 100 : rawAtt;
      const attritionDelta = (activeAttritionMult - 1) * attRate;
      const years = horizon === "H0" ? 0 : horizon === "H1" ? 1 : horizon === "H2" ? 2 : 3;
      const projectedSupply = Math.max(
        5,
        Math.round(baseSupply * Math.max(0.55, 1 - attritionDelta * years * 0.6)),
      );

      const baseDemand =
        horizon === "H0"
          ? (dem?.budgetedPositionsH0 ?? h0)
          : horizon === "H1"
            ? (dem?.demandH1 ?? h0)
            : horizon === "H2"
              ? (dem?.demandH2 ?? h0)
              : (dem?.demandH3 ?? h0);

      const groupDeltaPct = scenario.demandChanges[role.scenarioGroup] ?? 0;
      const projectedDemand = Math.max(
        5,
        Math.round(baseDemand * (1 + (groupDeltaPct / 100) * horizonWeight)),
      );

      const netGap = projectedSupply - projectedDemand; // negative = shortage, positive = surplus
      const shortage = netGap < 0 ? Math.abs(netGap) : 0;
      const surplus = netGap > 0 ? netGap : 0;
      const reskillable = Math.round(shortage * (activeReskillPct / 100));
      const externalHire = Math.max(0, shortage - reskillable);

      return {
        roleId: role.roleId,
        role: role.jobTitle,
        bu: role.businessUnit,
        scenarioGroup: role.scenarioGroup,
        h0,
        projectedSupply,
        projectedDemand,
        netGap,
        shortage,
        surplus,
        reskillable,
        externalHire,
        buildVsBuy: market?.buildVsBuySignal ?? baseGap?.suggestedAction ?? "Build + Buy",
        scarcity: market?.talentScarcityIndex ?? 6,
        timeToHire: market?.avgTimeToHireDays ?? 45,
        status: baseGap?.statusH3 ?? (netGap < 0 ? "Shortage" : "Balanced"),
      };
    }).sort((a, b) => a.netGap - b.netGap);
  }, [horizon, horizonWeight, scenario, activeAttritionMult, activeReskillPct]);

  const timelineData = useMemo(() => {
    const periods: { code: ForecastHorizon; label: string; weight: number; years: number }[] = [
      { code: "H0", label: "H0 (Now)", weight: 0, years: 0 },
      { code: "H1", label: "H1 (0–12m)", weight: 0.35, years: 1 },
      { code: "H2", label: "H2 (12–24m)", weight: 0.7, years: 2 },
      { code: "H3", label: "H3 (24–36m)", weight: 1.0, years: 3 },
    ];
    return periods.map((p) => {
      let totalSup = 0;
      let totalDem = 0;
      NEXORA_ROLES.forEach((role) => {
        const sup = SUPPLY_BY_ID.get(role.roleId);
        const dem = DEMAND_BY_ID.get(role.roleId);
        const rawSup =
          p.code === "H0"
            ? (sup?.currentHeadcountH0 ?? 0)
            : p.code === "H1"
              ? (sup?.projectedSupplyH1 ?? 0)
              : p.code === "H2"
                ? (sup?.projectedSupplyH2 ?? 0)
                : (sup?.projectedSupplyH3 ?? 0);
        const rawAtt = sup?.annualAttritionRate ?? 0.12;
        const attRate = rawAtt > 1 ? rawAtt / 100 : rawAtt;
        const attDelta = (activeAttritionMult - 1) * attRate;
        totalSup += Math.round(rawSup * Math.max(0.55, 1 - attDelta * p.years * 0.6));

        const rawDem =
          p.code === "H0"
            ? (dem?.budgetedPositionsH0 ?? 0)
            : p.code === "H1"
              ? (dem?.demandH1 ?? 0)
              : p.code === "H2"
                ? (dem?.demandH2 ?? 0)
                : (dem?.demandH3 ?? 0);
        const grpPct = scenario.demandChanges[role.scenarioGroup] ?? 0;
        totalDem += Math.round(rawDem * (1 + (grpPct / 100) * p.weight));
      });
      return { period: p.label, supply: totalSup, demand: totalDem };
    });
  }, [scenario, activeAttritionMult]);

  const totalShortage = roleProjections.reduce((a, r) => a + r.shortage, 0);
  const totalSurplus = roleProjections.reduce((a, r) => a + r.surplus, 0);
  const totalReskill = roleProjections.reduce((a, r) => a + r.reskillable, 0);
  const totalExternal = roleProjections.reduce((a, r) => a + r.externalHire, 0);
  const reskillPct = totalShortage > 0 ? Math.round((totalReskill / totalShortage) * 100) : 100;

  const topShortageChart = roleProjections
    .filter((r) => r.shortage > 0)
    .slice(0, 8)
    .map((r) => ({
      name: r.role
        .replace("Senior Software Engineer", "Sr. SWE")
        .replace("ML / GenAI Engineer", "ML / GenAI")
        .replace("Cloud Engineer (AWS / Azure)", "Cloud Eng.")
        .replace("AI Solutions Architect", "AI Architect")
        .replace("Cybersecurity Analyst", "Cybersec")
        .replace("DevOps / SRE Engineer", "DevOps/SRE")
        .replace("Full-Stack Developer", "Full-Stack")
        .replace("Data Engineer", "Data Eng."),
      reskillable: r.reskillable,
      externalHire: r.externalHire,
    }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Predictive Workforce Planning (H0–H3)"
        subtitle={`${NEXORA_META.organisation} · 20 roles (R01–R20) across ${NEXORA_META.totalOrgHeadcount.toLocaleString("en-IN")} FTE baseline · 4 strategic scenarios from Scenario_Inputs.`}
      />

      <div className="flex items-start gap-3 rounded-2xl border border-electric/25 bg-accent/50 p-4 text-sm">
        <AlertCircle className="mt-0.5 size-4 shrink-0 text-electric" aria-hidden />
        <div className="min-w-0">
          <p className="font-medium text-foreground">
            Scenario Planning Engine · {NEXORA_META.organisation} ({NEXORA_META.asOfDate})
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Powered directly by Workforce_Supply, Workforce_Demand, Workforce_Gap_Forecast,
            Labor_Market_Roles, and Scenario_Inputs. Switch horizons (H0–H3) or scenarios (S1–S4)
            and stress-test attrition and reskilling conversion assumptions below.
          </p>
        </div>
      </div>

      {/* Controls: Horizon + Scenarios */}
      <Panel>
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold">1. Planning Horizon</p>
              <p className="text-xs text-muted-foreground">
                {horizonMeta.horizonName} ({horizonMeta.startDate} – {horizonMeta.endDate}) ·{" "}
                {horizonMeta.planningFocus}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Forecast horizon">
              {NEXORA_PLANNING_HORIZONS.map((h) => (
                <button
                  key={h.horizonId}
                  type="button"
                  onClick={() => setHorizon(h.horizonId as ForecastHorizon)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap",
                    horizon === h.horizonId
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  {h.horizonId} · {h.horizonName}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t pt-4">
            <p className="text-sm font-semibold">2. Strategic Scenario Model (S1–S4)</p>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {WORKFORCE_SCENARIOS.map((sc) => {
                const active = sc.key === scenarioKey;
                return (
                  <button
                    key={sc.key}
                    type="button"
                    onClick={() => {
                      setScenarioKey(sc.key);
                      setReskillOverride(null);
                      setAttritionOverride(null);
                    }}
                    className={cn(
                      "rounded-xl border p-3.5 text-left transition-colors",
                      active ? "border-electric bg-accent/60" : "bg-card hover:border-electric/40",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold">{sc.label}</p>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {sc.externalHiringLeadTimeWeeks}w hire
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-3">{sc.summary}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-6 border-t pt-4 md:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-medium">Surplus & Internal Reskilling Conversion (%)</span>
                <span className="font-mono font-semibold tabular-nums">{activeReskillPct}%</span>
              </div>
              <Slider
                value={[activeReskillPct]}
                onValueChange={(v) => setReskillOverride(v[0] ?? activeReskillPct)}
                min={15}
                max={75}
                step={5}
              />
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-medium">Scenario Attrition Multiplier (vs baseline)</span>
                <span className="font-mono font-semibold tabular-nums">
                  {activeAttritionMult.toFixed(2)}x
                </span>
              </div>
              <Slider
                value={[Math.round(activeAttritionMult * 100)]}
                onValueChange={(v) =>
                  setAttritionOverride(Number(((v[0] ?? 100) / 100).toFixed(2)))
                }
                min={70}
                max={140}
                step={5}
              />
            </div>
          </div>
        </div>
      </Panel>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={TrendingUp}
          label={`Gross Shortage (${horizon})`}
          value={`${totalShortage.toLocaleString("en-IN")} FTE`}
          hint={scenario.label}
          tone="warning"
        />
        <StatCard
          icon={Shuffle}
          label="Internal Reskilling Cover"
          value={`${totalReskill.toLocaleString("en-IN")} (${reskillPct}%)`}
          hint={`${totalSurplus.toLocaleString("en-IN")} surplus FTE available`}
          tone="success"
        />
        <StatCard
          icon={Users}
          label="External Hiring Needed"
          value={`${totalExternal.toLocaleString("en-IN")} FTE`}
          hint={`~${scenario.externalHiringLeadTimeWeeks} wks avg lead time`}
          tone="electric"
        />
        <StatCard
          icon={Sparkles}
          label="Redeployable Surplus"
          value={`${totalSurplus.toLocaleString("en-IN")} FTE`}
          hint="Primarily BPM / Legacy Eng."
          tone="primary"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <PanelTitle
            title="Org-Wide Headcount: Supply vs Demand (H0 → H3)"
            hint={`Aggregate across all 20 Nexora roles under ${scenario.label}`}
            action={<LineChartIcon className="size-4 text-muted-foreground" aria-hidden />}
          />
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData} margin={{ left: -8, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="demGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--warning)" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="var(--warning)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="supGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--electric)" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="var(--electric)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="period" tick={tick} tickLine={false} axisLine={false} />
                <YAxis tick={tick} tickLine={false} axisLine={false} domain={["auto", "auto"]} />
                <Tooltip />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Area
                  name="Projected Demand (FTE)"
                  type="monotone"
                  dataKey="demand"
                  stroke="var(--warning)"
                  strokeWidth={2}
                  fill="url(#demGrad)"
                />
                <Area
                  name="Projected Internal Supply (FTE)"
                  type="monotone"
                  dataKey="supply"
                  stroke="var(--electric)"
                  strokeWidth={2}
                  fill="url(#supGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel>
          <PanelTitle
            title={`Build (Reskill) vs Buy (Hire) Mix · Top Shortage Roles (${horizon})`}
            hint="How much of each role's net deficit can be filled internally"
            action={<BarChart3 className="size-4 text-muted-foreground" aria-hidden />}
          />
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topShortageChart} margin={{ left: -12, right: 8, top: 8 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ ...tick, fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                />
                <YAxis tick={tick} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: "var(--muted)" }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  name="Internal Reskilling"
                  dataKey="reskillable"
                  stackId="a"
                  fill="var(--success)"
                />
                <Bar
                  name="External Hiring"
                  dataKey="externalHire"
                  stackId="a"
                  fill="var(--primary)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel className="lg:col-span-2 overflow-hidden p-0 sm:p-0">
          <div className="p-5 pb-3">
            <PanelTitle
              title={`All 20 Nexora Roles · Supply, Demand & Gap (${horizon} · ${scenario.label})`}
              hint="Sorted from steepest shortage to largest redeployable surplus · includes Labor_Market_Roles signals"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px]">
              <thead className="border-y bg-muted/40">
                <tr>
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">
                    Role
                  </th>
                  <th className="px-3 py-2.5 text-right text-xs font-medium text-muted-foreground">
                    H0 FTE
                  </th>
                  <th className="px-3 py-2.5 text-right text-xs font-medium text-muted-foreground">
                    {horizon} Supply
                  </th>
                  <th className="px-3 py-2.5 text-right text-xs font-medium text-muted-foreground">
                    {horizon} Demand
                  </th>
                  <th className="px-3 py-2.5 text-right text-xs font-medium text-muted-foreground">
                    Net Gap
                  </th>
                  <th className="px-3 py-2.5 text-right text-xs font-medium text-muted-foreground">
                    Reskill / Hire
                  </th>
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">
                    Market Signal
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y text-sm">
                {roleProjections.map((r) => (
                  <tr key={r.roleId} className="hover:bg-muted/30">
                    <td className="px-4 py-2.5">
                      <p className="font-medium">{r.role}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {r.roleId} · {r.bu} · Scarcity {r.scarcity}/10
                      </p>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-muted-foreground">
                      {r.h0}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">
                      {r.projectedSupply}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold tabular-nums">
                      {r.projectedDemand}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold tabular-nums">
                      <span
                        className={
                          r.netGap < -30
                            ? "text-destructive"
                            : r.netGap < 0
                              ? "text-warning-foreground"
                              : "text-success"
                        }
                      >
                        {r.netGap > 0 ? `+${r.netGap}` : r.netGap}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">
                      {r.shortage > 0 ? (
                        <>
                          <span className="text-success">{r.reskillable}</span> /{" "}
                          <span className="text-primary">{r.externalHire}</span>
                        </>
                      ) : (
                        <span className="text-muted-foreground">Surplus</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      <Pill
                        tone={
                          r.buildVsBuy.includes("Build")
                            ? "electric"
                            : r.buildVsBuy.includes("Redeploy")
                              ? "warning"
                              : "muted"
                        }
                      >
                        {r.buildVsBuy}
                      </Pill>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel>
          <PanelTitle title="Scenario Drivers & Skill Shifts" hint={scenario.label} />
          <div className="space-y-4 text-xs">
            <div>
              <p className="font-semibold text-foreground">H3 Demand Deltas by Role Group</p>
              <ul className="mt-2 space-y-1.5">
                {Object.entries(scenario.demandChanges).map(([grp, pct]) => (
                  <li key={grp} className="flex items-center justify-between">
                    <span className="text-muted-foreground">{grp}</span>
                    <span
                      className={cn(
                        "font-mono font-semibold tabular-nums",
                        pct > 0
                          ? "text-warning-foreground"
                          : pct < 0
                            ? "text-success"
                            : "text-muted-foreground",
                      )}
                    >
                      {pct > 0 ? `+${pct}%` : `${pct}%`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-t pt-3">
              <p className="font-semibold text-foreground">Top Rising Demand Skills</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {scenario.topRisingSkills.map((sk) => (
                  <Pill key={sk} tone="electric">
                    {sk}
                  </Pill>
                ))}
              </div>
            </div>
            <div>
              <p className="font-semibold text-foreground">Surplus / Transitioning Skills</p>
              <p className="mt-1 text-muted-foreground">{scenario.surplusSkills.join(" · ")}</p>
            </div>
            <div className="border-t pt-3">
              <p className="font-semibold text-foreground">Scenario Parameters</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-muted-foreground">
                {scenario.assumptions.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
