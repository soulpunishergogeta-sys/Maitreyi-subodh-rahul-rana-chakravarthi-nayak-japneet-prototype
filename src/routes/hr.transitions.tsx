import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Compass,
  Edit3,
  Filter,
  GitCompareArrows,
  Globe,
  Info,
  Layers,
  Plus,
  Radar,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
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
import {
  LevelPips,
  Meter,
  PageHeader,
  Panel,
  PanelTitle,
  Pill,
  StatCard,
  ValidationBadge,
  type Tone,
} from "@/components/sv";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
  NON_TRANSFERABLE_EXAMPLES,
  RADAR_DEMO_PRESETS,
  computeAllWorkforceTransitions,
  computeEmployeeLearningReadiness,
  computeOpportunityRadar,
  type AdjacencyDomain,
  type FeasibilityTier,
  type SkillAdjacencyRelation,
  type TransitionDifficulty,
  type TransitionFeasibilityAssessment,
} from "@/lib/transition-intelligence";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/hr/transitions")({
  component: HrTransitionsPage,
});

function feasibilityTone(tier: FeasibilityTier): Tone {
  switch (tier) {
    case "Very High Feasibility":
      return "success";
    case "High Feasibility":
      return "electric";
    case "Moderate Feasibility":
      return "warning";
    default:
      return "muted";
  }
}

function shortTier(tier: FeasibilityTier): string {
  return tier.replace(" Feasibility", "");
}

function statusTone(status: TransitionFeasibilityAssessment["developmentStatus"]): Tone {
  switch (status) {
    case "Completed":
      return "success";
    case "In Transition Quest":
      return "electric";
    case "Invited":
      return "warning";
    default:
      return "muted";
  }
}

function formatInrLakhs(inr: number): string {
  const lakhs = inr / 100000;
  return `₹${lakhs.toFixed(1)}L`;
}

const HEATMAP_SKILLS = [
  "AWS",
  "Microsoft Azure",
  "Python",
  "Java",
  "SQL",
  "Power BI / Data Visualisation",
  "Generative AI & LLMs",
  "Retrieval-Augmented Generation (RAG)",
  "Cloud Security",
  "HR Analytics",
];

const QUICK_FLOW_SOURCES = [
  "AWS",
  "Python",
  "SQL",
  "Power BI / Data Visualisation",
  "Java",
  "Generative AI & LLMs",
  "Process Mining",
  "HR Operations",
];

interface AdjacencyFormState {
  id?: string;
  sourceSkill: string;
  targetSkill: string;
  category: AdjacencyDomain;
  adjacencyScore: number;
  difficulty: TransitionDifficulty;
  expectedLearningHours: number;
  expectedWeeks: number;
  industryRelevance: SkillAdjacencyRelation["industryRelevance"];
  commonFoundationalKnowledge: string;
  transferableConcepts: string;
  sharedTools: string;
  similarCompetencies: string;
  newConceptsToLearn: string;
  additionalCertifications: string;
  rationale: string;
}

const EMPTY_FORM: AdjacencyFormState = {
  sourceSkill: "",
  targetSkill: "",
  category: "Technology",
  adjacencyScore: 76,
  difficulty: "Moderate",
  expectedLearningHours: 48,
  expectedWeeks: 7,
  industryRelevance: "High",
  commonFoundationalKnowledge: "",
  transferableConcepts: "",
  sharedTools: "",
  similarCompetencies: "",
  newConceptsToLearn: "",
  additionalCertifications: "",
  rationale: "",
};

function HrTransitionsPage() {
  const {
    skillsByEmployee,
    adjacencyList,
    addAdjacency,
    updateAdjacency,
    transitionInvitations,
    sendTransitionInvitation,
    employeeInterests,
    quests,
    transitionOutcomes,
    startTransitionQuest,
    setActiveEmployeeId,
  } = useStore();

  const [activeTab, setActiveTab] = useState("overview");

  // Overview filters
  const [filterDept, setFilterDept] = useState("all");
  const [filterGrade, setFilterGrade] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterSource, setFilterSource] = useState("all");
  const [filterTarget, setFilterTarget] = useState("all");
  const [filterMinLevel, setFilterMinLevel] = useState("1");
  const [filterFeasibility, setFilterFeasibility] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [flowSource, setFlowSource] = useState("AWS");

  // Opportunity Radar state
  const [selectedPresetId, setSelectedPresetId] = useState(RADAR_DEMO_PRESETS[0]!.id);
  const [customDemand, setCustomDemand] = useState<number>(
    RADAR_DEMO_PRESETS[0]!.forecastDemand12m,
  );
  const [selectedRadarEmpIds, setSelectedRadarEmpIds] = useState<string[]>([]);
  const [inviteNote, setInviteNote] = useState("");
  const [includeQuestRec, setIncludeQuestRec] = useState(true);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  // Employee Map state
  const [selectedEmpId, setSelectedEmpId] = useState("NX10002"); // Arjun Reddy (AWS L4 -> Azure)
  const [selectedAssessmentKey, setSelectedAssessmentKey] = useState<string | null>(null);

  // Adjacency Master Editor state
  const [masterSearch, setMasterSearch] = useState("");
  const [masterDomain, setMasterDomain] = useState("all");
  const [editorOpen, setEditorOpen] = useState(false);
  const [formState, setFormState] = useState<AdjacencyFormState>(EMPTY_FORM);

  // Compute all employee-level transitions across the entire Nexora workforce
  const allAssessments = useMemo(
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

  // Filter options derived from live data
  const filterOptions = useMemo(() => {
    const depts = [...new Set(TEAM_COHORT.map((e) => e.dept))].sort();
    const grades = [...new Set(TEAM_COHORT.map((e) => e.grade))].sort();
    const sources = [...new Set(allAssessments.map((a) => a.sourceSkill))].sort();
    const targets = [...new Set(allAssessments.map((a) => a.targetSkill))].sort();
    return { depts, grades, sources, targets };
  }, [allAssessments]);

  // Filtered transition assessments
  const filteredAssessments = useMemo(() => {
    const minL = Number(filterMinLevel) || 1;
    return allAssessments.filter((a) => {
      if (filterDept !== "all" && a.businessUnit !== filterDept) return false;
      if (filterGrade !== "all" && a.employeeGrade !== filterGrade) return false;
      if (filterCategory !== "all" && a.category !== filterCategory) return false;
      if (filterSource !== "all" && a.sourceSkill !== filterSource) return false;
      if (filterTarget !== "all" && a.targetSkill !== filterTarget) return false;
      if (a.sourceLevel < minL) return false;
      if (filterFeasibility !== "all" && a.feasibilityCategory !== filterFeasibility) return false;
      if (filterStatus !== "all" && a.developmentStatus !== filterStatus) return false;
      return true;
    });
  }, [
    allAssessments,
    filterDept,
    filterGrade,
    filterCategory,
    filterSource,
    filterTarget,
    filterMinLevel,
    filterFeasibility,
    filterStatus,
  ]);

  // Dashboard KPIs
  const kpis = useMemo(() => {
    const veryHigh = allAssessments.filter(
      (a) => a.feasibilityCategory === "Very High Feasibility",
    ).length;
    const high = allAssessments.filter((a) => a.feasibilityCategory === "High Feasibility").length;
    const moderate = allAssessments.filter(
      (a) => a.feasibilityCategory === "Moderate Feasibility",
    ).length;
    const suitableEmps = new Set(
      allAssessments
        .filter(
          (a) =>
            a.feasibilityCategory === "Very High Feasibility" ||
            a.feasibilityCategory === "High Feasibility",
        )
        .map((a) => a.employeeId),
    ).size;
    const inProgress = allAssessments.filter(
      (a) => a.developmentStatus === "In Transition Quest",
    ).length;
    const completedCount = transitionOutcomes.length;
    const avgEffort = allAssessments.length
      ? Math.round(
          allAssessments.reduce((acc, a) => acc + a.estimatedHours, 0) / allAssessments.length,
        )
      : 0;
    return {
      totalEmployees: TEAM_COHORT.length,
      totalTransitions: allAssessments.length,
      highFeasibility: veryHigh + high,
      moderateFeasibility: moderate,
      suitableEmps,
      inProgress,
      completedCount,
      avgEffort,
    };
  }, [allAssessments, transitionOutcomes]);

  // Org Skill Movement Flow Diagram data
  const flowData = useMemo(() => {
    const rels = adjacencyList
      .filter((r) => r.sourceSkill.toLowerCase() === flowSource.toLowerCase())
      .sort((a, b) => b.adjacencyScore - a.adjacencyScore)
      .slice(0, 6);

    const sourceHolders = TEAM_COHORT.filter((emp) =>
      (skillsByEmployee[emp.id] ?? []).some(
        (s) => s.name.toLowerCase() === flowSource.toLowerCase() && s.level >= 2,
      ),
    ).length;

    const branches = rels.map((r) => {
      const candidates = allAssessments.filter(
        (a) =>
          a.sourceSkill.toLowerCase() === r.sourceSkill.toLowerCase() &&
          a.targetSkill.toLowerCase() === r.targetSkill.toLowerCase(),
      );
      const highReady = candidates.filter(
        (c) =>
          c.feasibilityCategory === "Very High Feasibility" ||
          c.feasibilityCategory === "High Feasibility",
      ).length;
      return {
        relation: r,
        candidateCount: candidates.length,
        highReadyCount: highReady,
      };
    });

    return { sourceHolders, branches };
  }, [adjacencyList, flowSource, skillsByEmployee, allAssessments]);

  // Adjacency lookup for heatmap
  const adjacencyLookup = useMemo(() => {
    const map = new Map<string, SkillAdjacencyRelation>();
    adjacencyList.forEach((r) => {
      map.set(`${r.sourceSkill.toLowerCase()}::${r.targetSkill.toLowerCase()}`, r);
    });
    return map;
  }, [adjacencyList]);

  // Opportunity Radar calculation
  const selectedPreset = useMemo(
    () => RADAR_DEMO_PRESETS.find((p) => p.id === selectedPresetId) ?? RADAR_DEMO_PRESETS[0]!,
    [selectedPresetId],
  );

  const radarResult = useMemo(
    () =>
      computeOpportunityRadar({
        targetSkill: selectedPreset.targetSkill,
        forecastDemand: customDemand,
        orgBaselineSupply: selectedPreset.orgBaselineSupply,
        externalHireCostInr: selectedPreset.externalHireCostInr,
        externalTimeWeeks: selectedPreset.externalTimeWeeks,
        internalReskillCostInr: selectedPreset.internalReskillCostInr,
        allTransitions: allAssessments,
        skillsByEmployee,
        outcomes: transitionOutcomes,
      }),
    [selectedPreset, customDemand, allAssessments, skillsByEmployee, transitionOutcomes],
  );

  const avgRadarWeeks = useMemo(() => {
    if (radarResult.adjacentCandidates.length === 0) return 8;
    return Math.round(
      radarResult.adjacentCandidates.reduce((s, c) => s + c.estimatedWeeks, 0) /
        radarResult.adjacentCandidates.length,
    );
  }, [radarResult.adjacentCandidates]);

  const scenarioChartData = useMemo(
    () =>
      radarResult.scenarios.map((s) => ({
        name:
          s.id === "external"
            ? "External Only"
            : s.id === "internal"
              ? "Internal Reskill"
              : "Hybrid",
        "Cost (₹ Lakhs)": Number((s.estimatedCostInr / 100000).toFixed(1)),
        "Weeks to Ready": s.estimatedWeeksToAvailability,
        "Internal Reskilled": s.internalReskilled,
        "External Hires": s.externalHires,
      })),
    [radarResult],
  );

  // Selected Employee Transition Map data
  const selectedEmp = useMemo(
    () => TEAM_COHORT.find((e) => e.id === selectedEmpId) ?? TEAM_COHORT[0]!,
    [selectedEmpId],
  );
  const selectedEmpSkills = useMemo(
    () => skillsByEmployee[selectedEmp.id] ?? [],
    [skillsByEmployee, selectedEmp.id],
  );
  const selectedEmpReadiness = useMemo(
    () => computeEmployeeLearningReadiness(selectedEmp.id, selectedEmpSkills, transitionOutcomes),
    [selectedEmp.id, selectedEmpSkills, transitionOutcomes],
  );
  const selectedEmpTransitions = useMemo(
    () =>
      allAssessments
        .filter((a) => a.employeeId === selectedEmp.id)
        .sort((a, b) => b.feasibilityScore - a.feasibilityScore),
    [allAssessments, selectedEmp.id],
  );
  const minimalTrainingTransitions = useMemo(
    () => selectedEmpTransitions.filter((t) => t.estimatedHours <= 52),
    [selectedEmpTransitions],
  );
  const substantialTrainingTransitions = useMemo(
    () => selectedEmpTransitions.filter((t) => t.estimatedHours > 52),
    [selectedEmpTransitions],
  );

  const activeAssessment = useMemo(() => {
    if (selectedAssessmentKey) {
      const found = selectedEmpTransitions.find(
        (t) => `${t.employeeId}::${t.targetSkill}` === selectedAssessmentKey,
      );
      if (found) return found;
    }
    return selectedEmpTransitions[0] ?? null;
  }, [selectedAssessmentKey, selectedEmpTransitions]);

  const activeAssessmentRelation = useMemo(() => {
    if (!activeAssessment) return null;
    return adjacencyList.find((r) => r.id === activeAssessment.relationId) ?? null;
  }, [activeAssessment, adjacencyList]);

  // Master list filtering
  const filteredMaster = useMemo(() => {
    const q = masterSearch.trim().toLowerCase();
    return adjacencyList.filter((r) => {
      if (masterDomain !== "all" && r.category !== masterDomain) return false;
      if (
        q &&
        !r.sourceSkill.toLowerCase().includes(q) &&
        !r.targetSkill.toLowerCase().includes(q) &&
        !r.rationale.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [adjacencyList, masterDomain, masterSearch]);

  // Actions
  const handleSelectPreset = (presetId: string) => {
    const p = RADAR_DEMO_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    setSelectedPresetId(p.id);
    setCustomDemand(p.forecastDemand12m);
    setSelectedRadarEmpIds([]);
    setFeedbackBanner(null);
  };

  const handleBulkInvite = () => {
    const chosen = radarResult.adjacentCandidates.filter((c) =>
      selectedRadarEmpIds.includes(c.employeeId),
    );
    if (chosen.length === 0) return;
    const res = sendTransitionInvitation({
      assessments: chosen,
      note: inviteNote,
      sentBy: "HR Admin",
      includeQuestRecommendation: includeQuestRec,
    });
    setFeedbackBanner(
      `Voluntary learning invitations sent to ${res.sentCount} employee${res.sentCount === 1 ? "" : "s"}${res.skippedDuplicates > 0 ? ` (${res.skippedDuplicates} already invited — duplicate prevented)` : ""}. No employee was auto-enrolled.`,
    );
    setSelectedRadarEmpIds([]);
    setInviteNote("");
  };

  const handleSingleInvite = (assessment: TransitionFeasibilityAssessment) => {
    const res = sendTransitionInvitation({
      assessments: [assessment],
      note: "",
      sentBy: "HR Admin",
      includeQuestRecommendation: true,
    });
    if (res.sentCount > 0) {
      setFeedbackBanner(
        `Voluntary invitation sent to ${assessment.employeeName} to explore ${assessment.targetSkill} (~${assessment.estimatedWeeks} wks). Switch to Employee Portal → Skill Transitions to review & respond.`,
      );
    } else {
      setFeedbackBanner(
        `${assessment.employeeName} already has an active invitation or quest for ${assessment.targetSkill} (duplicate spam prevented).`,
      );
    }
  };

  const handleLaunchQuest = (
    assessment: TransitionFeasibilityAssessment,
    relation: SkillAdjacencyRelation | null,
  ) => {
    if (!relation) return;
    const quest = startTransitionQuest(assessment, relation);
    setActiveEmployeeId(assessment.employeeId);
    setFeedbackBanner(
      `Created "${quest.title}" (${quest.milestones.length} customised stages, ${assessment.effortReductionPct}% effort saved). Queued for L&D approval in /ld/quests.`,
    );
  };

  const openInspectEmployee = (empId: string, targetSkill?: string) => {
    setSelectedEmpId(empId);
    setSelectedAssessmentKey(targetSkill ? `${empId}::${targetSkill}` : null);
    setActiveTab("employee");
  };

  const openNewAdjacency = () => {
    setFormState(EMPTY_FORM);
    setEditorOpen(true);
  };

  const openEditAdjacency = (rel: SkillAdjacencyRelation) => {
    setFormState({
      id: rel.id,
      sourceSkill: rel.sourceSkill,
      targetSkill: rel.targetSkill,
      category: rel.category,
      adjacencyScore: rel.adjacencyScore,
      difficulty: rel.difficulty,
      expectedLearningHours: rel.expectedLearningHours,
      expectedWeeks: rel.expectedWeeks,
      industryRelevance: rel.industryRelevance,
      commonFoundationalKnowledge: rel.commonFoundationalKnowledge.join("\n"),
      transferableConcepts: rel.transferableConcepts.join("\n"),
      sharedTools: rel.sharedTools.join(", "),
      similarCompetencies: rel.similarCompetencies.join(", "),
      newConceptsToLearn: rel.newConceptsToLearn.join("\n"),
      additionalCertifications: rel.additionalCertifications.join(", "),
      rationale: rel.rationale,
    });
    setEditorOpen(true);
  };

  const saveAdjacencyForm = () => {
    if (!formState.sourceSkill.trim() || !formState.targetSkill.trim()) return;
    const payload: Omit<SkillAdjacencyRelation, "id"> = {
      sourceSkill: formState.sourceSkill.trim(),
      targetSkill: formState.targetSkill.trim(),
      category: formState.category,
      adjacencyScore: Math.min(98, Math.max(25, Number(formState.adjacencyScore) || 70)),
      difficulty: formState.difficulty,
      expectedLearningHours: Math.max(8, Number(formState.expectedLearningHours) || 40),
      expectedWeeks: Math.max(2, Number(formState.expectedWeeks) || 6),
      industryRelevance: formState.industryRelevance,
      commonFoundationalKnowledge: formState.commonFoundationalKnowledge
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      transferableConcepts: formState.transferableConcepts
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      sharedTools: formState.sharedTools
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      similarCompetencies: formState.similarCompetencies
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      newConceptsToLearn: formState.newConceptsToLearn
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      additionalCertifications: formState.additionalCertifications
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      rationale:
        formState.rationale.trim() ||
        "HR-curated skill adjacency pathway configured for internal mobility planning.",
      dataTag: "Admin Custom",
    };

    if (formState.id) {
      updateAdjacency(formState.id, payload);
      setFeedbackBanner(
        `Updated skill adjacency relationship: ${payload.sourceSkill} → ${payload.targetSkill}.`,
      );
    } else {
      addAdjacency(payload);
      setFeedbackBanner(
        `Added new skill adjacency relationship: ${payload.sourceSkill} → ${payload.targetSkill}.`,
      );
    }
    setEditorOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skill Adjacency & Workforce Transition Intelligence"
        subtitle="Discovering, predicting and enabling the movement of talent between skills."
      >
        <Button variant="outline" size="sm" asChild className="whitespace-nowrap">
          <Link to="/hr/industry">
            <Globe className="mr-1.5 size-4" />
            Industry Intelligence
          </Link>
        </Button>
        <Button size="sm" onClick={() => setActiveTab("radar")} className="whitespace-nowrap">
          <Radar className="mr-1.5 size-4" />
          Opportunity Radar
        </Button>
      </PageHeader>

      {feedbackBanner ? (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 text-sm">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
            <p className="text-foreground">{feedbackBanner}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 shrink-0 px-2 text-xs"
            onClick={() => setFeedbackBanner(null)}
          >
            Dismiss
          </Button>
        </div>
      ) : null}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 rounded-xl border bg-muted/50 p-1">
          <TabsTrigger value="overview" className="gap-1.5 whitespace-nowrap text-xs sm:text-sm">
            <GitCompareArrows className="size-3.5" />
            Transition Overview & Flow
          </TabsTrigger>
          <TabsTrigger value="radar" className="gap-1.5 whitespace-nowrap text-xs sm:text-sm">
            <Radar className="size-3.5" />
            Opportunity Radar & Scenarios
          </TabsTrigger>
          <TabsTrigger value="employee" className="gap-1.5 whitespace-nowrap text-xs sm:text-sm">
            <Compass className="size-3.5" />
            Employee Transition Map & A–G
          </TabsTrigger>
          <TabsTrigger value="master" className="gap-1.5 whitespace-nowrap text-xs sm:text-sm">
            <Layers className="size-3.5" />
            Adjacency Master ({adjacencyList.length})
          </TabsTrigger>
        </TabsList>

        {/* =====================================================================
            TAB 1: TRANSITION OVERVIEW & ORG FLOW
        ===================================================================== */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={Users}
              label="Employees Assessed"
              value={`${kpis.totalEmployees}`}
              hint="20 detailed Nexora profiles · 7,508 FTE enterprise model"
              tone="primary"
            />
            <StatCard
              icon={TrendingUp}
              label="High / Very High Feasibility"
              value={`${kpis.highFeasibility}`}
              hint={`${kpis.moderateFeasibility} moderate · ${kpis.suitableEmps} reskilling-ready staff`}
              tone="success"
            />
            <StatCard
              icon={Award}
              label="Active / Completed Transitions"
              value={`${kpis.inProgress} / ${kpis.completedCount}`}
              hint="Live Transition Quests & validated outcomes"
              tone="electric"
            />
            <StatCard
              icon={Clock}
              label="Avg Customised Effort"
              value={`${kpis.avgEffort} hrs`}
              hint="Accelerated by verified adjacent proficiency"
              tone="warning"
            />
          </div>

          {/* Interactive Org Skill Movement Visualisation */}
          <Panel>
            <PanelTitle
              title="Organisational Skill Movement Visualiser"
              hint="Select any current workforce skill to inspect adjacent target transitions, eligible internal talent, and effort."
              action={
                <span className="text-[11px] font-medium text-muted-foreground">
                  Model-Estimated · DEMO DATA + Nexora
                </span>
              }
            />

            <div className="mb-4 flex flex-wrap items-center gap-1.5">
              {QUICK_FLOW_SOURCES.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => setFlowSource(skill)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors",
                    flowSource === skill
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {skill}
                </button>
              ))}
            </div>

            {flowData.branches.length > 0 ? (
              <div className="grid gap-4 lg:grid-cols-12">
                <div className="overflow-x-auto rounded-xl border bg-muted/20 p-4 lg:col-span-8">
                  <svg
                    viewBox="0 0 760 320"
                    className="h-auto w-full min-w-[540px]"
                    role="img"
                    aria-label={`Skill movement flow from ${flowSource}`}
                  >
                    <rect
                      x="14"
                      y="112"
                      width="196"
                      height="96"
                      rx="14"
                      className="fill-card stroke-primary"
                      strokeWidth="2"
                    />
                    <text
                      x="30"
                      y="140"
                      className="fill-muted-foreground text-[11px] font-medium uppercase"
                    >
                      Source Skill
                    </text>
                    <text x="30" y="164" className="fill-foreground text-[14px] font-semibold">
                      {flowSource.length > 22 ? `${flowSource.slice(0, 21)}…` : flowSource}
                    </text>
                    <text x="30" y="188" className="fill-primary text-[12px] font-medium">
                      {flowData.sourceHolders} Nexora staff (L2+)
                    </text>

                    {flowData.branches.map((branch, idx) => {
                      const count = flowData.branches.length;
                      const stepY = count > 1 ? 260 / (count - 1) : 0;
                      const cy = count === 1 ? 160 : 30 + idx * stepY;
                      const strokeClass =
                        branch.relation.adjacencyScore >= 80
                          ? "stroke-emerald-500"
                          : branch.relation.adjacencyScore >= 70
                            ? "stroke-blue-500"
                            : "stroke-amber-500";

                      return (
                        <g
                          key={branch.relation.id}
                          className="cursor-pointer"
                          onClick={() => {
                            setFilterSource(branch.relation.sourceSkill);
                            setFilterTarget(branch.relation.targetSkill);
                          }}
                        >
                          <path
                            d={`M 210 160 C 310 160, 325 ${cy}, 418 ${cy}`}
                            fill="none"
                            className={strokeClass}
                            strokeWidth={Math.max(1.8, branch.relation.adjacencyScore / 26)}
                            strokeOpacity={0.75}
                          />
                          <circle cx="418" cy={cy} r="4" className="fill-primary" />
                          <rect
                            x="426"
                            y={cy - 22}
                            width="320"
                            height="44"
                            rx="10"
                            className="fill-card stroke-border hover:stroke-primary"
                            strokeWidth="1.2"
                          />
                          <text
                            x="440"
                            y={cy - 3}
                            className="fill-foreground text-[12.5px] font-semibold"
                          >
                            {branch.relation.targetSkill.length > 28
                              ? `${branch.relation.targetSkill.slice(0, 27)}…`
                              : branch.relation.targetSkill}
                          </text>
                          <text x="440" y={cy + 13} className="fill-muted-foreground text-[10.5px]">
                            Adjacency {branch.relation.adjacencyScore}% ·{" "}
                            {branch.relation.expectedWeeks} wks · {branch.candidateCount} eligible (
                            {branch.highReadyCount} high)
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div className="space-y-2 lg:col-span-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Click any pathway to filter table
                  </p>
                  {flowData.branches.map((b) => (
                    <button
                      key={b.relation.id}
                      type="button"
                      onClick={() => {
                        setFilterSource(b.relation.sourceSkill);
                        setFilterTarget(b.relation.targetSkill);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-xl border bg-background p-3 text-left transition-colors hover:border-primary/50 hover:bg-muted/30"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{b.relation.targetSkill}</p>
                        <p className="text-xs text-muted-foreground">
                          {b.relation.category} · {b.relation.difficulty} difficulty ·{" "}
                          {b.relation.expectedLearningHours} hrs
                        </p>
                      </div>
                      <div className="shrink-0 text-right tabular-nums">
                        <p className="text-sm font-semibold text-primary">
                          {b.relation.adjacencyScore}%
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {b.candidateCount} eligible
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No outgoing adjacency relationships configured yet for {flowSource}. Add one in the
                Adjacency Master tab.
              </p>
            )}
          </Panel>

          {/* Skill Adjacency Heatmap */}
          <Panel>
            <PanelTitle
              title="Cross-Skill Adjacency Matrix"
              hint="Cell values show base skill adjacency score (0–100). Blank cells indicate low/non-transferable direct overlap."
            />
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="py-2 pr-3 font-medium">Source ↓ / Target →</th>
                    {HEATMAP_SKILLS.map((target) => (
                      <th
                        key={target}
                        className="max-w-[92px] px-1.5 py-2 text-center font-medium leading-tight"
                      >
                        {target
                          .replace(" / Data Visualisation", "")
                          .replace("Retrieval-Augmented Generation (RAG)", "RAG")}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {HEATMAP_SKILLS.map((src) => (
                    <tr key={src} className="border-b last:border-0">
                      <td className="py-2 pr-3 font-medium whitespace-nowrap">
                        {src
                          .replace(" / Data Visualisation", "")
                          .replace("Retrieval-Augmented Generation (RAG)", "RAG")}
                      </td>
                      {HEATMAP_SKILLS.map((tgt) => {
                        if (src === tgt) {
                          return (
                            <td key={tgt} className="px-1.5 py-1.5 text-center">
                              <span className="inline-block w-10 rounded bg-muted/60 py-1 text-[11px] text-muted-foreground">
                                —
                              </span>
                            </td>
                          );
                        }
                        const rel = adjacencyLookup.get(
                          `${src.toLowerCase()}::${tgt.toLowerCase()}`,
                        );
                        if (!rel) {
                          return (
                            <td
                              key={tgt}
                              className="px-1.5 py-1.5 text-center text-muted-foreground/40"
                            >
                              ·
                            </td>
                          );
                        }
                        const heatClass =
                          rel.adjacencyScore >= 82
                            ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-semibold"
                            : rel.adjacencyScore >= 70
                              ? "bg-blue-500/18 text-blue-700 dark:text-blue-300 font-medium"
                              : "bg-amber-500/20 text-amber-800 dark:text-amber-300";
                        return (
                          <td key={tgt} className="px-1.5 py-1.5 text-center tabular-nums">
                            <button
                              type="button"
                              onClick={() => {
                                setFilterSource(rel.sourceSkill);
                                setFilterTarget(rel.targetSkill);
                              }}
                              title={`${rel.sourceSkill} → ${rel.targetSkill}: ${rel.adjacencyScore}% (${rel.expectedWeeks} wks)`}
                              className={cn(
                                "inline-block w-10 rounded py-1 text-[11px] transition-opacity hover:opacity-80",
                                heatClass,
                              )}
                            >
                              {rel.adjacencyScore}%
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          {/* Multi-Facet Filter Bar + Candidate Transition Table */}
          <Panel>
            <PanelTitle
              title={`Workforce Skill Transition Opportunities (${filteredAssessments.length})`}
              hint="Employee-specific feasibility assessments computed live from Nexora Skills Passports, validation status, and learning history."
              action={
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs"
                  onClick={() => {
                    setFilterDept("all");
                    setFilterGrade("all");
                    setFilterCategory("all");
                    setFilterSource("all");
                    setFilterTarget("all");
                    setFilterMinLevel("1");
                    setFilterFeasibility("all");
                    setFilterStatus("all");
                  }}
                >
                  <Filter className="mr-1.5 size-3.5" />
                  Reset Filters
                </Button>
              }
            />

            <div className="mb-4 grid gap-2.5 sm:grid-cols-2 md:grid-cols-4">
              <Select value={filterDept} onValueChange={setFilterDept}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Business Unit" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Business Units</SelectItem>
                  {filterOptions.depts.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filterGrade} onValueChange={setFilterGrade}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Grade / Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Grades</SelectItem>
                  {filterOptions.grades.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Skill Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="Technology">Technology</SelectItem>
                  <SelectItem value="Human Resources">Human Resources</SelectItem>
                  <SelectItem value="Business">Business</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterFeasibility} onValueChange={setFilterFeasibility}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Feasibility Tier" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Feasibility Tiers</SelectItem>
                  <SelectItem value="Very High Feasibility">Very High</SelectItem>
                  <SelectItem value="High Feasibility">High</SelectItem>
                  <SelectItem value="Moderate Feasibility">Moderate</SelectItem>
                  <SelectItem value="Low Feasibility">Low</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterSource} onValueChange={setFilterSource}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Current Skill" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Current Skills</SelectItem>
                  {filterOptions.sources.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filterTarget} onValueChange={setFilterTarget}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Target Skill" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Target Skills</SelectItem>
                  {filterOptions.targets.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filterMinLevel} onValueChange={setFilterMinLevel}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Min Source Proficiency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Min Source: L1+</SelectItem>
                  <SelectItem value="2">Min Source: L2+</SelectItem>
                  <SelectItem value="3">Min Source: L3+</SelectItem>
                  <SelectItem value="4">Min Source: L4+</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Development Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="Not Started">Not Started</SelectItem>
                  <SelectItem value="Invited">Invited</SelectItem>
                  <SelectItem value="In Transition Quest">In Transition Quest</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b text-xs text-muted-foreground">
                    <th className="py-2.5 pr-3 font-medium">Employee</th>
                    <th className="px-2 py-2.5 font-medium">Source → Target Skill</th>
                    <th className="px-2 py-2.5 text-right font-medium">Adjacency</th>
                    <th className="px-2 py-2.5 text-right font-medium">Transferable</th>
                    <th className="px-2 py-2.5 font-medium">Feasibility (Est.)</th>
                    <th className="px-2 py-2.5 font-medium">Begin / Complete / Achieve</th>
                    <th className="px-2 py-2.5 text-right font-medium">Effort</th>
                    <th className="px-2 py-2.5 font-medium">Status</th>
                    <th className="py-2.5 pl-2 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredAssessments.slice(0, 28).map((a) => (
                    <tr key={`${a.employeeId}-${a.targetSkill}`} className="hover:bg-muted/25">
                      <td className="py-3 pr-3">
                        <p className="font-medium leading-tight">{a.employeeName}</p>
                        <p className="text-xs text-muted-foreground">
                          {a.businessUnit} · {a.employeeGrade}
                        </p>
                      </td>
                      <td className="px-2 py-3">
                        <div className="flex flex-wrap items-center gap-1 text-xs">
                          <span className="font-medium">{a.sourceSkill}</span>
                          <span className="text-muted-foreground">(L{a.sourceLevel})</span>
                          <ArrowRight className="size-3 text-muted-foreground" />
                          <span className="font-semibold text-primary">{a.targetSkill}</span>
                        </div>
                        <p className="text-[11px] text-muted-foreground">{a.category}</p>
                      </td>
                      <td className="px-2 py-3 text-right font-mono text-xs tabular-nums">
                        {a.skillAdjacencyScore}%
                      </td>
                      <td className="px-2 py-3 text-right font-mono text-xs tabular-nums">
                        {a.transferableKnowledgeScore}%
                      </td>
                      <td className="px-2 py-3">
                        <div className="flex items-center gap-1.5">
                          <Pill tone={feasibilityTone(a.feasibilityCategory)}>
                            {shortTier(a.feasibilityCategory)}
                          </Pill>
                          <span className="font-mono text-xs text-muted-foreground tabular-nums">
                            {a.feasibilityScore}
                          </span>
                        </div>
                      </td>
                      <td className="px-2 py-3 text-xs tabular-nums">
                        <span className="text-muted-foreground">
                          {a.likelihoodToBegin.label === "Unknown (Consent Needed)"
                            ? "Consent?"
                            : `${a.likelihoodToBegin.score}%`}
                        </span>
                        {" / "}
                        <span>{a.likelihoodToComplete.score}%</span>
                        {" / "}
                        <span className="font-medium">
                          {a.likelihoodToAchieveProficiency.score}%
                        </span>
                      </td>
                      <td className="px-2 py-3 text-right text-xs tabular-nums">
                        <p className="font-medium">{a.estimatedHours}h</p>
                        <p className="text-[11px] text-muted-foreground">
                          ~{a.estimatedWeeks}w (-{a.effortReductionPct}%)
                        </p>
                      </td>
                      <td className="px-2 py-3">
                        <Pill tone={statusTone(a.developmentStatus)}>{a.developmentStatus}</Pill>
                      </td>
                      <td className="py-3 pl-2 text-right">
                        <div className="flex justify-end gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 px-2 text-xs whitespace-nowrap"
                            onClick={() => openInspectEmployee(a.employeeId, a.targetSkill)}
                          >
                            Inspect A–G
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-xs whitespace-nowrap"
                            onClick={() => handleSingleInvite(a)}
                          >
                            <Send className="mr-1 size-3" />
                            Invite
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredAssessments.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-sm text-muted-foreground">
                        No transition records match the selected filters.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Note: Feasibility scores are model-estimated decision aids derived from verified skill
              adjacencies and permitted learning signals (no demographic attributes). Voluntary
              employee consent is required before any enrolment.
            </p>
          </Panel>
        </TabsContent>

        {/* =====================================================================
            TAB 2: OPPORTUNITY RADAR & 3-SCENARIO COMPARISON
        ===================================================================== */}
        <TabsContent value="radar" className="space-y-6">
          <Panel>
            <PanelTitle
              title="Skill Transition Opportunity Radar"
              hint="Evaluate future skill demand against internal supply, rank adjacent reskilling cohorts, and compare External Hiring vs Internal Reskilling vs Hybrid strategies."
              action={<Pill tone="warning">DEMO DATA + Live Nexora Supply</Pill>}
            />

            {/* 1-Click Demo Presets */}
            <div className="mb-5 flex flex-wrap gap-2">
              {RADAR_DEMO_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id)}
                  className={cn(
                    "rounded-xl border px-3 py-2 text-left text-xs transition-colors",
                    selectedPresetId === preset.id
                      ? "border-primary bg-primary/10 font-semibold text-foreground"
                      : "border-border bg-background text-muted-foreground hover:bg-muted/40 hover:text-foreground",
                  )}
                >
                  <span className="block">{preset.label}</span>
                  <span className="text-[11px] font-normal text-muted-foreground">
                    {preset.demoTag}
                  </span>
                </button>
              ))}
            </div>

            {/* Demand Control & Summary */}
            <div className="mb-5 grid gap-4 rounded-xl border bg-muted/20 p-4 md:grid-cols-12">
              <div className="md:col-span-8">
                <div className="flex flex-wrap items-center gap-2">
                  <Target className="size-4 text-primary" />
                  <h3 className="text-base font-semibold">{selectedPreset.targetSkill}</h3>
                  {radarResult.liveNewlyValidated > 0 ? (
                    <Pill tone="success">
                      +{radarResult.liveNewlyValidated} Live Quest Validated
                    </Pill>
                  ) : null}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{selectedPreset.summary}</p>
              </div>
              <div className="flex flex-col justify-center gap-1.5 md:col-span-4">
                <Label htmlFor="forecast-demand" className="text-xs text-muted-foreground">
                  12-Month Forecast Demand (FTE)
                </Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="forecast-demand"
                    type="number"
                    min={1}
                    max={500}
                    value={customDemand}
                    onChange={(e) => setCustomDemand(Math.max(1, Number(e.target.value) || 1))}
                    className="h-9 w-28 font-mono tabular-nums"
                  />
                  <span className="text-xs text-muted-foreground">
                    Default: {selectedPreset.forecastDemand12m} FTE
                  </span>
                </div>
              </div>
            </div>

            {/* Supply / Gap KPI Row */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <StatCard
                icon={Target}
                label="12M Forecast Demand"
                value={`${radarResult.forecastDemand}`}
                hint="Target FTE required"
                tone="primary"
              />
              <StatCard
                icon={UserCheck}
                label="Current Internal Supply"
                value={`${radarResult.currentSupply}`}
                hint={
                  radarResult.liveNewlyValidated > 0
                    ? `Includes +${radarResult.liveNewlyValidated} live validated`
                    : "Existing L3+ holders"
                }
                tone="success"
              />
              <StatCard
                icon={AlertTriangle}
                label="Projected Shortage"
                value={`${radarResult.existingGap}`}
                hint="Net gap to close"
                tone={radarResult.existingGap > 0 ? "danger" : "success"}
              />
              <StatCard
                icon={Sparkles}
                label="Adjacent Candidates"
                value={`${radarResult.adjacentCandidates.length}`}
                hint={`${radarResult.highFeasibilityCount} High/Very High`}
                tone="electric"
              />
              <StatCard
                icon={Clock}
                label="Avg Reskill Horizon"
                value={`${avgRadarWeeks} wks`}
                hint={`~${radarResult.estimatedAvgHours} hrs avg effort`}
                tone="warning"
              />
            </div>
          </Panel>

          {/* 3-Scenario Comparison Chart & Table */}
          <div className="grid gap-6 lg:grid-cols-12">
            <Panel className="lg:col-span-5">
              <PanelTitle
                title="Scenario Cost & Time Comparison"
                hint="Comparing External Hiring Only, Internal Reskilling Only, and Hybrid workforce strategies."
              />
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={scenarioChartData}
                    margin={{ top: 10, right: 12, left: 0, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 10,
                        fontSize: 12,
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="Cost (₹ Lakhs)" fill="#2563eb" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="Weeks to Ready" fill="#10b981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 rounded-xl border bg-muted/25 p-3 text-xs text-muted-foreground">
                <p className="font-medium text-foreground">Model Assumptions & Balanced Advisory</p>
                <ul className="mt-1 list-disc space-y-1 pl-4">
                  {radarResult.assumptions.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </Panel>

            <Panel className="lg:col-span-7">
              <PanelTitle
                title="3-Scenario Strategic Comparison Table"
                hint="Explicitly shows remaining shortage, training hours, time to availability, and trade-offs."
              />
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b text-xs text-muted-foreground">
                      <th className="py-2 pr-3 font-medium">Scenario</th>
                      <th className="px-2 py-2 text-right font-medium">Internal</th>
                      <th className="px-2 py-2 text-right font-medium">External</th>
                      <th className="px-2 py-2 text-right font-medium">Shortage</th>
                      <th className="px-2 py-2 text-right font-medium">Train Hrs</th>
                      <th className="px-2 py-2 text-right font-medium">Time</th>
                      <th className="py-2 pl-2 text-right font-medium">Est. Cost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {radarResult.scenarios.map((s) => (
                      <tr key={s.id} className="align-top">
                        <td className="py-3 pr-3">
                          <p className="font-semibold">{s.name}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">{s.tradeOffNote}</p>
                        </td>
                        <td className="px-2 py-3 text-right font-mono tabular-nums">
                          {s.internalReskilled}
                        </td>
                        <td className="px-2 py-3 text-right font-mono tabular-nums">
                          {s.externalHires}
                        </td>
                        <td className="px-2 py-3 text-right font-mono tabular-nums">
                          <span
                            className={
                              s.remainingShortage > 0
                                ? "font-semibold text-destructive"
                                : "font-semibold text-emerald-600"
                            }
                          >
                            {s.remainingShortage}
                          </span>
                        </td>
                        <td className="px-2 py-3 text-right font-mono tabular-nums">
                          {s.totalTrainingHours.toLocaleString()}h
                        </td>
                        <td className="px-2 py-3 text-right font-mono tabular-nums">
                          {s.estimatedWeeksToAvailability}w
                        </td>
                        <td className="py-3 pl-2 text-right font-mono font-semibold tabular-nums">
                          {formatInrLakhs(s.estimatedCostInr)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          </div>

          {/* Ranked Adjacent Employees + Bulk Voluntary Invitation */}
          <Panel>
            <PanelTitle
              title={`Ranked Internal Reskilling Candidates → ${selectedPreset.targetSkill} (${radarResult.adjacentCandidates.length})`}
              hint="Select employees to send voluntary learning invitations. Employees are never auto-enrolled without consent."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs whitespace-nowrap"
                  onClick={() => {
                    const topHigh = radarResult.adjacentCandidates
                      .filter(
                        (c) =>
                          c.feasibilityCategory === "Very High Feasibility" ||
                          c.feasibilityCategory === "High Feasibility",
                      )
                      .map((c) => c.employeeId);
                    setSelectedRadarEmpIds(topHigh);
                  }}
                >
                  Select High Feasibility
                </Button>
              }
            />

            {selectedRadarEmpIds.length > 0 ? (
              <div className="mb-4 flex flex-col gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4 sm:flex-row sm:items-end">
                <div className="flex-1 space-y-2">
                  <Label htmlFor="bulk-note" className="text-xs font-semibold">
                    Voluntary Learning Invitation Note ({selectedRadarEmpIds.length} selected)
                  </Label>
                  <Input
                    id="bulk-note"
                    placeholder={`Optional personalised message inviting staff to explore ${selectedPreset.targetSkill}...`}
                    value={inviteNote}
                    onChange={(e) => setInviteNote(e.target.value)}
                    className="h-9 bg-background text-xs"
                  />
                  <label className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Checkbox
                      checked={includeQuestRec}
                      onCheckedChange={(v) => setIncludeQuestRec(Boolean(v))}
                    />
                    Include tailored Transition Career Quest recommendation (opt-in only)
                  </label>
                </div>
                <Button size="sm" onClick={handleBulkInvite} className="whitespace-nowrap">
                  <Send className="mr-1.5 size-3.5" />
                  Send Voluntary Invitations
                </Button>
              </div>
            ) : null}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b text-xs text-muted-foreground">
                    <th className="w-9 py-2.5">
                      <Checkbox
                        checked={
                          radarResult.adjacentCandidates.length > 0 &&
                          selectedRadarEmpIds.length === radarResult.adjacentCandidates.length
                        }
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedRadarEmpIds(
                              radarResult.adjacentCandidates.map((c) => c.employeeId),
                            );
                          } else {
                            setSelectedRadarEmpIds([]);
                          }
                        }}
                        aria-label="Select all candidates"
                      />
                    </th>
                    <th className="py-2.5 pr-3 font-medium">Employee</th>
                    <th className="px-2 py-2.5 font-medium">Adjacent Source Skill</th>
                    <th className="px-2 py-2.5 text-right font-medium">Transferable</th>
                    <th className="px-2 py-2.5 font-medium">Feasibility</th>
                    <th className="px-2 py-2.5 font-medium">Begin / Complete / Achieve</th>
                    <th className="px-2 py-2.5 text-right font-medium">Custom Effort</th>
                    <th className="px-2 py-2.5 font-medium">Status</th>
                    <th className="py-2.5 pl-2 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {radarResult.adjacentCandidates.map((c) => {
                    const checked = selectedRadarEmpIds.includes(c.employeeId);
                    const rel = adjacencyList.find((r) => r.id === c.relationId) ?? null;
                    return (
                      <tr key={c.employeeId} className="hover:bg-muted/25">
                        <td className="py-3">
                          <Checkbox
                            checked={checked}
                            onCheckedChange={(val) => {
                              setSelectedRadarEmpIds((prev) =>
                                val
                                  ? [...prev, c.employeeId]
                                  : prev.filter((id) => id !== c.employeeId),
                              );
                            }}
                            aria-label={`Select ${c.employeeName}`}
                          />
                        </td>
                        <td className="py-3 pr-3">
                          <p className="font-medium leading-tight">{c.employeeName}</p>
                          <p className="text-xs text-muted-foreground">
                            {c.employeeRole} · {c.businessUnit}
                          </p>
                        </td>
                        <td className="px-2 py-3 text-xs">
                          <span className="font-medium">{c.sourceSkill}</span>{" "}
                          <span className="text-muted-foreground">(L{c.sourceLevel})</span>
                          {c.corroboratingSkills.length > 0 ? (
                            <p className="text-[11px] text-muted-foreground">
                              +{c.corroboratingSkills.map((s) => s.name).join(", ")}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-2 py-3 text-right font-mono text-xs tabular-nums">
                          {c.transferableKnowledgeScore}%
                        </td>
                        <td className="px-2 py-3">
                          <div className="flex items-center gap-1.5">
                            <Pill tone={feasibilityTone(c.feasibilityCategory)}>
                              {shortTier(c.feasibilityCategory)}
                            </Pill>
                            <span className="font-mono text-xs text-muted-foreground tabular-nums">
                              {c.feasibilityScore}
                            </span>
                          </div>
                        </td>
                        <td className="px-2 py-3 text-xs tabular-nums">
                          <span className="text-muted-foreground">
                            {c.likelihoodToBegin.label === "Unknown (Consent Needed)"
                              ? "Consent?"
                              : `${c.likelihoodToBegin.score}%`}
                          </span>
                          {" / "}
                          <span>{c.likelihoodToComplete.score}%</span>
                          {" / "}
                          <span className="font-medium">
                            {c.likelihoodToAchieveProficiency.score}%
                          </span>
                        </td>
                        <td className="px-2 py-3 text-right text-xs tabular-nums">
                          <p className="font-medium">
                            {c.estimatedHours}h · {c.estimatedWeeks}w
                          </p>
                          <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                            -{c.effortReductionPct}% saved
                          </p>
                        </td>
                        <td className="px-2 py-3">
                          <Pill tone={statusTone(c.developmentStatus)}>{c.developmentStatus}</Pill>
                        </td>
                        <td className="py-3 pl-2 text-right">
                          <div className="flex justify-end gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 px-2 text-xs whitespace-nowrap"
                              onClick={() => openInspectEmployee(c.employeeId, c.targetSkill)}
                            >
                              A–G Detail
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-xs whitespace-nowrap"
                              onClick={() => handleLaunchQuest(c, rel)}
                            >
                              Quest
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        </TabsContent>

        {/* =====================================================================
            TAB 3: EMPLOYEE TRANSITION MAP & A–G FEASIBILITY
        ===================================================================== */}
        <TabsContent value="employee" className="space-y-6">
          <Panel>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-base font-semibold">
                  Employee-Level Skill Transition Map & Feasibility Assessment
                </h2>
                <p className="text-sm text-muted-foreground">
                  Inspect how an individual employee&apos;s verified skills transfer to adjacent
                  target skills with customised effort and A–G scoring.
                </p>
              </div>
              <div className="w-full md:w-72">
                <Select
                  value={selectedEmpId}
                  onValueChange={(id) => {
                    setSelectedEmpId(id);
                    setSelectedAssessmentKey(null);
                  }}
                >
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="Choose employee" />
                  </SelectTrigger>
                  <SelectContent>
                    {TEAM_COHORT.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.name} · {e.role} ({e.dept})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Quick Demo Jumps */}
            <div className="mt-4 flex flex-wrap gap-2">
              {[
                {
                  id: "NX10002",
                  label: "Demo 1 · Arjun Reddy (AWS → Azure)",
                  target: "Microsoft Azure",
                },
                {
                  id: "NX10003",
                  label: "Demo 2 · Priya Nair (Python → Java)",
                  target: "Java",
                },
                {
                  id: "NX10011",
                  label: "Demo 3 · Divya Menon (Process Mining → HR Analytics)",
                  target: "HR Analytics",
                },
                {
                  id: "NX10001",
                  label: "Nexora AI · Ananya Iyer (GenAI → RAG)",
                  target: "Retrieval-Augmented Generation (RAG)",
                },
              ].map((demo) => (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => openInspectEmployee(demo.id, demo.target)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                    selectedEmpId === demo.id
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-background text-muted-foreground hover:bg-muted",
                  )}
                >
                  {demo.label}
                </button>
              ))}
            </div>
          </Panel>

          {/* Learning Readiness Profile (Permitted Evidence Only) */}
          <Panel>
            <PanelTitle
              title={`Learning Readiness Profile · ${selectedEmp.name} (${selectedEmp.role})`}
              hint={`${selectedEmp.dept} · ${selectedEmp.grade} · ${selectedEmp.location} · Readiness Score ${selectedEmpReadiness.readinessScore}/100 (${selectedEmpReadiness.readinessBand})`}
              action={
                <Pill tone="success">
                  <ShieldCheck className="size-3" />
                  Zero Demographic Inference
                </Pill>
              }
            />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <div className="rounded-xl border bg-muted/20 p-3">
                <p className="text-xs font-medium text-muted-foreground">Courses Completed</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">
                  {selectedEmpReadiness.coursesCompleted}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {selectedEmpReadiness.coursesInProgress} in progress
                </p>
              </div>
              <div className="rounded-xl border bg-muted/20 p-3">
                <p className="text-xs font-medium text-muted-foreground">Avg Assessment</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">
                  {selectedEmpReadiness.avgAssessmentScore !== null
                    ? `${selectedEmpReadiness.avgAssessmentScore}%`
                    : "Pending"}
                </p>
                <p className="text-[11px] text-muted-foreground">Independent / LMS checks</p>
              </div>
              <div className="rounded-xl border bg-muted/20 p-3">
                <p className="text-xs font-medium text-muted-foreground">Verified Passport</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">
                  {selectedEmpReadiness.validatedSkillRatioPct}%
                </p>
                <p className="text-[11px] text-muted-foreground">Manager / Assessed ratio</p>
              </div>
              <div className="rounded-xl border bg-muted/20 p-3">
                <p className="text-xs font-medium text-muted-foreground">Project Application</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">
                  {selectedEmpReadiness.avgProjectRating !== null
                    ? `${selectedEmpReadiness.avgProjectRating}/5`
                    : "N/A"}
                </p>
                <p className="text-[11px] text-muted-foreground">Live delivery rating</p>
              </div>
              <div className="rounded-xl border bg-muted/20 p-3">
                <p className="text-xs font-medium text-muted-foreground">Weekly Capacity</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">
                  {selectedEmpReadiness.weeklyLearningHours} hrs/wk
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {selectedEmpReadiness.priorTransitionsCount} prior transition
                  {selectedEmpReadiness.priorTransitionsCount === 1 ? "" : "s"}
                </p>
              </div>
            </div>
            <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
              <Info className="mt-0.5 size-3.5 shrink-0 text-primary" />
              <span>{selectedEmpReadiness.guardrailNote}</span>
            </p>
          </Panel>

          {/* Split Transition Map: Current Skills vs Adjacent Transitions */}
          <div className="grid gap-6 lg:grid-cols-12">
            <Panel className="lg:col-span-5">
              <PanelTitle
                title={`Current Skills Passport (${selectedEmpSkills.length})`}
                hint="Live proficiency & verification status feeding transition scoring."
              />
              <div className="space-y-2.5">
                {selectedEmpSkills.map((sk) => (
                  <div
                    key={sk.id}
                    className="flex items-center justify-between gap-3 rounded-xl border bg-background p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{sk.name}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <LevelPips level={sk.level} />
                        <span className="text-xs text-muted-foreground">L{sk.level}/5</span>
                      </div>
                    </div>
                    <ValidationBadge status={sk.validation} />
                  </div>
                ))}
              </div>
            </Panel>

            <Panel className="lg:col-span-7">
              <PanelTitle
                title={`Adjacent & Target Transition Map (${selectedEmpTransitions.length})`}
                hint="Grouped by customised training effort. Click any target skill to inspect full A–G feasibility."
              />

              <div className="space-y-5">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                    Minimal Additional Training (≤ 52 hrs customised) ·{" "}
                    {minimalTrainingTransitions.length}
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {minimalTrainingTransitions.map((t) => {
                      const isSelected =
                        activeAssessment?.targetSkill === t.targetSkill &&
                        activeAssessment?.employeeId === t.employeeId;
                      return (
                        <button
                          key={t.targetSkill}
                          type="button"
                          onClick={() =>
                            setSelectedAssessmentKey(`${t.employeeId}::${t.targetSkill}`)
                          }
                          className={cn(
                            "rounded-xl border p-3 text-left transition-all",
                            isSelected
                              ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                              : "border-border bg-background hover:border-primary/40",
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold leading-snug">{t.targetSkill}</p>
                            <Pill tone={feasibilityTone(t.feasibilityCategory)}>
                              {shortTier(t.feasibilityCategory)}
                            </Pill>
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            Via {t.sourceSkill} (L{t.sourceLevel}) · {t.estimatedHours}h (~
                            {t.estimatedWeeks}w)
                          </p>
                          <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
                            <span>Transferable: {t.transferableKnowledgeScore}%</span>
                            <span className="font-medium text-emerald-600 dark:text-emerald-400">
                              -{t.effortReductionPct}% effort saved
                            </span>
                          </div>
                        </button>
                      );
                    })}
                    {minimalTrainingTransitions.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        No minimal-training transitions found for current skill profile.
                      </p>
                    ) : null}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-400">
                    Substantial Additional Training (&gt; 52 hrs customised) ·{" "}
                    {substantialTrainingTransitions.length}
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {substantialTrainingTransitions.map((t) => {
                      const isSelected =
                        activeAssessment?.targetSkill === t.targetSkill &&
                        activeAssessment?.employeeId === t.employeeId;
                      return (
                        <button
                          key={t.targetSkill}
                          type="button"
                          onClick={() =>
                            setSelectedAssessmentKey(`${t.employeeId}::${t.targetSkill}`)
                          }
                          className={cn(
                            "rounded-xl border p-3 text-left transition-all",
                            isSelected
                              ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                              : "border-border bg-background hover:border-primary/40",
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold leading-snug">{t.targetSkill}</p>
                            <Pill tone={feasibilityTone(t.feasibilityCategory)}>
                              {shortTier(t.feasibilityCategory)}
                            </Pill>
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            Via {t.sourceSkill} (L{t.sourceLevel}) · {t.estimatedHours}h (~
                            {t.estimatedWeeks}w)
                          </p>
                          <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
                            <span>Transferable: {t.transferableKnowledgeScore}%</span>
                            <span>Gap: {t.skillGapScore}%</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </Panel>
          </div>

          {/* Detailed A–G Feasibility Assessment Panel */}
          {activeAssessment ? (
            <Panel>
              <PanelTitle
                title={`A–G Skill Transition Feasibility Assessment · ${activeAssessment.sourceSkill} (L${activeAssessment.sourceLevel}) → ${activeAssessment.targetSkill} (Target L${activeAssessment.targetLevel})`}
                hint={`Employee: ${activeAssessment.employeeName} · Model-Estimated Score ${activeAssessment.feasibilityScore}/100 (${activeAssessment.feasibilityCategory}) · Confidence: ${activeAssessment.confidenceLevel}`}
                action={
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleSingleInvite(activeAssessment)}
                    >
                      <Send className="mr-1.5 size-3.5" />
                      Send Voluntary Invitation
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleLaunchQuest(activeAssessment, activeAssessmentRelation)}
                    >
                      <Sparkles className="mr-1.5 size-3.5" />
                      Create Transition Quest
                    </Button>
                  </div>
                }
              />

              {/* A–E Core Score Breakdown */}
              <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <div className="rounded-xl border bg-muted/20 p-3.5">
                  <p className="text-xs text-muted-foreground">A. Skill Adjacency</p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums">
                    {activeAssessment.skillAdjacencyScore}%
                  </p>
                  <Meter
                    value={activeAssessment.skillAdjacencyScore}
                    tone="electric"
                    className="mt-2"
                  />
                </div>
                <div className="rounded-xl border bg-muted/20 p-3.5">
                  <p className="text-xs text-muted-foreground">B. Transferable Knowledge</p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums">
                    {activeAssessment.transferableKnowledgeScore}%
                  </p>
                  <Meter
                    value={activeAssessment.transferableKnowledgeScore}
                    tone="success"
                    className="mt-2"
                  />
                </div>
                <div className="rounded-xl border bg-muted/20 p-3.5">
                  <p className="text-xs text-muted-foreground">C. Remaining Skill Gap</p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums">
                    {activeAssessment.skillGapScore}%
                  </p>
                  <Meter value={activeAssessment.skillGapScore} tone="warning" className="mt-2" />
                </div>
                <div className="rounded-xl border bg-muted/20 p-3.5">
                  <p className="text-xs text-muted-foreground">D. Learning Readiness</p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums">
                    {activeAssessment.learningReadiness.readinessScore}%
                  </p>
                  <Meter
                    value={activeAssessment.learningReadiness.readinessScore}
                    tone="primary"
                    className="mt-2"
                  />
                </div>
                <div className="rounded-xl border bg-muted/20 p-3.5">
                  <p className="text-xs text-muted-foreground">E. Model-Est. Feasibility</p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-2xl font-semibold tabular-nums">
                      {activeAssessment.feasibilityScore}
                    </span>
                    <Pill tone={feasibilityTone(activeAssessment.feasibilityCategory)}>
                      {shortTier(activeAssessment.feasibilityCategory)}
                    </Pill>
                  </div>
                  <p className="mt-1.5 text-[11px] text-muted-foreground">
                    G. Confidence: <strong>{activeAssessment.confidenceLevel}</strong>
                  </p>
                </div>
              </div>

              {/* Strictly Separated 3-Stage Outcome Likelihoods */}
              <div className="mb-6 rounded-xl border bg-background p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Three Distinct Transition Outcomes (Never Conflated)
                </p>
                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium">1. Likelihood of Beginning</span>
                      <span className="font-mono font-semibold tabular-nums">
                        {activeAssessment.likelihoodToBegin.label === "Unknown (Consent Needed)"
                          ? "Unknown (Consent)"
                          : `${activeAssessment.likelihoodToBegin.score}%`}
                      </span>
                    </div>
                    <Meter
                      value={activeAssessment.likelihoodToBegin.score}
                      tone={
                        activeAssessment.likelihoodToBegin.label === "Unknown (Consent Needed)"
                          ? "muted"
                          : "electric"
                      }
                      className="my-2"
                    />
                    <p className="text-[11px] text-muted-foreground">
                      {activeAssessment.likelihoodToBegin.reason}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium">2. Likelihood of Completing</span>
                      <span className="font-mono font-semibold tabular-nums">
                        {activeAssessment.likelihoodToComplete.score}% (
                        {activeAssessment.likelihoodToComplete.label})
                      </span>
                    </div>
                    <Meter
                      value={activeAssessment.likelihoodToComplete.score}
                      tone="primary"
                      className="my-2"
                    />
                    <p className="text-[11px] text-muted-foreground">
                      {activeAssessment.likelihoodToComplete.reason}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium">
                        3. Achieving Proficiency (L{activeAssessment.targetLevel})
                      </span>
                      <span className="font-mono font-semibold tabular-nums">
                        {activeAssessment.likelihoodToAchieveProficiency.score}% (
                        {activeAssessment.likelihoodToAchieveProficiency.label})
                      </span>
                    </div>
                    <Meter
                      value={activeAssessment.likelihoodToAchieveProficiency.score}
                      tone="success"
                      className="my-2"
                    />
                    <p className="text-[11px] text-muted-foreground">
                      {activeAssessment.likelihoodToAchieveProficiency.reason}
                    </p>
                  </div>
                </div>
              </div>

              {/* F. Customised Development Effort & Pathway Breakdown */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border bg-muted/15 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    F. Customised Development Effort (Accelerated Pathway)
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center tabular-nums">
                    <div className="rounded-lg border bg-background p-2.5">
                      <p className="text-lg font-semibold">{activeAssessment.estimatedHours}h</p>
                      <p className="text-[11px] text-muted-foreground">Custom Hours</p>
                    </div>
                    <div className="rounded-lg border bg-background p-2.5">
                      <p className="text-lg font-semibold">{activeAssessment.estimatedWeeks}w</p>
                      <p className="text-[11px] text-muted-foreground">Est. Timeline</p>
                    </div>
                    <div className="rounded-lg border bg-background p-2.5">
                      <p className="text-lg font-semibold text-emerald-600 dark:text-emerald-400">
                        -{activeAssessment.effortReductionPct}%
                      </p>
                      <p className="text-[11px] text-muted-foreground">Effort Saved</p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">
                    <strong className="text-foreground">Practical Assignments:</strong>{" "}
                    {activeAssessment.practicalAssignments.join(" · ")}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    <strong className="text-foreground">Assessment Gate:</strong>{" "}
                    {activeAssessment.assessmentRequirement}
                  </p>
                  {activeAssessment.corroboratingSkills.length > 0 ? (
                    <p className="mt-2 text-xs text-muted-foreground">
                      <strong className="text-foreground">Corroborating Skills Reused:</strong>{" "}
                      {activeAssessment.corroboratingSkills
                        .map((s) => `${s.name} (L${s.level})`)
                        .join(" · ")}
                    </p>
                  ) : null}
                </div>

                <div className="rounded-xl border bg-muted/15 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Transferable Concepts vs New Concepts to Master
                  </p>
                  {activeAssessmentRelation ? (
                    <div className="mt-2.5 space-y-2.5 text-xs">
                      <div>
                        <p className="font-medium text-emerald-700 dark:text-emerald-400">
                          Reusable / Transferable Knowledge:
                        </p>
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-muted-foreground">
                          {activeAssessmentRelation.transferableConcepts.map((c) => (
                            <li key={c}>{c}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-medium text-primary">Focused New Concepts & Labs:</p>
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-muted-foreground">
                          {activeAssessmentRelation.newConceptsToLearn.map((c) => (
                            <li key={c}>{c}</li>
                          ))}
                        </ul>
                      </div>
                      {activeAssessmentRelation.additionalCertifications.length > 0 ? (
                        <p className="text-muted-foreground">
                          <strong className="text-foreground">Target Certification:</strong>{" "}
                          {activeAssessmentRelation.additionalCertifications.join(" · ")}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>

              <p className="mt-4 text-xs text-muted-foreground">
                <strong className="text-foreground">Model Limitation & Confidence Note:</strong>{" "}
                {activeAssessment.confidenceReason} {activeAssessment.limitationNote}
              </p>
            </Panel>
          ) : null}
        </TabsContent>

        {/* =====================================================================
            TAB 4: SKILL ADJACENCY MASTER (HR ADMIN EDITOR)
        ===================================================================== */}
        <TabsContent value="master" className="space-y-6">
          <Panel>
            <PanelTitle
              title="Skill Adjacency Master Repository"
              hint="Maintain cross-domain Technology, Human Resources, and Business skill relationships with all 12 transferability attributes."
              action={
                <Button size="sm" onClick={openNewAdjacency} className="whitespace-nowrap">
                  <Plus className="mr-1.5 size-4" />
                  Add Skill Relationship
                </Button>
              }
            />

            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                <Input
                  placeholder="Search source skill, target skill, or rationale..."
                  value={masterSearch}
                  onChange={(e) => setMasterSearch(e.target.value)}
                  className="h-9 pl-9 text-xs"
                />
              </div>
              <Select value={masterDomain} onValueChange={setMasterDomain}>
                <SelectTrigger className="h-9 w-full text-xs sm:w-48">
                  <SelectValue placeholder="Domain" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Domains ({adjacencyList.length})</SelectItem>
                  <SelectItem value="Technology">Technology</SelectItem>
                  <SelectItem value="Human Resources">Human Resources</SelectItem>
                  <SelectItem value="Business">Business</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              {filteredMaster.map((rel) => (
                <div key={rel.id} className="rounded-xl border bg-background p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold">{rel.sourceSkill}</span>
                        <ArrowRight className="size-3.5 text-primary" />
                        <span className="text-sm font-semibold text-primary">
                          {rel.targetSkill}
                        </span>
                        <Pill tone="muted">{rel.category}</Pill>
                        <Pill
                          tone={
                            rel.adjacencyScore >= 80
                              ? "success"
                              : rel.adjacencyScore >= 68
                                ? "electric"
                                : "warning"
                          }
                        >
                          Adjacency {rel.adjacencyScore}%
                        </Pill>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Difficulty: <strong>{rel.difficulty}</strong> · Effort:{" "}
                        <strong>
                          {rel.expectedLearningHours} hrs / {rel.expectedWeeks} wks
                        </strong>{" "}
                        · Industry Relevance: <strong>{rel.industryRelevance}</strong> · Source:{" "}
                        {rel.dataTag}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 px-2.5 text-xs"
                      onClick={() => openEditAdjacency(rel)}
                    >
                      <Edit3 className="mr-1 size-3" />
                      Edit
                    </Button>
                  </div>

                  <p className="mt-2 text-xs text-muted-foreground">{rel.rationale}</p>

                  <div className="mt-3 grid gap-3 border-t pt-3 text-xs md:grid-cols-3">
                    <div>
                      <p className="font-medium text-foreground">Foundational & Transferable</p>
                      <p className="mt-1 text-muted-foreground">
                        {rel.transferableConcepts.slice(0, 2).join(" · ")}
                      </p>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Shared Tools & Competencies</p>
                      <p className="mt-1 text-muted-foreground">
                        {[
                          ...rel.sharedTools.slice(0, 3),
                          ...rel.similarCompetencies.slice(0, 2),
                        ].join(" · ")}
                      </p>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">New Concepts & Certifications</p>
                      <p className="mt-1 text-muted-foreground">
                        {rel.newConceptsToLearn.slice(0, 2).join(" · ")}
                        {rel.additionalCertifications[0]
                          ? ` (${rel.additionalCertifications[0]})`
                          : ""}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          {/* Non-Transferable Guardrail Box */}
          <Panel>
            <PanelTitle
              title="Non-Transferable Same-Category Guardrails"
              hint="SKILLVERSE never assumes skills in the same broad domain are automatically transferable. Examples explicitly blocked from false adjacency:"
            />
            <div className="grid gap-3 md:grid-cols-3">
              {NON_TRANSFERABLE_EXAMPLES.map((ex) => (
                <div
                  key={`${ex.source}-${ex.target}`}
                  className="rounded-xl border bg-muted/20 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold">
                      {ex.source} ≠ {ex.target}
                    </p>
                    <Pill tone="danger">Not Adjacent</Pill>
                  </div>
                  <p className="mt-1 text-[11px] font-medium text-muted-foreground">
                    Same category: {ex.category}
                  </p>
                  <p className="mt-1.5 text-xs text-muted-foreground">{ex.reason}</p>
                </div>
              ))}
            </div>
          </Panel>
        </TabsContent>
      </Tabs>

      {/* Add / Edit Skill Adjacency Dialog */}
      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {formState.id
                ? "Edit Skill Adjacency Relationship"
                : "Add Skill Adjacency Relationship"}
            </DialogTitle>
            <DialogDescription>
              Define verified conceptual overlap, required new skills, and effort expectations. All
              transitions recalculate immediately across HR and Employee portals.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 py-2 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="adj-source" className="text-xs">
                Source Skill
              </Label>
              <Input
                id="adj-source"
                value={formState.sourceSkill}
                onChange={(e) => setFormState((s) => ({ ...s, sourceSkill: e.target.value }))}
                placeholder="e.g. AWS"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="adj-target" className="text-xs">
                Target Skill
              </Label>
              <Input
                id="adj-target"
                value={formState.targetSkill}
                onChange={(e) => setFormState((s) => ({ ...s, targetSkill: e.target.value }))}
                placeholder="e.g. Microsoft Azure"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Domain Category</Label>
              <Select
                value={formState.category}
                onValueChange={(v) =>
                  setFormState((s) => ({ ...s, category: v as AdjacencyDomain }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Technology">Technology</SelectItem>
                  <SelectItem value="Human Resources">Human Resources</SelectItem>
                  <SelectItem value="Business">Business</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Transition Difficulty</Label>
              <Select
                value={formState.difficulty}
                onValueChange={(v) =>
                  setFormState((s) => ({ ...s, difficulty: v as TransitionDifficulty }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Moderate">Moderate</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="adj-score" className="text-xs">
                Adjacency Score (25–98%)
              </Label>
              <Input
                id="adj-score"
                type="number"
                min={25}
                max={98}
                value={formState.adjacencyScore}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, adjacencyScore: Number(e.target.value) }))
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label htmlFor="adj-hrs" className="text-xs">
                  Base Hours
                </Label>
                <Input
                  id="adj-hrs"
                  type="number"
                  min={8}
                  value={formState.expectedLearningHours}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, expectedLearningHours: Number(e.target.value) }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="adj-wks" className="text-xs">
                  Base Weeks
                </Label>
                <Input
                  id="adj-wks"
                  type="number"
                  min={2}
                  value={formState.expectedWeeks}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, expectedWeeks: Number(e.target.value) }))
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="adj-trans" className="text-xs">
                Transferable Concepts (one per line)
              </Label>
              <Textarea
                id="adj-trans"
                rows={2}
                value={formState.transferableConcepts}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, transferableConcepts: e.target.value }))
                }
                placeholder="VPC Networking → Azure VNet&#10;IAM Policies → Entra ID RBAC"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="adj-new" className="text-xs">
                New Concepts to Learn (one per line)
              </Label>
              <Textarea
                id="adj-new"
                rows={2}
                value={formState.newConceptsToLearn}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, newConceptsToLearn: e.target.value }))
                }
                placeholder="Azure Policy & Management Groups&#10;Bicep IaC"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="adj-tools" className="text-xs">
                Shared Tools (comma-separated)
              </Label>
              <Input
                id="adj-tools"
                value={formState.sharedTools}
                onChange={(e) => setFormState((s) => ({ ...s, sharedTools: e.target.value }))}
                placeholder="Terraform, Docker, Git"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="adj-certs" className="text-xs">
                Certifications (comma-separated)
              </Label>
              <Input
                id="adj-certs"
                value={formState.additionalCertifications}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, additionalCertifications: e.target.value }))
                }
                placeholder="AZ-104: Azure Administrator"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="adj-rationale" className="text-xs">
                Adjacency Rationale
              </Label>
              <Textarea
                id="adj-rationale"
                rows={2}
                value={formState.rationale}
                onChange={(e) => setFormState((s) => ({ ...s, rationale: e.target.value }))}
                placeholder="Explain why these skills are genuinely transferable..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditorOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveAdjacencyForm}>
              {formState.id ? "Save Changes" : "Add Relationship"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
