import { createFileRoute } from "@tanstack/react-router";
import {
  BadgeCheck,
  BellRing,
  Check,
  FileText,
  Palmtree,
  Send,
  Trophy,
  Undo2,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Meter, PageHeader, Panel, PanelTitle, Pill, StatCard } from "@/components/sv";
import { pageHead } from "@/lib/head";
import { computeJobMatch, toMinimalSkills } from "@/lib/matching";
import { NEXORA_MANAGERS, TAXONOMY, TEAM_COHORT, levelName } from "@/lib/skillverse-data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/manager/")({
  head: () =>
    pageHead(
      "Manager Team Intelligence",
      "Switch across Nexora's 5 people managers to validate skills, inspect direct report readiness, approve Career Quests, and nudge reports onto Skill Routes.",
    ),
  component: ManagerDashboard,
});

function ManagerDashboard() {
  const {
    activeEmployee,
    skillsByEmployee,
    submissions,
    decide,
    quests,
    approveQuestPlan,
    vacancies,
    sendNudge,
    tokenLedger,
  } = useStore();

  const [selectedManagerId, setSelectedManagerId] = useState(NEXORA_MANAGERS[0]!.id);
  const [showAllValidations, setShowAllValidations] = useState(false);

  const activeManager =
    NEXORA_MANAGERS.find((m) => m.id === selectedManagerId) ?? NEXORA_MANAGERS[0]!;

  const directReports = useMemo(
    () => TEAM_COHORT.filter((m) => m.managerId === activeManager.id),
    [activeManager.id],
  );

  const [nudgeRecipient, setNudgeRecipient] = useState(
    directReports[0]?.name ?? activeEmployee.name,
  );
  const [nudgeSkill, setNudgeSkill] = useState("Retrieval-Augmented Generation (RAG)");
  const [nudgeNote, setNudgeNote] = useState(
    "Great delivery momentum — building RAG & LLM skills next will unlock ML / GenAI Engineer and AI Solutions Architect openings.",
  );

  const reportNameSet = useMemo(() => new Set(directReports.map((r) => r.name)), [directReports]);

  const allPendingSubs = submissions.filter((s) => s.status === "pending");
  const pendingSubs = showAllValidations
    ? allPendingSubs
    : allPendingSubs.filter((s) => reportNameSet.has(s.employee));

  const pendingQuests = quests.filter((q) => q.status === "pending_approval");
  const redeemedLeaves = tokenLedger.filter((t) => t.category === "Leave Redeemed");

  const teamMembers = useMemo(() => {
    return directReports.map((m) => {
      const liveEmpSkills = skillsByEmployee[m.id];
      const memberSkills = liveEmpSkills ? toMinimalSkills(liveEmpSkills) : m.skills;
      const verifiedCount = memberSkills.filter((s) => s.verified).length;
      const targetVac =
        vacancies.find((v) => v.title.toLowerCase() === m.targetRole.toLowerCase()) ?? vacancies[0];
      const topMatch = targetVac ? computeJobMatch(memberSkills, targetVac, m.competencies) : null;
      return {
        ...m,
        skillCount: memberSkills.length,
        verifiedCount,
        readiness: topMatch?.score ?? 70,
        readinessLabel: topMatch?.category ?? "Near Ready",
        benchmarkRole: targetVac?.title ?? m.targetRole,
      };
    });
  }, [directReports, skillsByEmployee, vacancies]);

  const effectiveRecipient = directReports.some((r) => r.name === nudgeRecipient)
    ? nudgeRecipient
    : (directReports[0]?.name ?? activeEmployee.name);

  const handleNudge = () => {
    sendNudge({
      recipientName: effectiveRecipient,
      fromRole: "Manager",
      skillName: nudgeSkill,
      message: nudgeNote.trim() || `Recommended next skill to strengthen your path.`,
      tokenBonus: 75,
    });
    toast.success(`Upskilling nudge sent to ${effectiveRecipient} for ${nudgeSkill}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manager Team Skills & Validation Hub"
        subtitle={`Viewing as ${activeManager.name} (${activeManager.role}) · ${directReports.length} direct reports in Nexora sample.`}
      >
        <div className="flex items-center gap-2">
          <label htmlFor="mgr-switcher" className="text-xs font-medium text-muted-foreground">
            Switch manager:
          </label>
          <select
            id="mgr-switcher"
            value={selectedManagerId}
            onChange={(e) => {
              setSelectedManagerId(e.target.value);
              const nextMgr = NEXORA_MANAGERS.find((m) => m.id === e.target.value);
              const firstRep = TEAM_COHORT.find((r) => r.managerId === nextMgr?.id);
              if (firstRep) setNudgeRecipient(firstRep.name);
            }}
            className="h-9 rounded-lg border border-input bg-card px-3 text-sm font-medium"
          >
            {NEXORA_MANAGERS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} · {m.department} ({m.reportIds.length})
              </option>
            ))}
          </select>
        </div>
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={Users}
          label="Direct Reports"
          value={String(teamMembers.length)}
          hint={activeManager.department}
          tone="primary"
        />
        <StatCard
          icon={BadgeCheck}
          label="Pending Validations"
          value={String(allPendingSubs.filter((s) => reportNameSet.has(s.employee)).length)}
          hint={`${allPendingSubs.length} across Nexora · +120 SVT`}
          tone="warning"
        />
        <StatCard
          icon={Trophy}
          label="Active Career Quests"
          value={String(quests.filter((q) => q.status === "active").length)}
          hint={`${pendingQuests.length} awaiting approval`}
          tone="electric"
        />
        <StatCard
          icon={Palmtree}
          label="Token Leaves Booked"
          value={String(redeemedLeaves.length)}
          hint="Redeemed via SVT wallet"
          tone="success"
        />
      </div>

      {/* Pending Skill Validations */}
      <Panel>
        <PanelTitle
          title="Employee Skill Validation Requests"
          hint="Approving verifies the skill on the employee's Passport, awards +120 SVT tokens, and recalculates internal job matches"
          action={
            <Button size="sm" variant="outline" onClick={() => setShowAllValidations((v) => !v)}>
              {showAllValidations
                ? `Show My Reports (${allPendingSubs.filter((s) => reportNameSet.has(s.employee)).length})`
                : `Show All Nexora (${allPendingSubs.length})`}
            </Button>
          }
        />
        {pendingSubs.length === 0 ? (
          <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
            All skill evidence submissions for {activeManager.name}&apos;s team have been reviewed.
          </p>
        ) : (
          <ul className="space-y-3">
            {pendingSubs.map((x) => (
              <li
                key={x.id}
                className="flex flex-col gap-4 rounded-xl border p-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{x.skill}</p>
                    <Pill tone="electric">
                      L{x.level} · {levelName(x.level)}
                    </Pill>
                    <span className="text-xs text-muted-foreground">{x.category}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {x.employee} · {x.role} · submitted {x.submitted}
                  </p>
                  <p className="mt-1.5 flex items-center gap-1.5 text-sm">
                    <FileText className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                    <span className="truncate">{x.evidence}</span>
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      decide(x.id, "returned", "Please include project metric outcome.");
                      toast("Returned to employee for additional evidence");
                    }}
                  >
                    <Undo2 className="size-3.5" aria-hidden /> Return
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      decide(x.id, "approved");
                      toast.success(`${x.skill} verified for ${x.employee} (+120 SVT awarded)`);
                    }}
                  >
                    <Check className="size-3.5" aria-hidden /> Verify Skill
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {/* Team Skills Overview + Nudge Tool */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <PanelTitle
            title={`Direct Reports · ${activeManager.name}`}
            hint="Live Nexora Role Fit against each employee's primary Career Interest target role"
          />
          <ul className="divide-y">
            {teamMembers.map((m) => (
              <li
                key={m.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent font-semibold text-xs text-accent-foreground">
                    {m.initials}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium truncate">{m.name}</p>
                      <span className="font-mono text-[11px] text-muted-foreground">{m.id}</span>
                      {m.attritionRisk === "High" ? (
                        <Pill tone="danger">High Attrition Risk</Pill>
                      ) : null}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {m.role} ({m.grade}) · {m.skillCount} skills ({m.verifiedCount} verified) ·
                      Perf {m.perfRating}/5
                    </p>
                    <p className="mt-0.5 text-xs text-electric">Target role: {m.benchmarkRole}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <div className="w-28">
                    <div className="mb-1 flex justify-between text-[11px] text-muted-foreground">
                      <span>Role fit</span>
                      <span className="font-mono font-semibold tabular-nums text-foreground">
                        {m.readiness}%
                      </span>
                    </div>
                    <Meter
                      value={m.readiness}
                      tone={
                        m.readiness >= 80 ? "success" : m.readiness >= 60 ? "electric" : "warning"
                      }
                    />
                  </div>
                  <Pill
                    tone={
                      m.readiness >= 80 ? "success" : m.readiness >= 60 ? "electric" : "warning"
                    }
                  >
                    {m.readinessLabel}
                  </Pill>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel>
          <PanelTitle
            title="Nudge Direct Report"
            hint="Prompt a team member onto a specific Transferable Skill Route"
          />
          <div className="space-y-3.5">
            <div>
              <Label htmlFor="mgr-emp">Team member</Label>
              <select
                id="mgr-emp"
                value={effectiveRecipient}
                onChange={(e) => setNudgeRecipient(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
              >
                {directReports.map((r) => (
                  <option key={r.id} value={r.name}>
                    {r.name} ({r.role})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="mgr-skill">Recommended skill</Label>
              <select
                id="mgr-skill"
                value={nudgeSkill}
                onChange={(e) => setNudgeSkill(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
              >
                {TAXONOMY.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="mgr-note">Coaching note</Label>
              <Input
                id="mgr-note"
                value={nudgeNote}
                onChange={(e) => setNudgeNote(e.target.value)}
                className="mt-1.5 bg-card"
              />
            </div>
            <Button className="w-full" onClick={handleNudge}>
              <BellRing className="size-4" aria-hidden /> Send Coaching Nudge (+75 SVT bonus)
            </Button>
          </div>

          {pendingQuests.length > 0 && (
            <div className="mt-6 border-t pt-4">
              <p className="text-sm font-semibold">Development Plans Awaiting Sign-off</p>
              <ul className="mt-2.5 space-y-2">
                {pendingQuests.map((q) => (
                  <li key={q.id} className="rounded-xl border p-3 text-xs">
                    <p className="font-medium">{q.title}</p>
                    <p className="text-muted-foreground">{q.employeeName}</p>
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-2 w-full"
                      onClick={() => {
                        approveQuestPlan(q.id, activeManager.name);
                        toast.success(`Approved ${q.title}`);
                      }}
                    >
                      <Send className="size-3" aria-hidden /> Approve Development Plan
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {redeemedLeaves.length > 0 && (
            <div className="mt-6 border-t pt-4">
              <p className="text-sm font-semibold">Redeemed SVT Token Leaves</p>
              <ul className="mt-2 space-y-2 text-xs">
                {redeemedLeaves.map((tx) => (
                  <li key={tx.id} className="rounded-lg bg-accent/50 p-2.5">
                    <p className="font-medium">
                      {activeEmployee.name} · {tx.title}
                    </p>
                    <p className="text-muted-foreground">{tx.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
