import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Award,
  BarChart3,
  Check,
  CheckCircle2,
  Coins,
  FileCheck2,
  Flame,
  ShieldCheck,
  Trophy,
  Upload,
  UserCheck,
  Zap,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Meter, PageHeader, Panel, PanelTitle, Pill, StatCard, type Tone } from "@/components/sv";
import { pageHead } from "@/lib/head";
import {
  BADGES,
  LEARNING,
  NEXORA_LEARNING_RECS,
  levelFor,
  type CareerQuest,
  type QuestMilestone,
} from "@/lib/skillverse-data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/employee/learning")({
  head: () =>
    pageHead(
      "Career Quests & Growth Hub",
      "Structured L&D Career Quests, Nexora Academy recommendations, assessments, XP, badges, and SkillVerse Tokens.",
    ),
  component: Learning,
});

const BADGE_ICON = {
  file: FileCheck2,
  flame: Flame,
  shield: ShieldCheck,
  chart: BarChart3,
} as const;

const LEADERS = [
  { name: "Riya Chatterjee", xp: 3260 },
  { name: "Arjun Reddy", xp: 2890 },
  { name: "Priya Nair", xp: 2640 },
  { name: "Kavya Menon", xp: 2310 },
];

const QUEST_STATUS_META: Record<CareerQuest["status"], { label: string; tone: Tone }> = {
  recommended: { label: "Recommended", tone: "electric" },
  pending_approval: { label: "Pending L&D approval", tone: "warning" },
  active: { label: "Active Quest", tone: "primary" },
  awaiting_assessment: { label: "Awaiting L&D assessment", tone: "warning" },
  completed: { label: "Assessed & Validated", tone: "success" },
};

function Learning() {
  const {
    activeEmployee,
    xp,
    tokens,
    streak,
    completed,
    complete,
    quests,
    enrolQuest,
    completeQuestMilestone,
    leaderboardOptIn,
    setLeaderboardOptIn,
  } = useStore();

  const [evidenceModal, setEvidenceModal] = useState<{
    questId: string;
    milestone: QuestMilestone;
  } | null>(null);
  const [evidenceText, setEvidenceText] = useState("");

  const recommendedActivities = useMemo(() => {
    const empRecs = NEXORA_LEARNING_RECS.filter((r) => r.employeeId === activeEmployee.id);
    if (empRecs.length === 0) return LEARNING;
    return empRecs.slice(0, 6).map((r) => ({
      id: r.recId,
      courseId: r.courseId,
      title: `${r.recommendedCourse} (${r.courseId})`,
      type: `${r.priority} · ${r.importance}`,
      skill: `${r.skillName} (L${r.currentLevel} → L${r.requiredLevel})`,
      duration: `${r.courseHours} h (~${r.estWeeksToClose} wks)`,
      xp: Math.min(240, Math.max(80, r.courseHours * 4)),
      tokens: Math.min(140, Math.max(50, r.courseHours * 2)),
    }));
  }, [activeEmployee.id]);

  const lvl = levelFor(xp);
  const board = leaderboardOptIn
    ? [
        ...LEADERS.filter((l) => l.name !== activeEmployee.name),
        { name: `${activeEmployee.name} (you)`, xp },
      ].sort((a, b) => b.xp - a.xp)
    : LEADERS;

  const submitMilestone = (questId: string, ms: QuestMilestone) => {
    if (ms.type === "Project" || ms.type === "Assessment" || ms.type === "Evidence") {
      setEvidenceModal({ questId, milestone: ms });
      setEvidenceText("");
      return;
    }
    completeQuestMilestone(questId, ms.id);
    toast.success(`Milestone complete · +${ms.xp} XP · +${ms.tokens} SVT`);
  };

  const confirmEvidence = () => {
    if (!evidenceModal) return;
    if (evidenceText.trim().length < 6) {
      toast.error("Add a short summary or link to your project deliverable");
      return;
    }
    const { questId, milestone } = evidenceModal;
    completeQuestMilestone(questId, milestone.id, evidenceText.trim());
    toast.success(`Evidence submitted · +${milestone.xp} XP · +${milestone.tokens} SVT`);
    setEvidenceModal(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI-Powered Career Quests & Growth Hub"
        subtitle="Turn skill gaps into structured L&D journeys with courses, practical projects, mentorship, and verified assessments."
      >
        <Button asChild variant="outline">
          <Link to="/employee/rewards">
            <Coins className="size-4" aria-hidden /> {tokens.toLocaleString("en-IN")} SVT Wallet
          </Link>
        </Button>
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={Zap}
          label="Total XP"
          value={xp.toLocaleString("en-IN")}
          hint={`Level ${lvl.level} · ${lvl.title}`}
          tone="primary"
        />
        <StatCard
          icon={Coins}
          label="Token Balance"
          value={`${tokens.toLocaleString("en-IN")} SVT`}
          hint="Redeem for leaves & perks"
          tone="warning"
        />
        <StatCard
          icon={Trophy}
          label="Career Quests"
          value={String(quests.length)}
          hint={`${quests.filter((q) => q.status === "completed").length} validated`}
          tone="electric"
        />
        <StatCard icon={Flame} label="Learning Streak" value={`${streak} days`} tone="success" />
      </div>

      {/* Career Quests Main Section */}
      <div className="space-y-4">
        {quests.map((quest) => {
          const doneCount = quest.milestones.filter((m) => m.completed).length;
          const pct = Math.round((doneCount / Math.max(1, quest.milestones.length)) * 100);
          const meta = QUEST_STATUS_META[quest.status];

          return (
            <Panel key={quest.id}>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold tracking-tight">{quest.title}</h2>
                    <Pill tone={meta.tone}>{meta.label}</Pill>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Target role:{" "}
                    <span className="font-medium text-foreground">{quest.targetRole}</span> ·
                    Mentor: {quest.mentor} · Est. {quest.estimatedDuration} · Completion reward: +
                    {quest.xpReward} XP & +{quest.tokenReward} SVT
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Skill gaps addressed:{" "}
                    {quest.skillGaps
                      .map((g) => `${g.skill} (L${g.current} → L${g.target})`)
                      .join(" · ")}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  {quest.status === "recommended" ? (
                    <Button
                      onClick={() => {
                        enrolQuest(quest.id);
                        toast.success(
                          `Enrolled in ${quest.title} — sent to L&D Admin for plan approval`,
                        );
                      }}
                    >
                      Enrol in Quest
                    </Button>
                  ) : quest.status === "pending_approval" ? (
                    <Button variant="outline" asChild size="sm">
                      <Link to="/ld/quests">
                        <UserCheck className="size-3.5" aria-hidden /> Approve in L&D Portal
                      </Link>
                    </Button>
                  ) : quest.status === "awaiting_assessment" ? (
                    <Button variant="outline" asChild size="sm">
                      <Link to="/ld/quests">
                        <ShieldCheck className="size-3.5" aria-hidden /> Validate Assessment in L&D
                        Portal
                      </Link>
                    </Button>
                  ) : null}
                </div>
              </div>

              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    Journey progress ({doneCount} of {quest.milestones.length} milestones)
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-foreground">
                    {pct}%
                  </span>
                </div>
                <Meter value={pct} tone={quest.status === "completed" ? "success" : "electric"} />
              </div>

              <ul className="mt-4 divide-y rounded-xl border">
                {quest.milestones.map((ms) => (
                  <li
                    key={ms.id}
                    className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium">
                        <span className="mr-2 font-mono text-xs text-muted-foreground">
                          0{ms.step}.
                        </span>
                        {ms.title}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {ms.type} · {ms.skill} · {ms.duration} · +{ms.xp} XP · +{ms.tokens} SVT
                      </p>
                      {ms.evidenceSubmitted ? (
                        <p className="mt-1 text-xs text-success">
                          Evidence submitted: {ms.evidenceSubmitted}
                        </p>
                      ) : null}
                    </div>
                    {ms.completed ? (
                      <Pill tone="success" className="self-start sm:self-auto">
                        <Check className="size-3" aria-hidden /> Done
                      </Pill>
                    ) : quest.status === "active" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => submitMilestone(quest.id, ms)}
                      >
                        {ms.type === "Project" || ms.type === "Assessment" ? (
                          <>
                            <Upload className="size-3.5" aria-hidden /> Submit evidence
                          </>
                        ) : (
                          "Complete step"
                        )}
                      </Button>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        {quest.status === "recommended"
                          ? "Enrol to start"
                          : "Awaiting plan approval"}
                      </span>
                    )}
                  </li>
                ))}
              </ul>

              <p className="mt-3 text-[11px] text-muted-foreground">
                Validation policy: Completing courses alone does not auto-upgrade verified
                proficiency. Submitting practical evidence and passing L&D/Manager assessment
                updates your Digital Skills Passport and recalculates job matches.
              </p>
            </Panel>
          );
        })}
      </div>

      {/* Weekly Quests + Badges + Opt-in Leaderboard */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <PanelTitle
            title={`Recommended Nexora Academy Courses · ${activeEmployee.first}`}
            hint="Personalised recommendations from Learning_Recommendations earning XP and SkillVerse Tokens"
          />
          <ul className="space-y-3">
            {recommendedActivities.map((l) => {
              const done = completed.includes(l.id);
              return (
                <li
                  key={l.id}
                  className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">
                      {l.type} · {l.skill} · {l.duration}
                    </p>
                    <p className="mt-0.5 font-medium">{l.title}</p>
                    <p className="mt-0.5 font-mono text-xs text-muted-foreground tabular-nums">
                      +{l.xp} XP · +{l.tokens} SVT
                    </p>
                  </div>
                  {done ? (
                    <Pill tone="success" className="self-start sm:self-auto">
                      <Check className="size-3" aria-hidden /> Completed
                    </Pill>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      className="shrink-0"
                      onClick={() => {
                        complete(l.id, l.xp, l.tokens);
                        toast.success(`Challenge complete · +${l.xp} XP · +${l.tokens} SVT`);
                      }}
                    >
                      Mark complete
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </Panel>

        <div className="space-y-6">
          <Panel>
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold tracking-tight">Peer Learning Board</h2>
                <p className="text-xs text-muted-foreground">
                  Optional participation · healthy collaboration
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="lb-opt" className="text-xs text-muted-foreground">
                  Show me
                </Label>
                <Switch
                  id="lb-opt"
                  checked={leaderboardOptIn}
                  onCheckedChange={(v) => {
                    setLeaderboardOptIn(v);
                    toast(v ? "Visible on team learning board" : "Hidden from public leaderboard");
                  }}
                />
              </div>
            </div>
            <ol className="space-y-2">
              {board.map((p, i) => (
                <li
                  key={p.name}
                  className={
                    p.name.endsWith("(you)")
                      ? "flex items-center justify-between gap-3 rounded-lg bg-accent px-3 py-2 text-sm font-medium"
                      : "flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm"
                  }
                >
                  <span className="min-w-0 truncate">
                    <span className="mr-2 font-mono text-muted-foreground tabular-nums">
                      {i + 1}
                    </span>
                    {p.name}
                  </span>
                  <span className="shrink-0 font-mono tabular-nums text-muted-foreground">
                    {p.xp.toLocaleString("en-IN")} XP
                  </span>
                </li>
              ))}
            </ol>
          </Panel>

          <Panel>
            <PanelTitle
              title="Earned Badges"
              action={<Award className="size-4 text-muted-foreground" aria-hidden />}
            />
            <ul className="grid grid-cols-2 gap-3">
              {BADGES.map((b) => {
                const Icon = BADGE_ICON[b.icon];
                return (
                  <li key={b.name} className="rounded-xl border p-3 text-center">
                    <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-success/12 text-success">
                      <Icon className="size-4.5" aria-hidden />
                    </span>
                    <p className="mt-2 text-xs font-medium">{b.name}</p>
                    <p className="text-[11px] text-muted-foreground">{b.date}</p>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>
      </div>

      {/* Evidence Submission Modal */}
      <Dialog open={evidenceModal !== null} onOpenChange={(o) => !o && setEvidenceModal(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit Practical Evidence</DialogTitle>
            <DialogDescription>
              {evidenceModal?.milestone.title} ({evidenceModal?.milestone.skill})
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="ev-text">Deliverable summary, project outcome, or portfolio link</Label>
            <Textarea
              id="ev-text"
              value={evidenceText}
              onChange={(e) => setEvidenceText(e.target.value)}
              placeholder="e.g. Built Q1 attrition cohort query in SQL and presented 3 retention actions to HRBP..."
              className="min-h-28"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEvidenceModal(null)}>
              Cancel
            </Button>
            <Button onClick={confirmEvidence}>
              <CheckCircle2 className="size-4" aria-hidden /> Submit for Assessment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
