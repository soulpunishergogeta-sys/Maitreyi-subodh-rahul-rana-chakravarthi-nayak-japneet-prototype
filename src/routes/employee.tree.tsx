import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Coins,
  Compass,
  Lock,
  Route as RouteIcon,
  Target,
  TrendingUp,
  TriangleAlert,
  Trophy,
  Wrench,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { LevelPips, PageHeader, Panel, PanelTitle, Pill, type Tone } from "@/components/sv";
import { pageHead } from "@/lib/head";
import { computeLiveTreeNodes, findSkillRoute } from "@/lib/matching";
import {
  NEXORA_SKILL_TAXONOMY,
  NODE_H,
  NODE_W,
  ROLE_PROFILES,
  TREE_H,
  TREE_W,
  levelName,
  type NodeState,
  type TreeNode,
} from "@/lib/skillverse-data";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/employee/tree")({
  head: () =>
    pageHead(
      "Career Skill Tree & Route Finder",
      "Explore Nexora career pathways across 20 roles and find shortest transferable skill routes across all 45 skills.",
    ),
  component: SkillTree,
});

const STATE: Record<
  NodeState,
  { label: string; tone: Tone; icon: typeof Check; node: string; dot: string }
> = {
  acquired: {
    label: "Verified / mastered",
    tone: "success",
    icon: Check,
    node: "border-success/50 bg-success/10 hover:shadow-[0_0_0_4px_color-mix(in_oklab,var(--success)_18%,transparent)]",
    dot: "bg-success text-success-foreground",
  },
  developing: {
    label: "Currently developing",
    tone: "electric",
    icon: TrendingUp,
    node: "border-electric/50 bg-electric/10 hover:shadow-[0_0_0_4px_color-mix(in_oklab,var(--electric)_18%,transparent)]",
    dot: "bg-electric text-primary-foreground",
  },
  gap: {
    label: "Skill gap",
    tone: "warning",
    icon: TriangleAlert,
    node: "border-warning/70 bg-warning/15 hover:shadow-[0_0_0_4px_color-mix(in_oklab,var(--warning)_22%,transparent)]",
    dot: "bg-warning text-warning-foreground",
  },
  locked: {
    label: "Not yet unlocked",
    tone: "muted",
    icon: Lock,
    node: "border-border bg-muted/70 text-muted-foreground hover:shadow-[0_0_0_4px_var(--muted)]",
    dot: "bg-muted-foreground/30 text-muted-foreground",
  },
};

const STAGES = [
  { x: 16, y: 8, label: "Core Foundations", sub: "Base capabilities" },
  { x: 300, y: 8, label: "Engineering & Data", sub: "Practitioner core" },
  { x: 590, y: 8, label: "High-Growth Track", sub: "Cloud · AI · Sec" },
  { x: 900, y: 8, label: "Frontier & Lead", sub: "Strategic H3 skills" },
];

const ROUTE_DESTINATIONS = [
  ...NEXORA_SKILL_TAXONOMY.filter((s) => s.lifecycleStage === "Emerging").map((s) => s.skillName),
  ...NEXORA_SKILL_TAXONOMY.filter((s) => s.lifecycleStage === "Growing").map((s) => s.skillName),
  ...NEXORA_SKILL_TAXONOMY.filter(
    (s) => s.lifecycleStage !== "Emerging" && s.lifecycleStage !== "Growing",
  ).map((s) => s.skillName),
];

function SkillTree() {
  const { activeEmployee, skills, targetRole, setTargetRole, startQuestForRole } = useStore();
  const [selected, setSelected] = useState<TreeNode | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [desiredSkill, setDesiredSkill] = useState<string>("Agentic AI Frameworks");
  const [highlightRoute, setHighlightRoute] = useState(true);

  const liveNodes = useMemo(() => computeLiveTreeNodes(skills, targetRole), [skills, targetRole]);
  const byId = useMemo(() => new Map(liveNodes.map((n) => [n.id, n])), [liveNodes]);

  const activeProfile =
    ROLE_PROFILES.find((r) => r.role.toLowerCase() === targetRole.toLowerCase()) ??
    ROLE_PROFILES[0]!;

  const quickRoles = useMemo(() => {
    const preferredNames = new Set([
      ...activeEmployee.careerInterests,
      "ML / GenAI Engineer",
      "AI Solutions Architect",
      "Cloud Architect",
      "Technical Lead",
      "Cloud Security Engineer",
    ]);
    return ROLE_PROFILES.filter((r) => preferredNames.has(r.role)).slice(0, 6);
  }, [activeEmployee.careerInterests]);

  const skillRoute = useMemo(() => findSkillRoute(skills, desiredSkill), [skills, desiredSkill]);
  const routeNodeIds = useMemo(() => new Set(skillRoute.steps.map((s) => s.nodeId)), [skillRoute]);

  const focus = hover ?? selected?.id ?? null;

  const edges = useMemo(
    () =>
      liveNodes.flatMap((to) =>
        to.prereqs.flatMap((id) => {
          const from = byId.get(id);
          return from ? [{ from, to }] : [];
        }),
      ),
    [liveNodes, byId],
  );

  const launchRoleQuest = () => {
    const q = startQuestForRole(
      activeProfile.role,
      activeProfile.requiredSkills.map((r) => ({ name: r.name, target: r.target })),
    );
    toast.success(`Career Quest generated for ${q.targetRole}`);
  };

  const launchRouteQuest = () => {
    const reqs = skillRoute.steps
      .filter((s) => s.status !== "completed")
      .map((s) => ({ name: s.skillName, target: s.targetLevel }));
    const q = startQuestForRole(
      `${skillRoute.destination} Skill Route`,
      reqs.length > 0 ? reqs : [{ name: skillRoute.destination, target: 3 }],
    );
    toast.success(`Skill Route converted into Career Quest: ${q.title}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Career Skill Tree & Route Finder"
        subtitle={`Map ${activeEmployee.name}'s Skills Passport to any of Nexora's 20 roles or compute shortest transferable routes across all 45 skills.`}
      >
        <Button variant="outline" asChild>
          <Link to="/employee/marketplace">
            <Compass className="size-4" aria-hidden /> Open Marketplace
          </Link>
        </Button>
        <Button onClick={launchRoleQuest}>
          <Trophy className="size-4" aria-hidden /> Generate Quest for {activeProfile.role}
        </Button>
      </PageHeader>

      {/* Target Role Selector (All 20 Nexora Roles) */}
      <Panel className="p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="target-role-select"
                className="text-xs font-medium text-muted-foreground"
              >
                Target Role (all 20 Nexora roles):
              </label>
              <select
                id="target-role-select"
                value={activeProfile.role}
                onChange={(e) => {
                  setTargetRole(e.target.value);
                  toast(`Skill tree synced to ${e.target.value}`);
                }}
                className="h-9 rounded-lg border border-input bg-card px-3 text-sm font-medium focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                {ROLE_PROFILES.map((p) => (
                  <option key={p.roleId} value={p.role}>
                    {p.roleId} · {p.role} ({p.grade} · {p.department})
                  </option>
                ))}
              </select>
            </div>
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Quick target role selection"
            >
              {quickRoles.map((p) => (
                <button
                  key={p.roleId}
                  type="button"
                  onClick={() => {
                    setTargetRole(p.role);
                    toast(`Skill tree synced to ${p.role}`);
                  }}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap",
                    targetRole === p.role
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  {p.role} · {p.grade}
                </button>
              ))}
            </div>
          </div>
          <div className="text-xs text-muted-foreground lg:max-w-sm lg:text-right">
            <p className="font-medium text-foreground">{activeProfile.summary}</p>
            <p className="mt-1">
              {activeProfile.requiredSkills.length} mapped skills · Next moves:{" "}
              {activeProfile.nextCareerMoves.join(" / ") || "Senior track"}
            </p>
          </div>
        </div>
        <p className="mt-3 border-t pt-2.5 text-[11px] text-muted-foreground">
          Note: Skill alignment strengthens role readiness and guides development, but does not
          guarantee promotion or job selection.
        </p>
      </Panel>

      {/* Skill Route Finder powered by 35 Transferable_Skills adjacencies */}
      <Panel>
        <PanelTitle
          title="Transferable Skill Route Pathfinder"
          hint="Traverses Nexora's 35 validated skill adjacencies from your existing passport skills to any of the 45 taxonomy skills"
          action={
            <button
              type="button"
              onClick={() => setHighlightRoute((v) => !v)}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap",
                highlightRoute
                  ? "border-electric bg-electric/10 text-electric"
                  : "text-muted-foreground",
              )}
            >
              {highlightRoute ? "Route highlighted on tree" : "Highlight route on tree"}
            </button>
          }
        />

        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="route-skill" className="text-sm font-medium">
              Destination skill:
            </label>
            <select
              id="route-skill"
              value={desiredSkill}
              onChange={(e) => {
                setDesiredSkill(e.target.value);
                setHighlightRoute(true);
              }}
              className="h-9 max-w-full rounded-lg border border-input bg-card px-3 text-sm font-medium focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              {ROUTE_DESTINATIONS.map((sk) => (
                <option key={sk} value={sk}>
                  {sk}
                </option>
              ))}
            </select>
            {skillRoute.startingFeeder ? (
              <Pill tone="success">Feeder: {skillRoute.startingFeeder}</Pill>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5 text-electric" aria-hidden />
              <strong className="font-mono text-foreground tabular-nums">
                {skillRoute.totalHours} hrs
              </strong>{" "}
              (~{skillRoute.estimatedWeeks} wks)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Coins className="size-3.5 text-warning" aria-hidden />
              <strong className="font-mono text-foreground tabular-nums">
                +{skillRoute.totalTokens} SVT
              </strong>{" "}
              on verification
            </span>
            <Button size="sm" onClick={launchRouteQuest}>
              <RouteIcon className="size-3.5" aria-hidden /> Turn Route into Quest
            </Button>
          </div>
        </div>

        <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {skillRoute.steps.map((step) => (
            <li
              key={`${step.order}-${step.nodeId}`}
              className={cn(
                "rounded-xl border p-3.5 transition-colors",
                step.status === "completed"
                  ? "border-success/40 bg-success/6"
                  : step.status === "current"
                    ? "border-electric bg-accent/60"
                    : "bg-card",
              )}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono font-semibold text-muted-foreground">
                  Step {step.order}
                  {step.similarityScore ? ` · ${Math.round(step.similarityScore * 100)}% sim` : ""}
                </span>
                <Pill
                  tone={
                    step.status === "completed"
                      ? "success"
                      : step.status === "current"
                        ? "electric"
                        : "warning"
                  }
                >
                  {step.status === "completed"
                    ? "Held"
                    : step.status === "current"
                      ? "Next up"
                      : "Upcoming"}
                </Pill>
              </div>
              <p className="mt-2 font-semibold text-sm">{step.skillName}</p>
              <p className="mt-0.5 font-mono text-xs tabular-nums text-muted-foreground">
                L{step.currentLevel} → L{step.targetLevel} ·{" "}
                {step.hours > 0 ? `${step.hours}h` : "Ready"}
                {step.typicalWeeks ? ` · ~${step.typicalWeeks}w` : ""}
              </p>
              {step.rationale ? (
                <p className="mt-1.5 text-[11px] text-muted-foreground">{step.rationale}</p>
              ) : null}
              {step.courses[0] ? (
                <p className="mt-1.5 truncate text-xs text-foreground/80">
                  Course: {step.courses[0]}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      </Panel>

      {/* Interactive Visual Skill Tree */}
      <Panel className="p-0 sm:p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {(Object.keys(STATE) as NodeState[]).map((k) => (
              <span key={k} className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className={cn("size-2.5 rounded-full", STATE[k].dot)} /> {STATE[k].label}
              </span>
            ))}
          </div>
          <span className="text-xs text-muted-foreground">
            Click any node for courses, challenge & prerequisites
          </span>
        </div>
        <div className="overflow-x-auto p-4">
          <div className="relative mx-auto" style={{ width: TREE_W, height: TREE_H }}>
            <svg width={TREE_W} height={TREE_H} className="absolute inset-0" aria-hidden>
              {edges.map(({ from, to }) => {
                const x1 = from.x + NODE_W;
                const y1 = from.y + NODE_H / 2;
                const x2 = to.x;
                const y2 = to.y + NODE_H / 2;
                const mid = (x1 + x2) / 2;
                const inRoute =
                  highlightRoute && routeNodeIds.has(from.id) && routeNodeIds.has(to.id);
                const lit = focus === from.id || focus === to.id || inRoute;
                const done = from.state === "acquired" && to.state !== "locked";
                return (
                  <path
                    key={`${from.id}-${to.id}`}
                    d={`M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`}
                    fill="none"
                    strokeWidth={lit ? 2.75 : 1.5}
                    strokeDasharray={to.state === "locked" && !inRoute ? "5 5" : undefined}
                    className={cn(
                      "transition-all duration-200",
                      lit ? "stroke-electric" : done ? "stroke-success/50" : "stroke-border",
                      (focus || highlightRoute) && !lit ? "opacity-30" : "opacity-100",
                    )}
                  />
                );
              })}
            </svg>

            {STAGES.map((s) => (
              <div
                key={s.label}
                className="absolute"
                style={{ left: s.x, top: s.y, width: NODE_W }}
              >
                <p className="truncate text-sm font-semibold tracking-tight">{s.label}</p>
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  {s.sub}
                </p>
              </div>
            ))}

            {liveNodes.map((node) => {
              const st = STATE[node.state];
              const Icon = st.icon;
              const onRoute = highlightRoute && routeNodeIds.has(node.id);
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelected(node)}
                  onMouseEnter={() => setHover(node.id)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(node.id)}
                  onBlur={() => setHover(null)}
                  aria-label={`${node.name}, ${st.label}`}
                  className={cn(
                    "absolute flex items-center gap-2.5 rounded-2xl border px-3 text-left transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                    st.node,
                    selected?.id === node.id && "ring-2 ring-ring",
                    onRoute && "ring-2 ring-electric shadow-glow",
                    highlightRoute && !onRoute && !focus && "opacity-65",
                  )}
                  style={{ left: node.x, top: node.y, width: NODE_W, height: NODE_H }}
                >
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full",
                      st.dot,
                    )}
                  >
                    <Icon className="size-3.5" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-semibold leading-tight">
                      {node.name}
                    </span>
                    <span className="block font-mono text-[11px] opacity-75 tabular-nums">
                      L{node.current} → L{node.target}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </Panel>

      <Sheet open={selected !== null} onOpenChange={(o) => !o && setSelected(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          {selected ? (
            <>
              <SheetHeader>
                <div>
                  <Pill tone={STATE[selected.state].tone}>{STATE[selected.state].label}</Pill>
                </div>
                <SheetTitle className="text-2xl">{selected.name}</SheetTitle>
                <SheetDescription>{selected.description}</SheetDescription>
              </SheetHeader>
              <div className="space-y-5 px-4 pb-8">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border p-3">
                    <p className="text-xs text-muted-foreground">Current proficiency</p>
                    <p className="mt-1 font-semibold">
                      L{selected.current} · {levelName(selected.current)}
                    </p>
                    <div className="mt-2">
                      <LevelPips level={selected.current} target={selected.target} />
                    </div>
                  </div>
                  <div className="rounded-xl border p-3">
                    <p className="text-xs text-muted-foreground">Target proficiency</p>
                    <p className="mt-1 font-semibold">
                      L{selected.target} · {levelName(selected.target)}
                    </p>
                    <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="size-3" aria-hidden />
                      {selected.hours > 0 ? `About ${selected.hours} hours` : "Target reached"}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <Target className="size-4 text-electric" aria-hidden /> Why this skill matters
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">{selected.why}</p>
                </div>
                <div>
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <BookOpen className="size-4 text-electric" aria-hidden /> Recommended courses
                  </p>
                  <ul className="mt-2 space-y-2">
                    {selected.courses.map((c) => (
                      <li key={c} className="rounded-lg bg-muted/60 px-3 py-2 text-sm">
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <Wrench className="size-4 text-electric" aria-hidden /> Practical challenge
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">{selected.challenge}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold">Prerequisite skills</p>
                  {selected.prereqs.length === 0 ? (
                    <p className="mt-1 text-sm text-muted-foreground">
                      None — this is a foundation skill.
                    </p>
                  ) : (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {selected.prereqs.map((id) => {
                        const p = byId.get(id);
                        return p ? (
                          <button key={id} type="button" onClick={() => setSelected(p)}>
                            <Pill tone={STATE[p.state].tone} className="cursor-pointer">
                              {p.name}
                            </Pill>
                          </button>
                        ) : null;
                      })}
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setDesiredSkill(selected.name);
                      setHighlightRoute(true);
                      setSelected(null);
                      toast.success(`Skill Route plotted to ${selected.name}`);
                    }}
                  >
                    <RouteIcon className="size-4" aria-hidden /> Plot Skill Route to {selected.name}
                  </Button>
                  <Button asChild className="w-full">
                    <Link to="/employee/update">
                      Update or Submit Evidence <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  </Button>
                </div>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
