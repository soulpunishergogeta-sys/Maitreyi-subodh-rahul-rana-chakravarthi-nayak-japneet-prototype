import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  BriefcaseBusiness,
  Coins,
  GitBranch,
  IdCard,
  ShieldCheck,
  UserCheck,
  UserRound,
} from "lucide-react";
import { Logo } from "@/components/sv";
import {
  EMPLOYEE,
  HR_ADMIN,
  LD_ADMIN,
  MANAGER_USER,
  NEXORA_META,
  RECRUITER_USER,
} from "@/lib/skillverse-data";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Role Portal · Nexora Technologies",
      "SKILLVERSE populated with Nexora Technologies workforce intelligence data: 7,508 employees, 45 skills, 20 roles, 335 open positions, and 48 academy courses.",
    ),
  component: Index,
});

const CAPABILITIES = [
  {
    icon: IdCard,
    title: "Digital Skills Passports",
    text: "20 profiled Nexora employees (NX10001–NX10020) across 45 skills & 189 skill records.",
  },
  {
    icon: BriefcaseBusiness,
    title: "Internal Talent Marketplace",
    text: "335 open requisitions across 17 roles with exact weighted Role Fit % matching.",
  },
  {
    icon: GitBranch,
    title: "Transferable Skill Routes",
    text: "35 validated skill adjacencies mapped to 48 Nexora Academy courses.",
  },
  {
    icon: Coins,
    title: "SkillVerse Token Wallet",
    text: "Earn SVT for verified skills and Career Quests; redeem for paid recharge leaves.",
  },
];

const PORTALS = [
  {
    to: "/employee" as const,
    role: "Employee",
    person: `${EMPLOYEE.name} (${EMPLOYEE.id}) · ${EMPLOYEE.role} · Switch across 20 profiles`,
    summary:
      "Digital Skills Passport, 335 open internal positions, Transferable Skill Routes, Career Quests & Token Wallet.",
    icon: UserRound,
    tone: "bg-electric/10 text-electric group-hover:text-electric",
  },
  {
    to: "/hr" as const,
    role: "HR Administrator",
    person: `${HR_ADMIN.name} · ${HR_ADMIN.role}`,
    summary:
      "7,508-employee analytics, H0–H3 Predictive Workforce Planning (S1–S4 scenarios), Org Skill Gaps & 20-role Architecture.",
    icon: ShieldCheck,
    tone: "bg-primary/10 text-primary group-hover:text-primary",
  },
  {
    to: "/ld" as const,
    role: "L&D Administrator",
    person: `${LD_ADMIN.name} · ${LD_ADMIN.role}`,
    summary:
      "48 Nexora Academy courses (C001–C048), Career Quest approvals, learning history analytics & assessment validation.",
    icon: BookOpenCheck,
    tone: "bg-success/12 text-success group-hover:text-success",
  },
  {
    to: "/manager" as const,
    role: "People Manager",
    person: `${MANAGER_USER.name} (${MANAGER_USER.id}) · Switch across 5 Nexora managers`,
    summary:
      "Direct-report skill gap reviews, live validation sign-offs, upskilling nudges & token leave notifications.",
    icon: UserCheck,
    tone: "bg-warning/20 text-warning-foreground group-hover:text-warning-foreground",
  },
  {
    to: "/recruiter" as const,
    role: "Internal Recruiter",
    person: `${RECRUITER_USER.name} · ${RECRUITER_USER.role}`,
    summary:
      "335 open requisitions with Labor Market Build-vs-Buy signals, Scarcity Index & live Role Fit rankings across 20 employees.",
    icon: BarChart3,
    tone: "bg-electric/10 text-electric group-hover:text-electric",
  },
];

function Index() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <div className="bg-hero relative flex flex-col justify-between overflow-hidden px-6 py-10 text-navy-foreground sm:px-12 lg:py-14">
        <Logo onDark />
        <div className="my-10 max-w-xl">
          <p className="text-xs font-medium tracking-wider uppercase text-navy-foreground/70">
            {NEXORA_META.organisation} · As of {NEXORA_META.asOfDate}
          </p>
          <h1 className="mt-3 text-balance text-3xl font-semibold leading-[1.12] tracking-tight sm:text-5xl">
            Discover your skills. Map your route. Move within.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-navy-foreground/80">
            Populated with the full Nexora Technologies synthetic workforce dataset —{" "}
            <span className="font-mono font-medium text-navy-foreground">
              {NEXORA_META.totalOrgHeadcount.toLocaleString("en-IN")}
            </span>{" "}
            employees, {NEXORA_META.totalSkills} skills, {NEXORA_META.totalRoles} roles,{" "}
            {NEXORA_META.totalOpenRequisitions} open requisitions, 4 planning horizons, and 4
            strategic scenarios.
          </p>
        </div>
        <ul className="grid gap-3.5 sm:grid-cols-2">
          {CAPABILITIES.map((f) => (
            <li
              key={f.title}
              className="rounded-2xl border border-navy-foreground/15 bg-navy-foreground/6 p-4 backdrop-blur-sm"
            >
              <f.icon className="mb-2.5 size-5 text-navy-foreground/90" aria-hidden />
              <p className="text-sm font-semibold">{f.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-navy-foreground/70">{f.text}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center justify-center bg-background bg-page px-6 py-10 sm:px-12">
        <div className="w-full max-w-lg">
          <h2 className="text-2xl font-semibold tracking-tight">Choose a role workspace</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            All five portals share live state — validating skills, publishing roles, or completing
            quests updates every portal immediately.
          </p>

          <div className="mt-6 grid gap-3">
            {PORTALS.map((p) => (
              <Link
                key={p.to}
                to={p.to}
                className="group rounded-2xl border bg-card p-4 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-electric/50"
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${p.tone}`}
                  >
                    <p.icon className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-foreground">{p.role}</p>
                      <ArrowRight
                        className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-electric"
                        aria-hidden
                      />
                    </div>
                    <p className="truncate text-xs text-muted-foreground">{p.person}</p>
                    <p className="mt-1 text-xs text-muted-foreground/90">{p.summary}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <p className="mt-6 text-xs text-muted-foreground">
            SYNTHETIC DATASET · Nexora Technologies (fictional) · No password required
          </p>
        </div>
      </div>
    </div>
  );
}
