import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  ExternalLink,
  GitCompareArrows,
  Globe,
  Layers,
  Plus,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader, Panel, PanelTitle, Pill, StatCard, type Tone } from "@/components/sv";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { TEAM_COHORT } from "@/lib/skillverse-data";
import { useStore } from "@/lib/store";
import {
  INDUSTRY_EVOLUTION_CHAINS,
  INITIAL_INDUSTRY_TRENDS,
  computeAllWorkforceTransitions,
  computeIndustryVsInternalMatrix,
  type GapQuadrant,
  type IndustrySkillTrend,
  type IndustrySource,
  type PeerOrgProfile,
} from "@/lib/transition-intelligence";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/hr/industry")({
  component: HrIndustryPage,
});

function trendTone(dir: IndustrySkillTrend["trendDirection"]): Tone {
  switch (dir) {
    case "Emerging":
      return "electric";
    case "Rapid Growth":
      return "success";
    case "Steady Growth":
      return "primary";
    case "Declining":
      return "danger";
    default:
      return "muted";
  }
}

const QUADRANT_META: Record<
  GapQuadrant,
  { title: string; subtitle: string; tone: Tone; badge: string }
> = {
  sustain: {
    title: "1. Sustain Core Strengths",
    subtitle: "Skills we hold today and will continue to need across H1–H3.",
    tone: "success",
    badge: "Retain & Refresh",
  },
  transition_out: {
    title: "2. Transition Away / Redeploy",
    subtitle: "Skills with contracting demand — proactively reskill staff into adjacent areas.",
    tone: "warning",
    badge: "Proactive Redeploy",
  },
  urgent_gap: {
    title: "3. Urgent Future Gaps",
    subtitle: "Insufficient internal supply against rising H3 demand — prime reskilling targets.",
    tone: "danger",
    badge: "Priority Reskill",
  },
  emerging_opportunity: {
    title: "4. Emerging Industry Opportunities",
    subtitle: "Fast-rising frontier skills creating next-horizon differentiation.",
    tone: "electric",
    badge: "Seed & Pilot",
  },
};

function HrIndustryPage() {
  const {
    skillsByEmployee,
    adjacencyList,
    employeeInterests,
    transitionInvitations,
    quests,
    transitionOutcomes,
    industrySources,
    addIndustrySource,
    peerOrganisations,
    addPeerOrganisation,
  } = useStore();

  const [activeTab, setActiveTab] = useState("trends");

  // Trends filters
  const [domainFilter, setDomainFilter] = useState("all");
  const [geoFilter, setGeoFilter] = useState("all");
  const [jobFamilyFilter, setJobFamilyFilter] = useState("all");
  const [directionFilter, setDirectionFilter] = useState("all");

  // Selected evolution chain stage
  const [selectedChainId, setSelectedChainId] = useState(INDUSTRY_EVOLUTION_CHAINS[0]!.id);
  const [selectedStageIdx, setSelectedStageIdx] = useState(2);

  // Manual source dialog
  const [sourceModalOpen, setSourceModalOpen] = useState(false);
  const [sourceForm, setSourceForm] = useState({
    name: "",
    organisation: "",
    publishedDate: "Dec 2026",
    geography: "Global / India",
    url: "",
    evidenceType: "Admin Uploaded Evidence" as IndustrySource["evidenceType"],
    coverage: "",
  });

  // Add peer dialog
  const [peerModalOpen, setPeerModalOpen] = useState(false);
  const [peerForm, setPeerForm] = useState({
    organisation: "",
    industry: "IT Services & Consulting",
    geography: "Global / India",
    skillsRecruiting: "",
    emergingRoles: "",
    techInvestments: "",
    publicReskillingInitiatives: "",
    sourceCitation: "Public Annual Report / Career Portal",
    sourceDate: "2026",
  });

  const [notice, setNotice] = useState<string | null>(null);

  const allTransitions = useMemo(
    () =>
      computeAllWorkforceTransitions({
        skillsByEmployee,
        adjacencyList,
        employeeInterests,
        invitations: transitionInvitations,
        quests,
        outcomes: transitionOutcomes,
      }),
    [
      skillsByEmployee,
      adjacencyList,
      employeeInterests,
      transitionInvitations,
      quests,
      transitionOutcomes,
    ],
  );

  const gapMatrix = useMemo(
    () => computeIndustryVsInternalMatrix(allTransitions, adjacencyList),
    [allTransitions, adjacencyList],
  );

  const filterLists = useMemo(() => {
    const geos = [...new Set(INITIAL_INDUSTRY_TRENDS.map((t) => t.geography))].sort();
    const families = [...new Set(INITIAL_INDUSTRY_TRENDS.map((t) => t.jobFamily))].sort();
    return { geos, families };
  }, []);

  const filteredTrends = useMemo(
    () =>
      INITIAL_INDUSTRY_TRENDS.filter((t) => {
        if (domainFilter !== "all" && t.domain !== domainFilter) return false;
        if (geoFilter !== "all" && t.geography !== geoFilter) return false;
        if (jobFamilyFilter !== "all" && t.jobFamily !== jobFamilyFilter) return false;
        if (directionFilter !== "all" && t.trendDirection !== directionFilter) return false;
        return true;
      }),
    [domainFilter, geoFilter, jobFamilyFilter, directionFilter],
  );

  const trendChartData = useMemo(
    () =>
      filteredTrends.map((t) => ({
        skill:
          t.skill.length > 18
            ? t.skill.replace("Retrieval-Augmented Generation (RAG)", "RAG").slice(0, 18)
            : t.skill,
        growth: t.demandGrowthYoY,
      })),
    [filteredTrends],
  );

  const selectedChain = useMemo(
    () =>
      INDUSTRY_EVOLUTION_CHAINS.find((c) => c.id === selectedChainId) ??
      INDUSTRY_EVOLUTION_CHAINS[0]!,
    [selectedChainId],
  );

  const activeStage = selectedChain.stages[selectedStageIdx] ?? selectedChain.stages[0]!;

  // Count internal Nexora cohort supply for any evolution stage skill
  const getInternalCohortCount = (skillName: string) =>
    TEAM_COHORT.filter((emp) =>
      (skillsByEmployee[emp.id] ?? []).some(
        (s) =>
          s.level >= 2 &&
          (s.name.toLowerCase() === skillName.toLowerCase() ||
            s.name.toLowerCase().includes(skillName.toLowerCase()) ||
            skillName.toLowerCase().includes(s.name.toLowerCase())),
      ),
    ).length;

  const activeStageMovers = useMemo(
    () =>
      allTransitions.filter((a) => a.targetSkill.toLowerCase() === activeStage.skill.toLowerCase()),
    [allTransitions, activeStage.skill],
  );

  const handleSaveSource = () => {
    if (!sourceForm.name.trim() || !sourceForm.organisation.trim()) return;
    addIndustrySource({
      name: sourceForm.name.trim(),
      organisation: sourceForm.organisation.trim(),
      publishedDate: sourceForm.publishedDate.trim() || "Dec 2026",
      geography: sourceForm.geography.trim() || "Global",
      url: sourceForm.url.trim() || "Internal HR Upload",
      evidenceType: sourceForm.evidenceType,
      coverage: sourceForm.coverage.trim() || "Manually curated industry trend benchmark.",
    });
    setNotice(`Added industry source "${sourceForm.name.trim()}" to the evidence registry.`);
    setSourceForm({
      name: "",
      organisation: "",
      publishedDate: "Dec 2026",
      geography: "Global / India",
      url: "",
      evidenceType: "Admin Uploaded Evidence",
      coverage: "",
    });
    setSourceModalOpen(false);
  };

  const handleSavePeer = () => {
    if (!peerForm.organisation.trim()) return;
    const payload: Omit<PeerOrgProfile, "id"> = {
      organisation: peerForm.organisation.trim(),
      industry: peerForm.industry.trim() || "Technology Services",
      geography: peerForm.geography.trim() || "Global",
      skillsRecruiting: peerForm.skillsRecruiting
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      emergingRoles: peerForm.emergingRoles
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      techInvestments: peerForm.techInvestments
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      publicReskillingInitiatives:
        peerForm.publicReskillingInitiatives.trim() ||
        "Publicly disclosed internal upskilling programme.",
      sourceCitation: peerForm.sourceCitation.trim() || "Public Disclosures / Career Portal",
      sourceDate: peerForm.sourceDate.trim() || "2026",
    };
    addPeerOrganisation(payload);
    setNotice(`Added public peer benchmark profile for "${payload.organisation}".`);
    setPeerForm({
      organisation: "",
      industry: "IT Services & Consulting",
      geography: "Global / India",
      skillsRecruiting: "",
      emergingRoles: "",
      techInvestments: "",
      publicReskillingInitiatives: "",
      sourceCitation: "Public Annual Report / Career Portal",
      sourceDate: "2026",
    });
    setPeerModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Industry Skill Trends & Workforce Benchmarking"
        subtitle="Compare external market skill shifts, credible research reports, and public peer disclosures against internal SKILLVERSE readiness."
      >
        <Button variant="outline" size="sm" asChild className="whitespace-nowrap">
          <Link to="/hr/transitions">
            <GitCompareArrows className="mr-1.5 size-4" />
            Skill Transitions & Radar
          </Link>
        </Button>
      </PageHeader>

      {notice ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 text-sm">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-4 text-primary" />
            <span>{notice}</span>
          </div>
          <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setNotice(null)}>
            Dismiss
          </Button>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={TrendingUp}
          label="Tracked Industry Shifts"
          value={`${INITIAL_INDUSTRY_TRENDS.length}`}
          hint="Technology, HR & Business domains"
          tone="primary"
        />
        <StatCard
          icon={AlertTriangle}
          label="Urgent Internal Gaps"
          value={`${gapMatrix.filter((g) => g.quadrant === "urgent_gap").length}`}
          hint="High industry demand vs low supply"
          tone="danger"
        />
        <StatCard
          icon={Sparkles}
          label="Emerging Opportunities"
          value={`${gapMatrix.filter((g) => g.quadrant === "emerging_opportunity").length}`}
          hint="Frontier skills (+85% to +140% YoY)"
          tone="electric"
        />
        <StatCard
          icon={Globe}
          label="Cited Research & Peers"
          value={`${industrySources.length} / ${peerOrganisations.length}`}
          hint="Public reports & disclosed benchmarks"
          tone="success"
        />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 rounded-xl border bg-muted/50 p-1">
          <TabsTrigger value="trends" className="gap-1.5 whitespace-nowrap text-xs sm:text-sm">
            <TrendingUp className="size-3.5" />
            Industry Trends & Sources
          </TabsTrigger>
          <TabsTrigger value="evolution" className="gap-1.5 whitespace-nowrap text-xs sm:text-sm">
            <Compass className="size-3.5" />
            Industry Evolution Map
          </TabsTrigger>
          <TabsTrigger value="matrix" className="gap-1.5 whitespace-nowrap text-xs sm:text-sm">
            <Layers className="size-3.5" />
            4-Quadrant Gap Matrix
          </TabsTrigger>
          <TabsTrigger value="peers" className="gap-1.5 whitespace-nowrap text-xs sm:text-sm">
            <Building2 className="size-3.5" />
            Peer Benchmarking ({peerOrganisations.length})
          </TabsTrigger>
        </TabsList>

        {/* =====================================================================
            TAB 1: INDUSTRY TRENDS & CREDIBLE SOURCES
        ===================================================================== */}
        <TabsContent value="trends" className="space-y-6">
          <Panel>
            <PanelTitle
              title="External Skill Demand Shifts (YoY Growth)"
              hint="Filter by domain, geography, job family, or direction. Verified public reports are explicitly separated from model interpretations."
            />

            <div className="mb-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              <Select value={domainFilter} onValueChange={setDomainFilter}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Domain" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Domains</SelectItem>
                  <SelectItem value="Technology">Technology</SelectItem>
                  <SelectItem value="Human Resources">Human Resources</SelectItem>
                  <SelectItem value="Business">Business</SelectItem>
                </SelectContent>
              </Select>

              <Select value={geoFilter} onValueChange={setGeoFilter}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Geography" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Geographies</SelectItem>
                  {filterLists.geos.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={jobFamilyFilter} onValueChange={setJobFamilyFilter}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Job Family" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Job Families</SelectItem>
                  {filterLists.families.map((f) => (
                    <SelectItem key={f} value={f}>
                      {f}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={directionFilter} onValueChange={setDirectionFilter}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Trend Direction" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Directions</SelectItem>
                  <SelectItem value="Emerging">Emerging</SelectItem>
                  <SelectItem value="Rapid Growth">Rapid Growth</SelectItem>
                  <SelectItem value="Steady Growth">Steady Growth</SelectItem>
                  <SelectItem value="Declining">Declining</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="mb-6 h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={trendChartData}
                  margin={{ top: 10, right: 16, left: 0, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis
                    dataKey="skill"
                    tick={{ fontSize: 10 }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                  />
                  <YAxis tick={{ fontSize: 11 }} unit="%" />
                  <Tooltip
                    formatter={(val: number) => [
                      `${val > 0 ? "+" : ""}${val}% YoY`,
                      "Demand Shift",
                    ]}
                    contentStyle={{ borderRadius: 10, fontSize: 12 }}
                  />
                  <Bar dataKey="growth" radius={[6, 6, 0, 0]}>
                    {trendChartData.map((entry) => (
                      <Cell
                        key={entry.skill}
                        fill={
                          entry.growth < 0 ? "#ef4444" : entry.growth >= 80 ? "#7c3aed" : "#2563eb"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {filteredTrends.map((t) => (
                <div
                  key={t.id}
                  className="flex flex-col justify-between rounded-xl border bg-background p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold">{t.skill}</p>
                        <p className="text-xs text-muted-foreground">
                          {t.domain} · {t.jobFamily} · {t.geography}
                        </p>
                      </div>
                      <Pill tone={trendTone(t.trendDirection)}>
                        {t.demandGrowthYoY > 0 ? `+${t.demandGrowthYoY}%` : `${t.demandGrowthYoY}%`}
                      </Pill>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">{t.summary}</p>
                    <div className="mt-2.5 space-y-1 text-[11px] text-muted-foreground">
                      <p>
                        <strong className="text-foreground">Evolving from:</strong>{" "}
                        {t.replacingOrEvolvingFrom.join(", ")}
                      </p>
                      <p>
                        <strong className="text-foreground">Emerging roles:</strong>{" "}
                        {t.emergingRoles.join(", ")}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 text-[11px]">
                    <span className="text-muted-foreground">
                      {t.sourceName} ({t.sourceDate})
                    </span>
                    <Pill
                      tone={t.evidenceType === "Verified Public Report" ? "success" : "warning"}
                    >
                      {t.evidenceType}
                    </Pill>
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          {/* Credible Evidence Registry + Manual Entry */}
          <Panel>
            <PanelTitle
              title="Credible Industry Evidence & Research Sources"
              hint="SKILLVERSE never fabricates live scraping. All external insights cite published workforce reports or HR-uploaded evidence."
              action={
                <Button
                  size="sm"
                  onClick={() => setSourceModalOpen(true)}
                  className="whitespace-nowrap"
                >
                  <Plus className="mr-1.5 size-4" />
                  Add Industry Source
                </Button>
              }
            />
            <div className="grid gap-3 md:grid-cols-2">
              {industrySources.map((src) => (
                <div key={src.id} className="rounded-xl border bg-muted/15 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{src.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {src.organisation} · {src.publishedDate} · {src.geography}
                      </p>
                    </div>
                    <Pill
                      tone={src.evidenceType === "Verified Public Report" ? "success" : "electric"}
                    >
                      {src.evidenceType}
                    </Pill>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">{src.coverage}</p>
                  {src.url.startsWith("http") ? (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                    >
                      Reference URL
                      <ExternalLink className="size-3" />
                    </a>
                  ) : (
                    <p className="mt-2 text-[11px] text-muted-foreground">Source: {src.url}</p>
                  )}
                </div>
              ))}
            </div>
          </Panel>
        </TabsContent>

        {/* =====================================================================
            TAB 2: INDUSTRY SKILL EVOLUTION MAP
        ===================================================================== */}
        <TabsContent value="evolution" className="space-y-6">
          <Panel>
            <PanelTitle
              title="Industry Skill Transition & Evolution Chains"
              hint="Visualise how capabilities evolve across the market and compare every stage live against internal Nexora headcount."
            />

            <div className="mb-5 flex flex-wrap gap-2">
              {INDUSTRY_EVOLUTION_CHAINS.map((chain) => (
                <button
                  key={chain.id}
                  type="button"
                  onClick={() => {
                    setSelectedChainId(chain.id);
                    setSelectedStageIdx(2);
                  }}
                  className={cn(
                    "rounded-xl border px-3.5 py-2 text-left text-xs transition-colors",
                    selectedChainId === chain.id
                      ? "border-primary bg-primary/10 font-semibold text-foreground"
                      : "border-border bg-background text-muted-foreground hover:bg-muted/40",
                  )}
                >
                  <span className="block">{chain.title}</span>
                  <span className="text-[11px] font-normal text-muted-foreground">
                    {chain.domain} · {chain.stages.length} evolution stages
                  </span>
                </button>
              ))}
            </div>

            <p className="mb-4 text-sm text-muted-foreground">
              {selectedChain.summary}{" "}
              <span className="text-xs text-foreground">
                (Source: {selectedChain.evidenceSource})
              </span>
            </p>

            {/* Interactive Horizontal Chain */}
            <div className="overflow-x-auto pb-2">
              <div className="flex min-w-[720px] items-stretch gap-2">
                {selectedChain.stages.map((st, idx) => {
                  const internalCount = getInternalCohortCount(st.skill);
                  const isSelected = idx === selectedStageIdx;
                  return (
                    <div key={st.skill} className="flex flex-1 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedStageIdx(idx)}
                        className={cn(
                          "flex h-full w-full flex-col justify-between rounded-xl border p-3.5 text-left transition-all",
                          isSelected
                            ? "border-primary bg-primary/8 ring-1 ring-primary/30"
                            : "border-border bg-background hover:border-primary/40",
                        )}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                              Stage {idx + 1} · {st.era}
                            </span>
                            <Pill
                              tone={
                                st.relevance === "Critical"
                                  ? "danger"
                                  : st.relevance === "Rising" || st.relevance === "High"
                                    ? "electric"
                                    : "muted"
                              }
                            >
                              {st.relevance}
                            </Pill>
                          </div>
                          <p className="mt-1.5 text-sm font-semibold leading-snug">{st.skill}</p>
                        </div>
                        <div className="mt-3 border-t pt-2 text-[11px] tabular-nums">
                          <span className="text-muted-foreground">Internal cohort L2+: </span>
                          <strong
                            className={
                              internalCount === 0
                                ? "text-destructive"
                                : "text-emerald-600 dark:text-emerald-400"
                            }
                          >
                            {internalCount} / {TEAM_COHORT.length}
                          </strong>
                        </div>
                      </button>
                      {idx < selectedChain.stages.length - 1 ? (
                        <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selected Stage Drilldown */}
            <div className="mt-5 grid gap-4 rounded-xl border bg-muted/20 p-4 md:grid-cols-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Selected Evolution Stage
                </p>
                <p className="mt-1 text-base font-semibold">{activeStage.skill}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Step difficulty from prior stage:{" "}
                  <strong>{activeStage.difficultyFromPrev}</strong>
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  <strong className="text-foreground">Required Learning:</strong>{" "}
                  {activeStage.requiredLearning}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Transferable Competencies & Roles
                </p>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  <strong className="text-foreground">Transferable:</strong>{" "}
                  {activeStage.transferableCompetencies.join(" · ")}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  <strong className="text-foreground">Relevant Job Roles:</strong>{" "}
                  {activeStage.relevantRoles.join(", ")}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Internal SKILLVERSE Movers
                </p>
                <p className="mt-1 text-2xl font-semibold tabular-nums">
                  {activeStageMovers.length}{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    eligible transition candidates
                  </span>
                </p>
                {activeStageMovers.length > 0 ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Top movers:{" "}
                    {activeStageMovers
                      .slice(0, 3)
                      .map((m) => `${m.employeeName} (${m.feasibilityScore})`)
                      .join(", ")}
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Configure adjacency relationships in Adjacency Master to surface direct movers.
                  </p>
                )}
                <Button variant="outline" size="sm" asChild className="mt-3 h-7 text-xs">
                  <Link to="/hr/transitions">Open in Transition Intelligence</Link>
                </Button>
              </div>
            </div>
          </Panel>
        </TabsContent>

        {/* =====================================================================
            TAB 3: 4-QUADRANT INDUSTRY VS INTERNAL WORKFORCE GAP ANALYSIS
        ===================================================================== */}
        <TabsContent value="matrix" className="space-y-6">
          <div className="grid gap-5 lg:grid-cols-2">
            {(
              ["urgent_gap", "emerging_opportunity", "sustain", "transition_out"] as GapQuadrant[]
            ).map((quadKey) => {
              const meta = QUADRANT_META[quadKey];
              const rows = gapMatrix.filter((r) => r.quadrant === quadKey);
              return (
                <Panel key={quadKey}>
                  <PanelTitle
                    title={meta.title}
                    hint={meta.subtitle}
                    action={<Pill tone={meta.tone}>{meta.badge}</Pill>}
                  />
                  <div className="space-y-3">
                    {rows.map((row) => (
                      <div key={row.skill} className="rounded-xl border bg-background p-3.5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold">{row.skill}</p>
                            <p className="text-xs text-muted-foreground">
                              {row.domain} · Industry Trend: {row.industryTrend}
                            </p>
                          </div>
                          <div className="text-right font-mono text-xs tabular-nums">
                            <span className="text-muted-foreground">Supply </span>
                            <strong>{row.internalSupplyL3Plus}</strong>
                            <span className="text-muted-foreground"> / H3 Demand </span>
                            <strong>{row.futureDemandH3}</strong>
                          </div>
                        </div>

                        <div className="mt-2.5 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                          <p>
                            <strong className="text-foreground">Adjacent Sources:</strong>{" "}
                            {row.adjacentSourceSkills.length > 0
                              ? row.adjacentSourceSkills.join(", ")
                              : "Cross-domain / External"}
                          </p>
                          <p>
                            <strong className="text-foreground">Transitionable Cohort:</strong>{" "}
                            {row.transitionableEmployees} staff (~{row.estDevelopmentWeeks} wks)
                          </p>
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5">
                          <p className="text-xs text-muted-foreground">{row.recommendedAction}</p>
                          <Button variant="ghost" size="sm" asChild className="h-7 px-2 text-xs">
                            <Link to="/hr/transitions">
                              Plan Transition
                              <ArrowRight className="ml-1 size-3" />
                            </Link>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </Panel>
              );
            })}
          </div>
        </TabsContent>

        {/* =====================================================================
            TAB 4: PEER & COMPETITOR BENCHMARKING (PUBLIC DISCLOSURES ONLY)
        ===================================================================== */}
        <TabsContent value="peers" className="space-y-6">
          <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/8 px-4 py-3 text-xs text-muted-foreground">
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <p>
              <strong className="text-foreground">Data Integrity & Ethics Disclosure:</strong>{" "}
              SKILLVERSE does <em>not</em> access private competitor HR databases or scrape
              restricted systems. All peer intelligence below reflects{" "}
              <strong className="text-foreground">
                publicly disclosed annual reports, career portals, and ESG/investor filings
              </strong>{" "}
              or manual benchmarks added by HR administrators (DEMO DATA).
            </p>
          </div>

          <Panel>
            <PanelTitle
              title="Peer & Industry Competitor Skill Benchmarks"
              hint="Compare publicly disclosed hiring priorities, emerging roles, and reskilling initiatives against Nexora's internal strategy."
              action={
                <Button
                  size="sm"
                  onClick={() => setPeerModalOpen(true)}
                  className="whitespace-nowrap"
                >
                  <Plus className="mr-1.5 size-4" />
                  Add Peer Benchmark
                </Button>
              }
            />

            <div className="grid gap-4 md:grid-cols-3">
              {peerOrganisations.map((peer) => (
                <div
                  key={peer.id}
                  className="flex flex-col justify-between rounded-xl border bg-background p-4"
                >
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-semibold">{peer.organisation}</p>
                      <p className="text-xs text-muted-foreground">
                        {peer.industry} · {peer.geography}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                        Publicly Recruited Skills
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {peer.skillsRecruiting.map((sk) => (
                          <Pill key={sk} tone="primary">
                            {sk}
                          </Pill>
                        ))}
                      </div>
                    </div>

                    <div className="text-xs text-muted-foreground">
                      <p>
                        <strong className="text-foreground">Emerging Roles:</strong>{" "}
                        {peer.emergingRoles.join(", ")}
                      </p>
                      <p className="mt-1.5">
                        <strong className="text-foreground">Public Tech Investments:</strong>{" "}
                        {peer.techInvestments.join(" · ")}
                      </p>
                      <p className="mt-1.5">
                        <strong className="text-foreground">Disclosed Reskilling:</strong>{" "}
                        {peer.publicReskillingInitiatives}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t pt-2.5 text-[11px] text-muted-foreground">
                    <span>{peer.sourceCitation}</span>
                    <span>{peer.sourceDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </TabsContent>
      </Tabs>

      {/* Add Manual Industry Source Dialog */}
      <Dialog open={sourceModalOpen} onOpenChange={setSourceModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Industry Research Source</DialogTitle>
            <DialogDescription>
              Log a credible external report, government workforce forecast, or internal market
              study to ground HR transition planning.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1">
              <Label htmlFor="src-name" className="text-xs">
                Report / Source Title
              </Label>
              <Input
                id="src-name"
                value={sourceForm.name}
                onChange={(e) => setSourceForm((s) => ({ ...s, name: e.target.value }))}
                placeholder="e.g. Gartner Top Strategic Technology Skills 2027"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label htmlFor="src-org" className="text-xs">
                  Publisher / Organisation
                </Label>
                <Input
                  id="src-org"
                  value={sourceForm.organisation}
                  onChange={(e) => setSourceForm((s) => ({ ...s, organisation: e.target.value }))}
                  placeholder="e.g. Gartner / NASSCOM"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="src-date" className="text-xs">
                  Publication Date
                </Label>
                <Input
                  id="src-date"
                  value={sourceForm.publishedDate}
                  onChange={(e) => setSourceForm((s) => ({ ...s, publishedDate: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label htmlFor="src-geo" className="text-xs">
                  Geography
                </Label>
                <Input
                  id="src-geo"
                  value={sourceForm.geography}
                  onChange={(e) => setSourceForm((s) => ({ ...s, geography: e.target.value }))}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="src-url" className="text-xs">
                  Reference URL (optional)
                </Label>
                <Input
                  id="src-url"
                  value={sourceForm.url}
                  onChange={(e) => setSourceForm((s) => ({ ...s, url: e.target.value }))}
                  placeholder="https://..."
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="src-cov" className="text-xs">
                Key Skill Findings / Coverage
              </Label>
              <Textarea
                id="src-cov"
                rows={2}
                value={sourceForm.coverage}
                onChange={(e) => setSourceForm((s) => ({ ...s, coverage: e.target.value }))}
                placeholder="Summarise key rising or declining skills cited..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSourceModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveSource}>Add Source</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Peer Benchmark Dialog */}
      <Dialog open={peerModalOpen} onOpenChange={setPeerModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Public Peer Benchmark</DialogTitle>
            <DialogDescription>
              Record publicly available career-portal or annual-report insights from a peer
              organisation.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1">
              <Label htmlFor="peer-org" className="text-xs">
                Organisation Name (Public Disclosures)
              </Label>
              <Input
                id="peer-org"
                value={peerForm.organisation}
                onChange={(e) => setPeerForm((s) => ({ ...s, organisation: e.target.value }))}
                placeholder="e.g. Cognizant (Public Disclosures)"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label htmlFor="peer-ind" className="text-xs">
                  Industry
                </Label>
                <Input
                  id="peer-ind"
                  value={peerForm.industry}
                  onChange={(e) => setPeerForm((s) => ({ ...s, industry: e.target.value }))}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="peer-geo" className="text-xs">
                  Geography
                </Label>
                <Input
                  id="peer-geo"
                  value={peerForm.geography}
                  onChange={(e) => setPeerForm((s) => ({ ...s, geography: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="peer-skills" className="text-xs">
                Skills Actively Recruited (comma-separated)
              </Label>
              <Input
                id="peer-skills"
                value={peerForm.skillsRecruiting}
                onChange={(e) => setPeerForm((s) => ({ ...s, skillsRecruiting: e.target.value }))}
                placeholder="Microsoft Azure, RAG, Cloud Security"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="peer-roles" className="text-xs">
                Emerging Roles (comma-separated)
              </Label>
              <Input
                id="peer-roles"
                value={peerForm.emergingRoles}
                onChange={(e) => setPeerForm((s) => ({ ...s, emergingRoles: e.target.value }))}
                placeholder="AI Delivery Architect, People Analytics Lead"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="peer-reskill" className="text-xs">
                Publicly Disclosed Reskilling Initiatives
              </Label>
              <Textarea
                id="peer-reskill"
                rows={2}
                value={peerForm.publicReskillingInitiatives}
                onChange={(e) =>
                  setPeerForm((s) => ({ ...s, publicReskillingInitiatives: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="peer-cite" className="text-xs">
                Public Source Citation
              </Label>
              <Input
                id="peer-cite"
                value={peerForm.sourceCitation}
                onChange={(e) => setPeerForm((s) => ({ ...s, sourceCitation: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPeerModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSavePeer}>Add Benchmark</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
