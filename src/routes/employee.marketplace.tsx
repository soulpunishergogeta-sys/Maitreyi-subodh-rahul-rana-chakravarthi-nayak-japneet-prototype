import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bookmark,
  BriefcaseBusiness,
  CheckCircle2,
  Compass,
  MapPin,
  Search,
  Send,
  Sparkles,
  Trophy,
  Users,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Meter, PageHeader, Panel, PanelTitle, Pill, StatCard, type Tone } from "@/components/sv";
import { pageHead } from "@/lib/head";
import { computeJobMatch, toMinimalSkills, type MatchCategory } from "@/lib/matching";
import { type InternalVacancy } from "@/lib/skillverse-data";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/employee/marketplace")({
  head: () =>
    pageHead(
      "Internal Talent Marketplace",
      "Explore 335 open internal requisitions across Nexora Technologies matched transparently against your Digital Skills Passport.",
    ),
  component: Marketplace,
});

const MATCH_TONE: Record<MatchCategory, Tone> = {
  "Ready Now": "success",
  "Near Ready": "electric",
  "Development Opportunity": "warning",
};

function Marketplace() {
  const {
    activeEmployee,
    skills,
    vacancies,
    savedVacancies,
    applications,
    toggleSaveVacancy,
    applyToVacancy,
    startQuestForRole,
    setTargetRole,
    notificationPrefs,
    updateNotificationPrefs,
  } = useStore();

  const [query, setQuery] = useState("");
  const [filterCat, setFilterCat] = useState<"All" | MatchCategory | "Saved">("All");
  const [selectedVac, setSelectedVac] = useState<InternalVacancy | null>(null);
  const [applyTarget, setApplyTarget] = useState<InternalVacancy | null>(null);
  const [coverNote, setCoverNote] = useState("");

  const empMinimal = useMemo(() => toMinimalSkills(skills), [skills]);

  const enriched = useMemo(() => {
    return vacancies
      .filter((v) => v.status !== "Filled")
      .map((v) => ({ vacancy: v, match: computeJobMatch(empMinimal, v) }))
      .sort((a, b) => b.match.score - a.match.score);
  }, [vacancies, empMinimal]);

  const totalOpenings = enriched.reduce((s, x) => s + x.vacancy.openings, 0);
  const readyCount = enriched.filter((x) => x.match.category === "Ready Now").length;
  const nearCount = enriched.filter((x) => x.match.category === "Near Ready").length;
  const myApps = applications.filter((a) => a.employeeName === activeEmployee.name);

  const filtered = enriched.filter(({ vacancy, match }) => {
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      vacancy.title.toLowerCase().includes(q) ||
      vacancy.department.toLowerCase().includes(q) ||
      vacancy.skills.some((s) => s.name.toLowerCase().includes(q));
    if (!matchesQ) return false;
    if (filterCat === "Saved") return savedVacancies.includes(vacancy.id);
    if (filterCat === "All") return true;
    return match.category === filterCat;
  });

  const handleApply = () => {
    if (!applyTarget) return;
    const res = applyToVacancy(applyTarget.id, coverNote);
    if (res.ok) {
      toast.success(`Application submitted for ${applyTarget.title}`);
      setApplyTarget(null);
      setCoverNote("");
    } else {
      toast.error(res.reason ?? "Could not submit application");
    }
  };

  const handleStartQuest = (vacancy: InternalVacancy) => {
    const q = startQuestForRole(
      vacancy.title,
      vacancy.skills.map((s) => ({ name: s.name, target: s.target })),
      vacancy.id,
    );
    toast.success(`Career Quest created for ${q.targetRole} — sent to L&D for approval`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Internal Talent Marketplace"
        subtitle={`Open Nexora Technologies roles ranked live for ${activeEmployee.name} (${activeEmployee.role}) using Nexora weighted Role Fit %.`}
      >
        <Button asChild variant="outline">
          <Link to="/employee/tree">
            <Compass className="size-4" aria-hidden /> Map Skill Routes
          </Link>
        </Button>
        <Button asChild>
          <Link to="/employee/learning">
            <Trophy className="size-4" aria-hidden /> My Career Quests
          </Link>
        </Button>
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={BriefcaseBusiness}
          label="Open Requisitions"
          value={String(totalOpenings)}
          hint={`Across ${enriched.length} open roles`}
          tone="primary"
        />
        <StatCard
          icon={CheckCircle2}
          label="Ready Now matches"
          value={String(readyCount)}
          hint="≥80% weighted Role Fit"
          tone="success"
        />
        <StatCard
          icon={Sparkles}
          label="Near Ready roles"
          value={String(nearCount)}
          hint="60–79% · Ready in 6–12m"
          tone="electric"
        />
        <StatCard
          icon={Send}
          label="My applications"
          value={String(myApps.length)}
          hint={`${savedVacancies.length} saved`}
          tone="warning"
        />
      </div>

      <Tabs defaultValue="openings">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <TabsList>
            <TabsTrigger value="openings">Open Roles ({enriched.length})</TabsTrigger>
            <TabsTrigger value="applications">My Applications ({myApps.length})</TabsTrigger>
            <TabsTrigger value="alerts">Alert Preferences</TabsTrigger>
          </TabsList>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              aria-label="Search internal roles"
              placeholder="Search role, BU, or skill (e.g. RAG, AWS)..."
              className="w-full bg-card pl-9 md:w-80"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <TabsContent value="openings" className="mt-4 space-y-4">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter vacancies by readiness"
          >
            {(["All", "Ready Now", "Near Ready", "Development Opportunity", "Saved"] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCat(cat)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap",
                    filterCat === cat
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  {cat}
                </button>
              ),
            )}
          </div>

          <p className="text-xs text-muted-foreground">
            Nexora Role Fit % = Σ(weight × min(effective, required) / required) ÷ Σ(weight) · Core
            skills weigh 2, Preferred skills weigh 1. Readiness bands: ≥80% Ready Now, 60–79% Near
            Ready, &lt;60% Development Opportunity. Matching supports human review and never
            auto-rejects candidates.
          </p>

          {filtered.length === 0 ? (
            <Panel className="text-center py-10">
              <p className="text-sm text-muted-foreground">
                No internal openings match your current filter.
              </p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => {
                  setQuery("");
                  setFilterCat("All");
                }}
              >
                Reset filters
              </Button>
            </Panel>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {filtered.map(({ vacancy, match }) => {
                const isSaved = savedVacancies.includes(vacancy.id);
                const applied = myApps.find((a) => a.vacancyId === vacancy.id);
                return (
                  <Panel key={vacancy.id} className="flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-lg font-semibold tracking-tight">
                              {vacancy.title}
                            </h2>
                            <Pill tone={MATCH_TONE[match.category]}>{match.category}</Pill>
                            {vacancy.emergingRole ? (
                              <Pill tone="primary">Emerging Role</Pill>
                            ) : null}
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {vacancy.department}
                            {vacancy.grade ? ` · ${vacancy.grade}` : ""} · {vacancy.location} ·{" "}
                            <span className="font-mono font-medium text-foreground">
                              {vacancy.openings}
                            </span>{" "}
                            open req{vacancy.openings === 1 ? "" : "s"}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-mono text-2xl font-semibold tabular-nums text-foreground">
                            {match.score}%
                          </p>
                          <p className="text-[11px] text-muted-foreground">Role Fit</p>
                        </div>
                      </div>

                      <p className="mt-3 text-sm text-muted-foreground line-clamp-2">
                        {vacancy.description}
                      </p>

                      <div className="mt-4 grid grid-cols-3 gap-3 border-y py-3 text-xs">
                        <div>
                          <p className="text-muted-foreground">Skill overlap</p>
                          <p className="mt-0.5 font-mono font-semibold tabular-nums">
                            {match.breakdown.skillAlignment}%
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Build vs Buy</p>
                          <p className="mt-0.5 truncate font-medium text-foreground">
                            {vacancy.buildVsBuySignal ?? "Build + Buy"}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Scarcity / TTH</p>
                          <p className="mt-0.5 font-mono font-semibold tabular-nums">
                            {vacancy.scarcityIndex ?? 6}/10 · {vacancy.avgTimeToHireDays ?? 45}d
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 space-y-2 text-xs">
                        <p className="text-muted-foreground">
                          <span className="font-medium text-foreground">Matching: </span>
                          {match.matchingSkills.length > 0
                            ? match.matchingSkills
                                .map((s) => `${s.name} (L${s.current})`)
                                .join(" · ")
                            : "Transferable foundation"}
                        </p>
                        {(match.proficiencyGaps.length > 0 || match.missingSkills.length > 0) && (
                          <p className="text-muted-foreground">
                            <span className="font-medium text-warning-foreground">To build: </span>
                            {[...match.proficiencyGaps, ...match.missingSkills]
                              .map((g) => `${g.name} (L${g.current} → L${g.target})`)
                              .join(" · ")}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                      <div className="flex flex-wrap gap-2">
                        {applied ? (
                          <Pill tone="success">Applied · {applied.status}</Pill>
                        ) : (
                          <Button size="sm" onClick={() => setApplyTarget(vacancy)}>
                            Apply internally
                          </Button>
                        )}
                        {match.category !== "Ready Now" ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleStartQuest(vacancy)}
                          >
                            <Trophy className="size-3.5" aria-hidden /> Start Career Quest
                          </Button>
                        ) : null}
                        <Button size="sm" variant="ghost" onClick={() => setSelectedVac(vacancy)}>
                          Match breakdown <ArrowRight className="size-3.5" aria-hidden />
                        </Button>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={
                          isSaved ? `Remove ${vacancy.title} from saved` : `Save ${vacancy.title}`
                        }
                        onClick={() => {
                          toggleSaveVacancy(vacancy.id);
                          toast(isSaved ? "Removed from saved roles" : "Role saved to bookmarks");
                        }}
                      >
                        <Bookmark
                          className={cn("size-4", isSaved && "fill-electric text-electric")}
                          aria-hidden
                        />
                      </Button>
                    </div>
                  </Panel>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="applications" className="mt-4">
          <Panel>
            <PanelTitle
              title="Your internal applications"
              hint="Tracked transparently from application to offer"
            />
            {myApps.length === 0 ? (
              <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                You haven&apos;t applied to an internal position yet. Explore Ready Now or Near
                Ready roles above.
              </p>
            ) : (
              <ul className="divide-y">
                {myApps.map((app) => (
                  <li
                    key={app.id}
                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-medium">{app.vacancyTitle}</p>
                      <p className="text-xs text-muted-foreground">
                        {app.department} · Applied {app.appliedDate} · {app.matchScore}% match (
                        {app.matchCategory})
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">Note: {app.coverNote}</p>
                    </div>
                    <Pill
                      tone={
                        app.status === "Offer"
                          ? "success"
                          : app.status === "Interview"
                            ? "primary"
                            : "electric"
                      }
                    >
                      {app.status}
                    </Pill>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </TabsContent>

        <TabsContent value="alerts" className="mt-4">
          <Panel className="max-w-2xl">
            <PanelTitle
              title="Automatic Vacancy Alerts & Nudge Preferences"
              hint="Control how SKILLVERSE notifies you when new positions or upskilling routes open"
            />
            <div className="divide-y">
              {[
                {
                  key: "vacancyAlerts" as const,
                  title: "Automatic matching vacancy alerts",
                  desc: "Notify me immediately when a newly published internal vacancy matches my passport as Ready Now or Near Ready.",
                },
                {
                  key: "upskillingNudges" as const,
                  title: "Upskilling & skill route nudges",
                  desc: "Receive personalised suggestions from HR or my manager with recommended skill routes and token bonuses.",
                },
                {
                  key: "questMilestones" as const,
                  title: "Career Quest milestones & mentor feedback",
                  desc: "Alerts for L&D plan approvals, project deadlines, and assessment outcomes.",
                },
                {
                  key: "validationUpdates" as const,
                  title: "Skills Passport validation updates",
                  desc: "Notify me when submitted evidence is verified or returned by a manager.",
                },
                {
                  key: "tokenRewards" as const,
                  title: "SkillVerse Token credits",
                  desc: "Alert when verified skills or completed quests credit SVT tokens to my wallet.",
                },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-4 py-4">
                  <div className="min-w-0">
                    <Label htmlFor={`pref-${item.key}`} className="text-sm font-medium">
                      {item.title}
                    </Label>
                    <p className="mt-0.5 text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <Switch
                    id={`pref-${item.key}`}
                    checked={notificationPrefs[item.key]}
                    onCheckedChange={(v) => {
                      updateNotificationPrefs({ [item.key]: v });
                      toast.success("Notification preferences saved");
                    }}
                  />
                </div>
              ))}
            </div>
          </Panel>
        </TabsContent>
      </Tabs>

      {/* Match Breakdown Dialog */}
      <Dialog open={selectedVac !== null} onOpenChange={(o) => !o && setSelectedVac(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          {selectedVac
            ? (() => {
                const m = computeJobMatch(empMinimal, selectedVac);
                return (
                  <>
                    <DialogHeader>
                      <div className="flex items-center gap-2">
                        <Pill tone={MATCH_TONE[m.category]}>{m.category}</Pill>
                        <span className="font-mono text-sm font-semibold tabular-nums">
                          {m.score}% match
                        </span>
                      </div>
                      <DialogTitle className="text-xl">{selectedVac.title}</DialogTitle>
                      <DialogDescription>
                        {selectedVac.department} · {selectedVac.location} · Hiring manager:{" "}
                        {selectedVac.manager} · Deadline: {selectedVac.deadline}
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-5 text-sm">
                      <div className="rounded-xl bg-accent/50 p-4">
                        <p className="text-xs font-semibold text-electric">
                          AI Match Explanation (Demo Engine)
                        </p>
                        <p className="mt-1 text-sm text-foreground">{m.explanation}</p>
                      </div>

                      <div>
                        <p className="mb-2 font-semibold">Skill-by-skill alignment</p>
                        <ul className="divide-y rounded-xl border">
                          {selectedVac.skills.map((req) => {
                            const held = empMinimal.find(
                              (s) => s.name.toLowerCase() === req.name.toLowerCase(),
                            );
                            const cur = held?.level ?? 0;
                            const pct = Math.min(100, Math.round((cur / req.target) * 100));
                            return (
                              <li
                                key={req.name}
                                className="grid grid-cols-[minmax(0,1fr)_80px_100px] items-center gap-3 px-4 py-2.5 text-xs"
                              >
                                <div className="min-w-0">
                                  <p className="truncate font-medium text-foreground">{req.name}</p>
                                  <p className="text-muted-foreground">
                                    {req.required ? "Required" : "Preferred"} ·{" "}
                                    {held?.verified
                                      ? "Verified"
                                      : cur > 0
                                        ? "Unverified"
                                        : "Missing"}
                                  </p>
                                </div>
                                <span className="font-mono tabular-nums text-muted-foreground">
                                  L{cur} / L{req.target}
                                </span>
                                <Meter
                                  value={pct}
                                  tone={
                                    cur >= req.target ? "success" : cur > 0 ? "electric" : "warning"
                                  }
                                />
                              </li>
                            );
                          })}
                        </ul>
                      </div>

                      {m.transferableSkills.length > 0 && (
                        <div>
                          <p className="font-semibold">Transferable strengths</p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {m.transferableSkills.join(" · ")}
                          </p>
                        </div>
                      )}

                      <div>
                        <p className="font-semibold">Recommended next actions</p>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-muted-foreground">
                          {m.recommendedActions.map((a) => (
                            <li key={a}>{a}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <DialogFooter className="gap-2 sm:justify-between">
                      <Button
                        variant="outline"
                        asChild
                        onClick={() => setTargetRole(selectedVac.title)}
                      >
                        <Link to="/employee/tree">
                          <MapPin className="size-3.5" aria-hidden /> Open Skill Route
                        </Link>
                      </Button>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          onClick={() => {
                            handleStartQuest(selectedVac);
                            setSelectedVac(null);
                          }}
                        >
                          <Trophy className="size-3.5" aria-hidden /> Launch Career Quest
                        </Button>
                        <Button
                          onClick={() => {
                            setApplyTarget(selectedVac);
                            setSelectedVac(null);
                          }}
                        >
                          Apply now
                        </Button>
                      </div>
                    </DialogFooter>
                  </>
                );
              })()
            : null}
        </DialogContent>
      </Dialog>

      {/* Apply Dialog */}
      <Dialog open={applyTarget !== null} onOpenChange={(o) => !o && setApplyTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply internally: {applyTarget?.title}</DialogTitle>
            <DialogDescription>
              Your verified Digital Skills Passport and match breakdown will be shared with{" "}
              {applyTarget?.manager} and Internal Recruiting.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Label htmlFor="cover-note">Short note to the hiring manager (optional)</Label>
            <Textarea
              id="cover-note"
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              placeholder="Share why you're excited about this role and relevant projects you've led..."
              className="min-h-24"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApplyTarget(null)}>
              Cancel
            </Button>
            <Button onClick={handleApply}>
              <Users className="size-4" aria-hidden /> Submit internal application
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
