import { createFileRoute } from "@tanstack/react-router";
import { BellRing, BriefcaseBusiness, CheckCircle2, Plus, Sparkles, Users } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Meter, PageHeader, Panel, PanelTitle, Pill, StatCard, type Tone } from "@/components/sv";
import { pageHead } from "@/lib/head";
import { computeJobMatch, toMinimalSkills, type MatchCategory } from "@/lib/matching";
import { COMPETENCY_INVENTORY, TAXONOMY, TEAM_COHORT } from "@/lib/skillverse-data";
import { useStore, type InternalApplication } from "@/lib/store";

export const Route = createFileRoute("/recruiter/")({
  head: () =>
    pageHead(
      "Internal Recruiter Hub",
      "Match all 20 profiled Nexora employees against 17 open roles (335 requisitions) with Labor Market Build-vs-Buy signals.",
    ),
  component: RecruiterHub,
});

const MATCH_TONE: Record<MatchCategory, Tone> = {
  "Ready Now": "success",
  "Near Ready": "electric",
  "Development Opportunity": "warning",
};

const STATUS_OPTIONS: InternalApplication["status"][] = [
  "Applied",
  "Under Review",
  "Interview",
  "Offer",
];

function RecruiterHub() {
  const {
    skillsByEmployee,
    vacancies,
    applications,
    publishVacancy,
    updateApplicationStatus,
    sendNudge,
  } = useStore();

  const [selectedVacId, setSelectedVacId] = useState(vacancies[0]?.id ?? "vac-r10");
  const [createOpen, setCreateOpen] = useState(false);

  // New Vacancy Form State (Nexora defaults)
  const [title, setTitle] = useState("GenAI Platform Engineer");
  const [department, setDepartment] = useState("Data & AI");
  const [location, setLocation] = useState("Bengaluru / Hyderabad · Hybrid");
  const [manager, setManager] = useState("Karan Malhotra");
  const [employmentType, setEmploymentType] = useState<
    "Full-time" | "Internal Secondment" | "Project Rotation"
  >("Full-time");
  const [openings, setOpenings] = useState(4);
  const [deadline, setDeadline] = useState("28 Feb 2027");
  const [experienceReq, setExperienceReq] = useState(
    "4+ years in Python, LLMs, and cloud-native microservices",
  );
  const [description, setDescription] = useState(
    "Build production RAG pipelines, tool-using agents, and evaluation harnesses for Nexora BFSI and Healthcare accounts.",
  );
  const [reqSkill1, setReqSkill1] = useState("Python");
  const [reqSkill2, setReqSkill2] = useState("Generative AI & LLMs");
  const [reqSkill3, setReqSkill3] = useState("Retrieval-Augmented Generation (RAG)");
  const [reqSkill4, setReqSkill4] = useState("AWS");

  const activeVacancy = vacancies.find((v) => v.id === selectedVacId) ?? vacancies[0];
  const totalOpenReqs = vacancies.reduce((s, v) => s + v.openings, 0);

  const matchedCohort = useMemo(() => {
    if (!activeVacancy) return [];
    return TEAM_COHORT.map((member) => {
      const liveSkills = skillsByEmployee[member.id];
      const mSkills = liveSkills ? toMinimalSkills(liveSkills) : member.skills;
      const match = computeJobMatch(mSkills, activeVacancy, member.competencies);
      return { member, match };
    }).sort((a, b) => b.match.score - a.match.score);
  }, [activeVacancy, skillsByEmployee]);

  const readyNowTotal = matchedCohort.filter((c) => c.match.category === "Ready Now").length;
  const nearReadyTotal = matchedCohort.filter((c) => c.match.category === "Near Ready").length;

  const handlePublish = () => {
    if (!title.trim() || !description.trim()) {
      toast.error("Please enter a job title and description");
      return;
    }
    const chosenSkills = Array.from(
      new Set([reqSkill1, reqSkill2, reqSkill3, reqSkill4].filter(Boolean)),
    ).map((name, idx) => ({ name, target: 3, required: idx < 3, weight: idx < 3 ? 2 : 1 }));
    const { vacancy, notifiedCount } = publishVacancy({
      title: title.trim(),
      department: department.trim() || "Data & AI",
      location: location.trim() || "Bengaluru · Hybrid",
      manager: manager.trim() || "Karan Malhotra",
      employmentType,
      openings: Math.max(1, openings),
      deadline: deadline.trim() || "28 Feb 2027",
      experienceReq: experienceReq.trim() || "3+ years relevant experience",
      description: description.trim(),
      requiredCompetencies: [
        COMPETENCY_INVENTORY[0]?.strategicGoal ?? "AI & GenAI Revenue",
        "Cloud & Data",
      ],
      skills: chosenSkills,
    });
    setSelectedVacId(vacancy.id);
    setCreateOpen(false);
    toast.success(
      `Vacancy "${vacancy.title}" published! ${notifiedCount} matching internal employee${notifiedCount === 1 ? "" : "s"} automatically alerted.`,
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Internal Recruiter Hub · Nexora Talent Mobility"
        subtitle={`${totalOpenReqs} open requisitions across ${vacancies.length} roles · Live weighted Role Fit scoring across all ${TEAM_COHORT.length} profiled employees.`}
      >
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="size-4" aria-hidden /> Publish Internal Vacancy
        </Button>
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={BriefcaseBusiness}
          label="Open Requisitions"
          value={String(totalOpenReqs)}
          hint={`Across ${vacancies.length} open roles`}
          tone="primary"
        />
        <StatCard
          icon={CheckCircle2}
          label="Ready Now (≥80% fit)"
          value={String(readyNowTotal)}
          hint={activeVacancy?.title ?? ""}
          tone="success"
        />
        <StatCard
          icon={Sparkles}
          label="Near Ready (60–79%)"
          value={String(nearReadyTotal)}
          hint="Prime reskill candidates"
          tone="electric"
        />
        <StatCard
          icon={Users}
          label="Internal Applications"
          value={String(applications.length)}
          tone="warning"
        />
      </div>

      <Tabs defaultValue="matching">
        <TabsList>
          <TabsTrigger value="matching">
            Candidate Skill Matching ({TEAM_COHORT.length} Employees)
          </TabsTrigger>
          <TabsTrigger value="applications">
            Internal Applications ({applications.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="matching" className="mt-4 space-y-5">
          <Panel>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold">Select Open Nexora Role</h2>
                <p className="text-xs text-muted-foreground">
                  Weighted Role Fit (Core = 2x, Preferred = 1x) ranks internal talent transparently
                  — human recruiters always make final decisions.
                </p>
              </div>
              <select
                aria-label="Select internal vacancy"
                value={activeVacancy?.id ?? ""}
                onChange={(e) => setSelectedVacId(e.target.value)}
                className="h-9 rounded-lg border border-input bg-card px-3 text-sm font-medium sm:w-96"
              >
                {vacancies.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.title} · {v.openings} reqs ({v.department})
                  </option>
                ))}
              </select>
            </div>

            {activeVacancy ? (
              <div className="mt-4 rounded-xl bg-muted/40 p-4 text-xs text-muted-foreground">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium text-foreground">
                    {activeVacancy.roleId ? `${activeVacancy.roleId} · ` : ""}
                    {activeVacancy.title} ({activeVacancy.openings} open reqs)
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {activeVacancy.buildVsBuySignal ? (
                      <Pill tone="electric">{activeVacancy.buildVsBuySignal}</Pill>
                    ) : null}
                    {activeVacancy.scarcityIndex ? (
                      <Pill tone={activeVacancy.scarcityIndex >= 8 ? "danger" : "warning"}>
                        Scarcity {activeVacancy.scarcityIndex}/10
                      </Pill>
                    ) : null}
                    {activeVacancy.avgTimeToHireDays ? (
                      <Pill tone="muted">Ext. hire ~{activeVacancy.avgTimeToHireDays}d</Pill>
                    ) : null}
                  </div>
                </div>
                <p className="mt-1">
                  {activeVacancy.department} · {activeVacancy.location} · Hiring Manager:{" "}
                  {activeVacancy.manager} · Deadline: {activeVacancy.deadline}
                </p>
                <p className="mt-2">
                  Required skills:{" "}
                  {activeVacancy.skills
                    .map((s) => `${s.name} (L${s.target}${s.required ? " Core" : " Pref"})`)
                    .join(" · ")}
                </p>
              </div>
            ) : null}
          </Panel>

          <Panel>
            <PanelTitle
              title={`Matched Internal Talent Pool (${matchedCohort.length} Nexora Employees)`}
              hint="Automatically recalculated whenever an employee's Digital Skills Passport is verified"
            />
            <ul className="divide-y">
              {matchedCohort.map(({ member, match }) => (
                <li
                  key={member.id}
                  className="flex flex-col gap-4 py-4 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{member.name}</p>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {member.id}
                      </span>
                      <Pill tone={MATCH_TONE[match.category]}>{match.category}</Pill>
                      <span className="font-mono text-sm font-semibold tabular-nums">
                        {match.score}% fit
                      </span>
                      {member.billableStatus === "Bench" ? (
                        <Pill tone="success">Available (Bench)</Pill>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {member.role} ({member.grade}) · {member.dept} · {member.location} ·{" "}
                      {member.experienceYears} yrs exp · Perf {member.perfRating}/5
                    </p>
                    <p className="mt-1.5 text-xs text-foreground">{match.explanation}</p>
                    <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span>
                        <strong className="text-foreground">Matched:</strong>{" "}
                        {match.matchingSkills.map((s) => s.name).join(", ") || "None"}
                      </span>
                      {(match.proficiencyGaps.length > 0 || match.missingSkills.length > 0) && (
                        <span>
                          <strong className="text-warning-foreground">Gaps:</strong>{" "}
                          {[...match.proficiencyGaps, ...match.missingSkills]
                            .slice(0, 4)
                            .map((g) => `${g.name} (L${g.current}→L${g.target})`)
                            .join(", ")}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">
                    <div className="w-28">
                      <Meter
                        value={match.score}
                        tone={
                          match.category === "Ready Now"
                            ? "success"
                            : match.category === "Near Ready"
                              ? "electric"
                              : "warning"
                        }
                      />
                    </div>
                    {match.category !== "Ready Now" && activeVacancy ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const gap = match.proficiencyGaps[0] ?? match.missingSkills[0];
                          sendNudge({
                            recipientName: member.name,
                            fromRole: "HR Admin",
                            skillName: gap?.name ?? activeVacancy.skills[0]?.name ?? "Python",
                            message: `You're a ${match.score}% ${match.category} match for ${activeVacancy.title} (${activeVacancy.openings} openings). Follow this Skill Route to reach Ready Now.`,
                            tokenBonus: 100,
                          });
                          toast.success(`Career Quest nudge sent to ${member.name}`);
                        }}
                      >
                        <BellRing className="size-3.5" aria-hidden /> Nudge to Upskill
                      </Button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        </TabsContent>

        <TabsContent value="applications" className="mt-4">
          <Panel>
            <PanelTitle
              title="Internal Applicant Tracking"
              hint="Update stage to notify candidates — AI match score never auto-rejects any applicant"
            />
            {applications.length === 0 ? (
              <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                No internal applications received yet.
              </p>
            ) : (
              <ul className="divide-y">
                {applications.map((app) => (
                  <li
                    key={app.id}
                    className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold">{app.employeeName}</p>
                        <span className="text-xs text-muted-foreground">→ {app.vacancyTitle}</span>
                        <Pill tone={MATCH_TONE[app.matchCategory]}>
                          {app.matchScore}% · {app.matchCategory}
                        </Pill>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {app.employeeRole} · {app.department} · Applied {app.appliedDate}
                      </p>
                      <p className="mt-1.5 text-xs text-muted-foreground">
                        &ldquo;{app.coverNote}&rdquo;
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <label htmlFor={`st-${app.id}`} className="text-xs text-muted-foreground">
                        Stage:
                      </label>
                      <select
                        id={`st-${app.id}`}
                        value={app.status}
                        onChange={(e) => {
                          const nextStatus = e.target.value as InternalApplication["status"];
                          updateApplicationStatus(app.id, nextStatus);
                          toast.success(
                            `${app.employeeName}'s application updated to ${nextStatus}`,
                          );
                        }}
                        className="h-9 rounded-md border border-input bg-card px-3 text-xs font-medium"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </TabsContent>
      </Tabs>

      {/* Publish New Internal Vacancy Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Publish New Internal Vacancy</DialogTitle>
            <DialogDescription>
              Publishing immediately runs the Nexora weighted Role Fit matcher and alerts Ready Now
              and Near Ready employees.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="v-title">Job Title</Label>
              <Input
                id="v-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="v-dept">Business Unit</Label>
              <Input
                id="v-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="v-loc">Location</Label>
              <Input
                id="v-loc"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="v-mgr">Hiring Manager</Label>
              <Input
                id="v-mgr"
                value={manager}
                onChange={(e) => setManager(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="v-type">Employment Type</Label>
              <select
                id="v-type"
                value={employmentType}
                onChange={(e) =>
                  setEmploymentType(
                    e.target.value as "Full-time" | "Internal Secondment" | "Project Rotation",
                  )
                }
                className="mt-1 h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
              >
                <option>Full-time</option>
                <option>Internal Secondment</option>
                <option>Project Rotation</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="v-open">Requisitions</Label>
                <Input
                  id="v-open"
                  type="number"
                  min={1}
                  max={50}
                  value={openings}
                  onChange={(e) => setOpenings(Number(e.target.value) || 1)}
                  className="mt-1 font-mono"
                />
              </div>
              <div>
                <Label htmlFor="v-dead">Deadline</Label>
                <Input
                  id="v-dead"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="v-exp">Experience Requirement</Label>
              <Input
                id="v-exp"
                value={experienceReq}
                onChange={(e) => setExperienceReq(e.target.value)}
                className="mt-1"
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="v-desc">Job Description</Label>
              <Textarea
                id="v-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 min-h-20"
              />
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold mb-2">Core & Preferred Skills (Target Level 3)</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {[
                  { label: "Core Skill 1", val: reqSkill1, set: setReqSkill1 },
                  { label: "Core Skill 2", val: reqSkill2, set: setReqSkill2 },
                  { label: "Core Skill 3", val: reqSkill3, set: setReqSkill3 },
                  { label: "Preferred Skill 4", val: reqSkill4, set: setReqSkill4 },
                ].map((slot) => (
                  <select
                    key={slot.label}
                    aria-label={slot.label}
                    value={slot.val}
                    onChange={(e) => slot.set(e.target.value)}
                    className="h-9 rounded-md border border-input bg-card px-3 text-sm"
                  >
                    {TAXONOMY.map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handlePublish}>
              <BellRing className="size-4" aria-hidden /> Publish & Alert Matched Employees
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
