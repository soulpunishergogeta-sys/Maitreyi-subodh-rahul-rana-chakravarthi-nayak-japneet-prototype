import { createFileRoute, Link, type LinkProps } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BarChart3,
  BriefcaseBusiness,
  Coins,
  Compass,
  FileCheck2,
  Flame,
  PencilLine,
  ShieldCheck,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Meter, Panel, PanelTitle, Pill, Ring, StatCard, type Tone } from "@/components/sv";
import { pageHead } from "@/lib/head";
import { computeJobMatch, toMinimalSkills } from "@/lib/matching";
import { BADGES, NEXORA_META, ROLE_PROFILES, levelFor } from "@/lib/skillverse-data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/employee/")({
  head: () =>
    pageHead(
      "My Dashboard",
      "Your Skills Passport, Internal Marketplace matches, Career Quests, SkillVerse Tokens, and nudges in one place.",
    ),
  component: Dashboard,
});

const BADGE_ICON = {
  file: FileCheck2,
  flame: Flame,
  shield: ShieldCheck,
  chart: BarChart3,
} as const;
const NOTE_TONE: Record<string, Tone> = {
  warning: "warning",
  success: "success",
  info: "electric",
};

function Dashboard() {
  const {
    activeEmployee,
    skills,
    xp,
    streak,
    tokens,
    vacancies,
    quests,
    notifications,
    targetRole,
  } = useStore();
  const lvl = levelFor(xp);

  const verified = skills.filter(
    (k) => k.validation === "Manager verified" || k.validation === "Independently assessed",
  ).length;

  const overall = Math.round(
    (skills.reduce((a, k) => a + k.level, 0) / (Math.max(1, skills.length) * 5)) * 100,
  );

  const activeRoleProfile =
    ROLE_PROFILES.find((r) => r.role.toLowerCase() === targetRole.toLowerCase()) ??
    ROLE_PROFILES[0]!;

  const roleSkills = useMemo(() => {
    const map = new Map(skills.map((s) => [s.name.toLowerCase(), s.level]));
    return activeRoleProfile.requiredSkills.map((req) => ({
      name: req.name,
      current: map.get(req.name.toLowerCase()) ?? 0,
      target: req.target,
      weight: req.weight,
    }));
  }, [skills, activeRoleProfile]);

  const career = useMemo(() => {
    const den = roleSkills.reduce((a, k) => a + k.weight, 0);
    if (den === 0) return 0;
    const num = roleSkills.reduce((a, k) => a + k.weight * Math.min(1, k.current / k.target), 0);
    return Math.round((num / den) * 100);
  }, [roleSkills]);

  const empMin = useMemo(() => toMinimalSkills(skills), [skills]);
  const topMatches = useMemo(() => {
    return vacancies
      .filter((v) => v.status !== "Filled")
      .map((v) => ({ vacancy: v, match: computeJobMatch(empMin, v) }))
      .sort((a, b) => b.match.score - a.match.score)
      .slice(0, 3);
  }, [vacancies, empMin]);

  const myQuests = quests.filter((q) => !q.employeeId || q.employeeId === activeEmployee.id);
  const activeQuest =
    myQuests.find((q) => q.status === "active" || q.status === "awaiting_assessment") ??
    myQuests[0] ??
    quests[0];
  const empNotes = notifications.filter((n) => n.audience === "employee").slice(0, 4);
  const nextGap = roleSkills.find((k) => k.current < k.target);

  return (
    <div className="space-y-6">
      <section className="bg-hero relative overflow-hidden rounded-3xl p-6 text-navy-foreground shadow-soft sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="text-sm text-navy-foreground/70">
              {NEXORA_META.organisation} · Snapshot {NEXORA_META.asOfDate} · {activeEmployee.id}
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
              Welcome back, {activeEmployee.first}
            </h1>
            <p className="mt-2 text-navy-foreground/80">
              {activeEmployee.role} ({activeEmployee.grade}) · {activeEmployee.department} ·{" "}
              {activeEmployee.location} · Target: {targetRole}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                asChild
                size="lg"
                className="bg-background text-foreground shadow-glow hover:bg-background/90"
              >
                <Link to="/employee/marketplace">
                  <BriefcaseBusiness className="size-4" aria-hidden /> Explore Open Roles
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-navy-foreground/30 bg-transparent text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground"
              >
                <Link to="/employee/update">
                  <PencilLine className="size-4" aria-hidden /> Update My Skills
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-navy-foreground/30 bg-transparent text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground"
              >
                <Link to="/employee/rewards">
                  <Coins className="size-4" aria-hidden /> {tokens.toLocaleString("en-IN")} SVT
                  Wallet
                </Link>
              </Button>
            </div>
          </div>

          <div className="w-full shrink-0 rounded-2xl border border-navy-foreground/15 bg-navy-foreground/8 p-5 backdrop-blur-sm lg:w-80">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-navy-foreground/60">
                  Level {lvl.level}
                </p>
                <p className="text-xl font-semibold">{lvl.title}</p>
              </div>
              <span className="flex size-11 items-center justify-center rounded-xl bg-navy-foreground/15">
                <Zap className="size-5" aria-hidden />
              </span>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-navy-foreground/15">
              <div
                className="h-full rounded-full bg-success transition-[width] duration-700"
                style={{ width: `${lvl.pct}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-navy-foreground/75">
              <span className="font-mono font-semibold text-navy-foreground tabular-nums">
                {xp.toLocaleString("en-IN")} XP
              </span>{" "}
              ·{" "}
              <span className="font-mono font-semibold text-warning tabular-nums">
                {tokens.toLocaleString("en-IN")} SVT
              </span>{" "}
              available
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <StatCard
          icon={Coins}
          label="Token Wallet"
          value={`${tokens} SVT`}
          hint="Redeem for leaves"
          tone="warning"
        />
        <StatCard
          icon={BriefcaseBusiness}
          label="Matching Roles"
          value={String(topMatches.filter((m) => m.match.score >= 60).length)}
          hint="Ready or Near Ready"
          tone="electric"
        />
        <StatCard
          icon={BadgeCheck}
          label="Verified Skills"
          value={String(verified)}
          hint={`of ${skills.length} in passport`}
          tone="success"
        />
        <StatCard
          icon={Trophy}
          label="Active Quests"
          value={String(quests.filter((q) => q.status === "active").length)}
          tone="primary"
        />
        <StatCard icon={Flame} label="Learning Streak" value={`${streak} days`} tone="warning" />
        <StatCard
          icon={Award}
          label="Current Level"
          value={`Level ${lvl.level}`}
          hint={lvl.title}
          tone="electric"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <PanelTitle
            title="Internal Talent Marketplace Matches"
            hint="Open internal roles ranked live from your Digital Skills Passport"
            action={
              <Link
                to="/employee/marketplace"
                className="text-sm font-medium text-primary hover:underline"
              >
                View all openings
              </Link>
            }
          />
          <ul className="divide-y">
            {topMatches.map(({ vacancy, match }) => (
              <li
                key={vacancy.id}
                className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{vacancy.title}</p>
                    <Pill
                      tone={
                        match.category === "Ready Now"
                          ? "success"
                          : match.category === "Near Ready"
                            ? "electric"
                            : "warning"
                      }
                    >
                      {match.category}
                    </Pill>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {vacancy.department} · {vacancy.location} ·{" "}
                    {match.proficiencyGaps.length + match.missingSkills.length === 0
                      ? "All core skills aligned"
                      : `Gaps: ${[...match.proficiencyGaps, ...match.missingSkills]
                          .slice(0, 2)
                          .map((g) => g.name)
                          .join(", ")}`}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-mono text-lg font-semibold tabular-nums">
                    {match.score}%
                  </span>
                  <Button asChild size="sm" variant="outline">
                    <Link to="/employee/marketplace">
                      Inspect <ArrowRight className="size-3.5" aria-hidden />
                    </Link>
                  </Button>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-6 grid gap-6 border-t pt-5 sm:grid-cols-2">
            <div className="flex items-center gap-4">
              <Ring value={overall} label="overall" />
              <div className="min-w-0">
                <p className="font-medium">Passport proficiency</p>
                <p className="text-sm text-muted-foreground">
                  Across {skills.length} skills ({verified} verified).
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Ring value={career} label="ready" />
              <div className="min-w-0">
                <p className="font-medium">Target role alignment</p>
                <p className="text-sm text-muted-foreground">
                  Towards <span className="font-medium text-foreground">{targetRole}</span>.
                </p>
              </div>
            </div>
          </div>
        </Panel>

        <Panel>
          <PanelTitle title="Nudges & Alerts" hint="Live role matches and upskilling prompts" />
          <ul className="space-y-3">
            {empNotes.map((n) => (
              <li key={n.id} className="rounded-xl border p-3">
                <div className="flex items-center justify-between gap-2">
                  <Pill tone={NOTE_TONE[n.tone] ?? "electric"}>
                    {n.category === "vacancy"
                      ? "Open role"
                      : n.category === "nudge"
                        ? "Upskilling nudge"
                        : n.category === "validation"
                          ? "Validation"
                          : "Action needed"}
                  </Pill>
                  <span className="text-[11px] text-muted-foreground">{n.date}</span>
                </div>
                <p className="mt-2 text-sm font-medium leading-snug">{n.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{n.detail}</p>
                {n.linkTo ? (
                  <Link
                    to={n.linkTo as NonNullable<LinkProps["to"]>}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    Take action <ArrowRight className="size-3" aria-hidden />
                  </Link>
                ) : null}
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <PanelTitle
            title="Active Career Quest & Skill Route"
            hint={
              nextGap
                ? `Priority gap: ${nextGap.name} (L${nextGap.current} → L${nextGap.target})`
                : "All target skills on track"
            }
            action={
              <Link
                to="/employee/tree"
                className="text-sm font-medium text-primary hover:underline"
              >
                Open Skill Route Finder
              </Link>
            }
          />
          {activeQuest ? (
            <div className="rounded-2xl border border-electric/20 bg-accent/50 p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-medium text-electric">
                    Target Role: {activeQuest.targetRole} · Mentor: {activeQuest.mentor}
                  </p>
                  <p className="mt-1 text-lg font-semibold">{activeQuest.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Reward on assessment: +{activeQuest.xpReward} XP · +{activeQuest.tokenReward}{" "}
                    SVT · Badge: {activeQuest.badgeReward}
                  </p>
                </div>
                <Button asChild size="sm" className="shrink-0">
                  <Link to="/employee/learning">
                    Continue Quest <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                </Button>
              </div>
              <div className="mt-4">
                {(() => {
                  const done = activeQuest.milestones.filter((m) => m.completed).length;
                  const pct = Math.round((done / Math.max(1, activeQuest.milestones.length)) * 100);
                  return (
                    <>
                      <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
                        <span>
                          {done} of {activeQuest.milestones.length} milestones completed
                        </span>
                        <span className="font-mono font-medium tabular-nums text-foreground">
                          {pct}%
                        </span>
                      </div>
                      <Meter value={pct} tone="electric" />
                    </>
                  );
                })()}
              </div>
            </div>
          ) : null}

          <div className="mt-5 grid gap-x-8 gap-y-3.5 sm:grid-cols-2">
            {roleSkills.map((k) => {
              const met = k.current >= k.target;
              return (
                <div key={k.name}>
                  <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                    <span className="truncate font-medium">{k.name}</span>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                      L{k.current} / L{k.target}
                    </span>
                  </div>
                  <Meter
                    value={(k.current / k.target) * 100}
                    tone={met ? "success" : k.current === 0 ? "warning" : "electric"}
                  />
                </div>
              );
            })}
          </div>
        </Panel>

        <Panel>
          <PanelTitle
            title="Recent Achievements"
            hint="Earned through verified growth"
            action={<Target className="size-4 text-muted-foreground" aria-hidden />}
          />
          <ul className="space-y-3">
            {BADGES.map((b) => {
              const Icon = BADGE_ICON[b.icon];
              return (
                <li key={b.name} className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-success/12 text-success">
                    <Icon className="size-4.5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{b.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{b.detail}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="mt-5 border-t pt-4">
            <Button asChild variant="outline" className="w-full" size="sm">
              <Link to="/employee/tree">
                <Compass className="size-4" aria-hidden /> Find a Skill Route
              </Link>
            </Button>
          </div>
        </Panel>
      </div>
    </div>
  );
}
