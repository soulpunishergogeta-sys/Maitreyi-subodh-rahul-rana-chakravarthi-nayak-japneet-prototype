import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  Mail,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trophy,
} from "lucide-react";
import { Meter, PageHeader, Panel, PanelTitle, Pill, StatCard, type Tone } from "@/components/sv";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import {
  computeAllWorkforceTransitions,
  computeEmployeeLearningReadiness,
  type FeasibilityTier,
  type TransitionFeasibilityAssessment,
} from "@/lib/transition-intelligence";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/employee/transitions")({
  component: EmployeeTransitionsPage,
});

function tierTone(tier: FeasibilityTier): Tone {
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

function EmployeeTransitionsPage() {
  const {
    activeEmployee,
    skills,
    skillsByEmployee,
    adjacencyList,
    transitionInvitations,
    employeeInterests,
    respondToTransition,
    quests,
    transitionOutcomes,
    startTransitionQuest,
  } = useStore();

  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const readiness = useMemo(
    () => computeEmployeeLearningReadiness(activeEmployee.id, skills, transitionOutcomes),
    [activeEmployee.id, skills, transitionOutcomes],
  );

  const myTransitions = useMemo(() => {
    const all = computeAllWorkforceTransitions({
      skillsByEmployee,
      adjacencyList,
      employeeInterests,
      invitations: transitionInvitations,
      quests,
      outcomes: transitionOutcomes,
    });
    return all
      .filter((a) => a.employeeId === activeEmployee.id)
      .sort((a, b) => b.feasibilityScore - a.feasibilityScore);
  }, [
    skillsByEmployee,
    adjacencyList,
    employeeInterests,
    transitionInvitations,
    quests,
    transitionOutcomes,
    activeEmployee.id,
  ]);

  const myInvitations = useMemo(
    () => transitionInvitations.filter((inv) => inv.employeeId === activeEmployee.id),
    [transitionInvitations, activeEmployee.id],
  );

  const myTransitionQuests = useMemo(
    () =>
      quests.filter(
        (q) =>
          (q.employeeId === activeEmployee.id || q.employeeName === activeEmployee.name) &&
          q.title.toLowerCase().includes("transition"),
      ),
    [quests, activeEmployee.id, activeEmployee.name],
  );

  const activeAssessment = useMemo<TransitionFeasibilityAssessment | null>(() => {
    if (selectedTarget) {
      const hit = myTransitions.find(
        (t) => t.targetSkill.toLowerCase() === selectedTarget.toLowerCase(),
      );
      if (hit) return hit;
    }
    return myTransitions[0] ?? null;
  }, [selectedTarget, myTransitions]);

  const activeRelation = useMemo(() => {
    if (!activeAssessment) return null;
    return adjacencyList.find((r) => r.id === activeAssessment.relationId) ?? null;
  }, [activeAssessment, adjacencyList]);

  const handleInterest = (targetSkill: string, response: "interested" | "declined") => {
    respondToTransition(activeEmployee.id, targetSkill, response);
    setBanner(
      response === "interested"
        ? `Interest recorded for ${targetSkill}. You can now request a customised Transition Career Quest whenever you are ready.`
        : `Preference saved — you declined ${targetSkill}. HR will not send further nudges for this pathway.`,
    );
  };

  const handleRequestQuest = (assessment: TransitionFeasibilityAssessment) => {
    const rel = adjacencyList.find((r) => r.id === assessment.relationId);
    if (!rel) return;
    const created = startTransitionQuest(assessment, rel);
    setBanner(
      `Requested "${created.title}" (${created.milestones.length} tailored stages · -${assessment.effortReductionPct}% effort saved). Queued for L&D approval — track it in Career Quests.`,
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Skill Transitions & Growth Pathways"
        subtitle="Explore adjacent skills tailored to your verified Skills Passport, respond to voluntary HR invitations, and start accelerated Transition Career Quests."
      >
        <Button variant="outline" size="sm" asChild className="whitespace-nowrap">
          <Link to="/employee/learning">
            <Trophy className="mr-1.5 size-4" />
            My Career Quests
          </Link>
        </Button>
      </PageHeader>

      {banner ? (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 text-sm">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
            <p>{banner}</p>
          </div>
          <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setBanner(null)}>
            Dismiss
          </Button>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Mail}
          label="Voluntary HR Invitations"
          value={`${myInvitations.filter((i) => i.status === "sent").length}`}
          hint={`${myInvitations.length} total invitations on file`}
          tone="warning"
        />
        <StatCard
          icon={Compass}
          label="Adjacent Pathways Found"
          value={`${myTransitions.length}`}
          hint={`${myTransitions.filter((t) => t.feasibilityCategory === "Very High Feasibility" || t.feasibilityCategory === "High Feasibility").length} high-feasibility paths`}
          tone="electric"
        />
        <StatCard
          icon={ShieldCheck}
          label="Learning Readiness"
          value={`${readiness.readinessScore}/100`}
          hint={`${readiness.readinessBand} · Verified activity only`}
          tone="success"
        />
        <StatCard
          icon={Trophy}
          label="Transition Quests"
          value={`${myTransitionQuests.length}`}
          hint="Customised to skip covered basics"
          tone="primary"
        />
      </div>

      {/* Voluntary HR Learning Invitations (Consent-First) */}
      <Panel>
        <PanelTitle
          title="Voluntary Skill Transition Invitations"
          hint="All recommendations are 100% optional. Express interest, request a tailored Transition Quest, or decline anytime."
          action={
            <Pill tone="success">
              <ShieldCheck className="size-3" />
              Consent-First · Never Auto-Enrolled
            </Pill>
          }
        />

        {myInvitations.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-muted/20 p-5 text-sm text-muted-foreground">
            You have no pending HR invitations right now. Explore your personalised adjacent skill
            pathways below to express voluntary interest or start a Transition Career Quest
            yourself.
          </div>
        ) : (
          <div className="space-y-3">
            {myInvitations.map((inv) => {
              const matchingAssessment = myTransitions.find(
                (t) => t.targetSkill.toLowerCase() === inv.targetSkill.toLowerCase(),
              );
              return (
                <div
                  key={inv.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border bg-background p-4 md:flex-row md:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold">{inv.sourceSkill}</span>
                      <ArrowRight className="size-3.5 text-primary" />
                      <span className="text-sm font-semibold text-primary">{inv.targetSkill}</span>
                      {matchingAssessment ? (
                        <Pill tone={tierTone(matchingAssessment.feasibilityCategory)}>
                          {shortTier(matchingAssessment.feasibilityCategory)}
                        </Pill>
                      ) : null}
                      <Pill
                        tone={
                          inv.status === "completed"
                            ? "success"
                            : inv.status === "quest_started" || inv.status === "interested"
                              ? "electric"
                              : inv.status === "declined"
                                ? "muted"
                                : "warning"
                        }
                      >
                        {inv.status.replace("_", " ")}
                      </Pill>
                    </div>
                    <p className="text-xs text-muted-foreground">{inv.message}</p>
                    <p className="text-[11px] text-muted-foreground">
                      Sent by {inv.sentBy} on {inv.sentDate}
                      {matchingAssessment
                        ? ` · Est. ${matchingAssessment.estimatedHours} hrs (~${matchingAssessment.estimatedWeeks} wks)`
                        : ""}
                      {inv.suggestedCertification ? ` · Cert: ${inv.suggestedCertification}` : ""}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    {inv.status === "sent" ? (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleInterest(inv.targetSkill, "interested")}
                          className="h-8 text-xs"
                        >
                          <ThumbsUp className="mr-1.5 size-3.5" />
                          Express Interest
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleInterest(inv.targetSkill, "declined")}
                          className="h-8 text-xs text-muted-foreground"
                        >
                          <ThumbsDown className="mr-1.5 size-3.5" />
                          Decline
                        </Button>
                      </>
                    ) : null}

                    {matchingAssessment &&
                    inv.status !== "quest_started" &&
                    inv.status !== "completed" &&
                    inv.status !== "declined" ? (
                      <Button
                        size="sm"
                        onClick={() => handleRequestQuest(matchingAssessment)}
                        className="h-8 text-xs"
                      >
                        <Sparkles className="mr-1.5 size-3.5" />
                        Request Transition Quest
                      </Button>
                    ) : null}

                    {inv.status === "quest_started" ? (
                      <Button size="sm" variant="outline" asChild className="h-8 text-xs">
                        <Link to="/employee/learning">Open Active Quest</Link>
                      </Button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Panel>

      {/* Personal Adjacent Skill Transition Explorer */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Panel className="lg:col-span-5">
          <PanelTitle
            title="Your Recommended Adjacent Skills"
            hint={`Based on ${activeEmployee.name}'s ${skills.length} live Skills Passport entries.`}
          />
          <div className="space-y-2.5">
            {myTransitions.map((t) => {
              const isSelected = activeAssessment?.targetSkill === t.targetSkill;
              return (
                <button
                  key={t.targetSkill}
                  type="button"
                  onClick={() => setSelectedTarget(t.targetSkill)}
                  className={cn(
                    "w-full rounded-xl border p-3.5 text-left transition-all",
                    isSelected
                      ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                      : "border-border bg-background hover:border-primary/40",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{t.targetSkill}</p>
                      <p className="text-xs text-muted-foreground">
                        From {t.sourceSkill} (L{t.sourceLevel})
                      </p>
                    </div>
                    <Pill tone={tierTone(t.feasibilityCategory)}>
                      {shortTier(t.feasibilityCategory)}
                    </Pill>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-3" />
                      {t.estimatedHours} hrs (~{t.estimatedWeeks} wks)
                    </span>
                    <span className="font-medium text-emerald-600 dark:text-emerald-400">
                      -{t.effortReductionPct}% effort saved
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </Panel>

        <Panel className="lg:col-span-7">
          {activeAssessment && activeRelation ? (
            <div className="space-y-5">
              <PanelTitle
                title={`${activeAssessment.sourceSkill} (L${activeAssessment.sourceLevel}) → ${activeAssessment.targetSkill}`}
                hint={`Customised transition pathway · Model-estimated feasibility ${activeAssessment.feasibilityScore}/100 (${activeAssessment.feasibilityCategory})`}
              />

              <div className="grid grid-cols-3 gap-3 text-center tabular-nums">
                <div className="rounded-xl border bg-muted/20 p-3">
                  <p className="text-xl font-semibold">
                    {activeAssessment.transferableKnowledgeScore}%
                  </p>
                  <p className="text-[11px] text-muted-foreground">Knowledge Reused</p>
                </div>
                <div className="rounded-xl border bg-muted/20 p-3">
                  <p className="text-xl font-semibold">{activeAssessment.estimatedHours} hrs</p>
                  <p className="text-[11px] text-muted-foreground">
                    ~{activeAssessment.estimatedWeeks} weeks
                  </p>
                </div>
                <div className="rounded-xl border bg-muted/20 p-3">
                  <p className="text-xl font-semibold text-emerald-600 dark:text-emerald-400">
                    -{activeAssessment.effortReductionPct}%
                  </p>
                  <p className="text-[11px] text-muted-foreground">Basics Skipped</p>
                </div>
              </div>

              <div className="rounded-xl border bg-muted/15 p-4 text-xs">
                <p className="font-semibold text-foreground">
                  Why this pathway fits your background
                </p>
                <p className="mt-1 text-muted-foreground">
                  Your verified {activeAssessment.sourceSkill} (L{activeAssessment.sourceLevel})
                  foundation skips introductory fundamentals and cuts ~
                  {activeAssessment.effortReductionPct}% of baseline training time.{" "}
                  {activeRelation.rationale}
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="font-medium text-emerald-700 dark:text-emerald-400">
                      Concepts You Already Know:
                    </p>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-muted-foreground">
                      {activeRelation.transferableConcepts.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-medium text-primary">Focused New Topics to Master:</p>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-muted-foreground">
                      {activeRelation.newConceptsToLearn.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="space-y-2 rounded-xl border bg-background p-4 text-xs">
                <p className="font-semibold text-foreground">
                  Your 3-Stage Transition Outlook (Distinct Estimates)
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <p className="text-muted-foreground">1. Begin Journey</p>
                    <p className="mt-0.5 font-mono font-semibold">
                      {activeAssessment.likelihoodToBegin.label === "Unknown (Consent Needed)"
                        ? "Your choice"
                        : `${activeAssessment.likelihoodToBegin.score}%`}
                    </p>
                    <Meter value={activeAssessment.likelihoodToBegin.score} className="mt-1.5" />
                  </div>
                  <div>
                    <p className="text-muted-foreground">2. Complete Pathway</p>
                    <p className="mt-0.5 font-mono font-semibold">
                      {activeAssessment.likelihoodToComplete.score}%
                    </p>
                    <Meter
                      value={activeAssessment.likelihoodToComplete.score}
                      tone="primary"
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <p className="text-muted-foreground">
                      3. Achieve L{activeAssessment.targetLevel}
                    </p>
                    <p className="mt-0.5 font-mono font-semibold">
                      {activeAssessment.likelihoodToAchieveProficiency.score}%
                    </p>
                    <Meter
                      value={activeAssessment.likelihoodToAchieveProficiency.score}
                      tone="success"
                      className="mt-1.5"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => handleRequestQuest(activeAssessment)}>
                  <Sparkles className="mr-1.5 size-4" />
                  Request Customised Transition Quest
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleInterest(activeAssessment.targetSkill, "interested")}
                >
                  <ThumbsUp className="mr-1.5 size-3.5" />
                  Express Interest
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleInterest(activeAssessment.targetSkill, "declined")}
                  className="text-muted-foreground"
                >
                  <ThumbsDown className="mr-1.5 size-3.5" />
                  Not Interested
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Select an adjacent skill on the left to view your tailored transition pathway.
            </p>
          )}
        </Panel>
      </div>

      {/* Active Transition Career Quests */}
      {myTransitionQuests.length > 0 ? (
        <Panel>
          <PanelTitle
            title="My Active & Completed Transition Quests"
            hint="Complete practical milestones in Career Quests and get validated by L&D to upgrade your Digital Skills Passport."
          />
          <div className="grid gap-3 md:grid-cols-2">
            {myTransitionQuests.map((q) => {
              const done = q.milestones.filter((m) => m.completed).length;
              const pct = Math.round((done / Math.max(1, q.milestones.length)) * 100);
              return (
                <div key={q.id} className="rounded-xl border bg-background p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{q.title}</p>
                      <p className="text-xs text-muted-foreground">
                        Mentor: {q.mentor} · {q.estimatedDuration}
                      </p>
                    </div>
                    <Pill tone={q.status === "completed" ? "success" : "electric"}>
                      {q.status.replace("_", " ")}
                    </Pill>
                  </div>
                  <div className="mt-3">
                    <div className="mb-1 flex justify-between text-xs text-muted-foreground tabular-nums">
                      <span>
                        {done}/{q.milestones.length} stages complete
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <Meter value={pct} tone={q.status === "completed" ? "success" : "electric"} />
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="outline" asChild className="h-7 text-xs">
                      <Link to="/employee/learning">Continue Quest</Link>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
      ) : null}
    </div>
  );
}
