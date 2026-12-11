import { createFileRoute } from "@tanstack/react-router";
import { Check, Plus, Search, ShieldCheck, UserCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Meter, PageHeader, Panel, PanelTitle, Pill, type Tone } from "@/components/sv";
import { pageHead } from "@/lib/head";
import {
  COMPETENCY_INVENTORY,
  TAXONOMY,
  type CareerQuest,
  type CourseItem,
} from "@/lib/skillverse-data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/ld/quests")({
  head: () =>
    pageHead(
      "Career Quest & Catalogue Studio",
      "Approve employee development plans, validate practical quest assessments, and manage all 48 Nexora Academy courses.",
    ),
  component: LdQuestsStudio,
});

const STATUS_TONE: Record<CareerQuest["status"], Tone> = {
  recommended: "muted",
  pending_approval: "warning",
  active: "electric",
  awaiting_assessment: "warning",
  completed: "success",
};

function LdQuestsStudio() {
  const { quests, courses, approveQuestPlan, validateQuestAssessment, addCourse } = useStore();
  const [mentorMap, setMentorMap] = useState<Record<string, string>>({});
  const [scoreMap, setScoreMap] = useState<Record<string, number>>({});
  const [catQuery, setCatQuery] = useState("");

  // New Course Form State
  const [courseTitle, setCourseTitle] = useState("");
  const [provider, setProvider] = useState("Nexora Academy");
  const [format, setFormat] = useState<CourseItem["format"]>("Course");
  const [skill, setSkill] = useState("Retrieval-Augmented Generation (RAG)");
  const [competency, setCompetency] = useState(
    COMPETENCY_INVENTORY[0]?.strategicGoal ?? "AI & GenAI Revenue",
  );
  const [hours, setHours] = useState(24);

  const handleAddCourse = () => {
    if (!courseTitle.trim()) {
      toast.error("Enter a course title");
      return;
    }
    addCourse({
      title: courseTitle.trim(),
      provider: provider.trim() || "Nexora Academy",
      format,
      skills: [skill],
      competency,
      hours: Math.max(1, hours),
    });
    setCourseTitle("");
    toast.success(`Added "${courseTitle.trim()}" mapped to ${skill}`);
  };

  const term = catQuery.trim().toLowerCase();
  const visibleCourses = courses.filter(
    (c) =>
      !term ||
      c.title.toLowerCase().includes(term) ||
      c.id.toLowerCase().includes(term) ||
      c.provider.toLowerCase().includes(term) ||
      c.skills.some((s) => s.toLowerCase().includes(term)),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Career Quest & Catalogue Studio"
        subtitle="Approve Nexora development plans, assign mentors, validate practical assessments (which upgrade verified Skills Passports), and maintain all 48+ courses."
      />

      <Tabs defaultValue="quests">
        <TabsList>
          <TabsTrigger value="quests">Career Quests ({quests.length})</TabsTrigger>
          <TabsTrigger value="catalogue">Nexora Course Catalogue ({courses.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="quests" className="mt-4 space-y-4">
          {quests.map((q) => {
            const done = q.milestones.filter((m) => m.completed).length;
            const pct = Math.round((done / Math.max(1, q.milestones.length)) * 100);
            const mentorVal = mentorMap[q.id] ?? q.mentor;
            const scoreVal = scoreMap[q.id] ?? 91;

            return (
              <Panel key={q.id}>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold">{q.title}</h2>
                      <Pill tone={STATUS_TONE[q.status]}>{q.status.replace("_", " ")}</Pill>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Employee:{" "}
                      <span className="font-medium text-foreground">{q.employeeName}</span> · Target
                      role: {q.targetRole} · Mentor: {q.mentor}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Gaps to close:{" "}
                      {q.skillGaps
                        .map((g) => `${g.skill} (L${g.current} → L${g.target})`)
                        .join(" · ")}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {q.status === "pending_approval" && (
                      <>
                        <Input
                          aria-label="Assign mentor"
                          value={mentorVal}
                          onChange={(e) => setMentorMap((m) => ({ ...m, [q.id]: e.target.value }))}
                          placeholder="Assign mentor"
                          className="h-9 w-44 bg-card text-xs"
                        />
                        <Button
                          size="sm"
                          onClick={() => {
                            approveQuestPlan(q.id, mentorVal);
                            toast.success(`Development plan approved for ${q.employeeName}`);
                          }}
                        >
                          <UserCheck className="size-3.5" aria-hidden /> Approve Plan
                        </Button>
                      </>
                    )}

                    {(q.status === "awaiting_assessment" ||
                      (q.status === "active" && pct >= 20)) && (
                      <>
                        <div className="flex items-center gap-1.5">
                          <Label
                            htmlFor={`score-${q.id}`}
                            className="text-xs text-muted-foreground"
                          >
                            Score %
                          </Label>
                          <Input
                            id={`score-${q.id}`}
                            type="number"
                            min={40}
                            max={100}
                            value={scoreVal}
                            onChange={(e) =>
                              setScoreMap((m) => ({ ...m, [q.id]: Number(e.target.value) || 85 }))
                            }
                            className="h-9 w-20 bg-card font-mono text-xs"
                          />
                        </div>
                        <Button
                          size="sm"
                          onClick={() => {
                            validateQuestAssessment(q.id, scoreVal, true);
                            toast.success(
                              `Assessment validated (${scoreVal}%) — ${q.employeeName}'s Passport upgraded & +${q.tokenReward} SVT credited!`,
                            );
                          }}
                        >
                          <ShieldCheck className="size-3.5" aria-hidden /> Validate Assessment &
                          Upgrade Passport
                        </Button>
                      </>
                    )}

                    {q.status === "completed" && (
                      <Pill tone="success">
                        <Check className="size-3" aria-hidden /> Assessed at{" "}
                        {q.assessmentScore ?? 90}%
                      </Pill>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                    <span>
                      Milestones ({done}/{q.milestones.length})
                    </span>
                    <span className="font-mono tabular-nums">{pct}%</span>
                  </div>
                  <Meter value={pct} tone={q.status === "completed" ? "success" : "electric"} />
                </div>

                <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {q.milestones.map((ms) => (
                    <li key={ms.id} className="rounded-lg border px-3 py-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium truncate">{ms.title}</span>
                        <span
                          className={
                            ms.completed ? "text-success font-medium" : "text-muted-foreground"
                          }
                        >
                          {ms.completed ? "Done" : ms.type}
                        </span>
                      </div>
                      {ms.evidenceSubmitted ? (
                        <p className="mt-1 text-[11px] text-muted-foreground truncate">
                          Evidence: {ms.evidenceSubmitted}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </Panel>
            );
          })}
        </TabsContent>

        <TabsContent value="catalogue" className="mt-4 space-y-6">
          <Panel>
            <PanelTitle
              title="Add Course & Map to Nexora Skill Taxonomy"
              hint="New courses immediately enter the L&D catalogue and Quest builder"
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="sm:col-span-2 lg:col-span-1">
                <Label htmlFor="c-title">Course title</Label>
                <Input
                  id="c-title"
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  placeholder="e.g. Production Agentic AI with LangGraph"
                  className="mt-1.5 bg-card"
                />
              </div>
              <div>
                <Label htmlFor="c-provider">Provider</Label>
                <Input
                  id="c-provider"
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  className="mt-1.5 bg-card"
                />
              </div>
              <div>
                <Label htmlFor="c-format">Format</Label>
                <select
                  id="c-format"
                  value={format}
                  onChange={(e) => setFormat(e.target.value as CourseItem["format"])}
                  className="mt-1.5 h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
                >
                  <option>Course</option>
                  <option>Practice lab</option>
                  <option>Workshop</option>
                  <option>Certification Prep</option>
                </select>
              </div>
              <div>
                <Label htmlFor="c-skill">Mapped Skill</Label>
                <select
                  id="c-skill"
                  value={skill}
                  onChange={(e) => setSkill(e.target.value)}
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
                <Label htmlFor="c-comp">Strategic Capability</Label>
                <select
                  id="c-comp"
                  value={competency}
                  onChange={(e) => setCompetency(e.target.value)}
                  className="mt-1.5 h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
                >
                  {COMPETENCY_INVENTORY.map((c) => (
                    <option key={c.id} value={c.strategicGoal}>
                      {c.goalId} · {c.strategicGoal}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="c-hours">Duration (hours)</Label>
                <Input
                  id="c-hours"
                  type="number"
                  min={1}
                  max={120}
                  value={hours}
                  onChange={(e) => setHours(Number(e.target.value) || 8)}
                  className="mt-1.5 bg-card font-mono"
                />
              </div>
            </div>
            <Button className="mt-4" onClick={handleAddCourse}>
              <Plus className="size-4" aria-hidden /> Publish Course to Catalogue
            </Button>
          </Panel>

          <Panel className="overflow-hidden p-0 sm:p-0">
            <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-semibold">
                All Courses ({visibleCourses.length} of {courses.length})
              </p>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <Input
                  aria-label="Filter catalogue"
                  placeholder="Filter by ID, course, skill or provider"
                  value={catQuery}
                  onChange={(e) => setCatQuery(e.target.value)}
                  className="w-full bg-card pl-9 sm:w-64"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px]">
                <thead className="border-b bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                      Course
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                      Skill & Progression
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">
                      Hours
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">
                      Cost
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">
                      Enrolments
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">
                      Effectiveness
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y text-sm">
                  {visibleCourses.map((c) => (
                    <tr key={c.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-xs text-muted-foreground">{c.id}</span>
                          <p className="font-medium">{c.title}</p>
                          {c.leadsToCredential ? <Pill tone="success">Credential</Pill> : null}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {c.format} · {c.provider}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <p className="font-medium text-foreground">{c.skills.join(", ")}</p>
                        {c.levelFrom !== undefined && c.levelTo !== undefined ? (
                          <p className="font-mono text-[11px] text-muted-foreground">
                            Level {c.levelFrom} → Level {c.levelTo}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">{c.hours}h</td>
                      <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-muted-foreground">
                        {c.costInr ? `₹${c.costInr.toLocaleString("en-IN")}` : "₹0"}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">
                        {c.enrolments}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-success">
                        {c.effectiveness}%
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
