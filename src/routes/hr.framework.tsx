import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Plus, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LevelPips, PageHeader, Panel, PanelTitle, Pill } from "@/components/sv";
import { pageHead } from "@/lib/head";
import { FRAMEWORK, TAXONOMY } from "@/lib/skillverse-data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/hr/framework")({
  head: () =>
    pageHead(
      "Role Architecture & Capability Mapping",
      "All 20 Nexora Technologies roles (R01–R20) with Core & Preferred skill requirements and interactive Strategic Goal capability mapping.",
    ),
  component: Framework,
});

const BUS = ["All", ...Array.from(new Set(FRAMEWORK.map((r) => r.family)))];

function Framework() {
  const { competencyMap, addSkillToCompetency, addCompetencyRow } = useStore();
  const [selectedComp, setSelectedComp] = useState(
    competencyMap[0]?.competency ?? "SG01: Revenue Growth",
  );
  const [skillToAdd, setSkillToAdd] = useState(TAXONOMY[0]?.name ?? "Python");
  const [newComp, setNewComp] = useState("");
  const [newCap, setNewCap] = useState("");
  const [buFilter, setBuFilter] = useState("All");
  const [query, setQuery] = useState("");

  const handleLinkSkill = () => {
    if (!skillToAdd.trim()) return;
    addSkillToCompetency(selectedComp, skillToAdd);
    toast.success(`Mapped "${skillToAdd}" to ${selectedComp}`);
  };

  const handleCreateMapping = () => {
    if (!newComp.trim() || !newCap.trim()) {
      toast.error("Enter both a strategic goal/competency and target capability");
      return;
    }
    addCompetencyRow({
      competency: newComp.trim(),
      capability: newCap.trim(),
      skills: [skillToAdd],
    });
    setSelectedComp(newComp.trim());
    setNewComp("");
    setNewCap("");
    toast.success("New Strategic Capability mapping created");
  };

  const term = query.trim().toLowerCase();
  const visibleRoles = FRAMEWORK.filter(
    (r) =>
      (buFilter === "All" || r.family === buFilter) &&
      (!term ||
        r.role.toLowerCase().includes(term) ||
        r.roleId.toLowerCase().includes(term) ||
        r.skills.some(([name]) => name.toLowerCase().includes(term))),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Role Architecture & Capability Mapping"
        subtitle="Connect 45 Nexora Skills → 6 Strategic Goals (SG01–SG06) → All 20 Job Roles (R01–R20) with 135 Core & Preferred proficiency benchmarks."
      />

      <Panel>
        <PanelTitle
          title="Interactive Skill → Strategic Goal → Capability Mapper"
          hint="Map skills to SG01–SG06 strategic themes or define a new capability link"
        />
        <div className="mb-5 grid gap-4 rounded-xl border bg-muted/30 p-4 lg:grid-cols-2">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-foreground">
              Map a skill to an existing strategic capability
            </p>
            <div className="flex flex-wrap gap-2">
              <select
                aria-label="Choose strategic goal"
                value={selectedComp}
                onChange={(e) => setSelectedComp(e.target.value)}
                className="h-9 flex-1 rounded-md border border-input bg-card px-3 text-sm"
              >
                {competencyMap.map((m) => (
                  <option key={m.competency} value={m.competency}>
                    {m.competency}
                  </option>
                ))}
              </select>
              <select
                aria-label="Choose skill"
                value={skillToAdd}
                onChange={(e) => setSkillToAdd(e.target.value)}
                className="h-9 flex-1 rounded-md border border-input bg-card px-3 text-sm"
              >
                {TAXONOMY.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>
              <Button size="sm" onClick={handleLinkSkill}>
                <Plus className="size-3.5" aria-hidden /> Link Skill
              </Button>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-foreground">
              Create new Goal → Organisational Capability mapping
            </p>
            <div className="flex flex-wrap gap-2">
              <Input
                placeholder="Goal / Competency"
                value={newComp}
                onChange={(e) => setNewComp(e.target.value)}
                className="h-9 flex-1 bg-card"
              />
              <Input
                placeholder="Organisational capability"
                value={newCap}
                onChange={(e) => setNewCap(e.target.value)}
                className="h-9 flex-1 bg-card"
              />
              <Button size="sm" variant="outline" onClick={handleCreateMapping}>
                Add Mapping
              </Button>
            </div>
          </div>
        </div>

        <ul className="space-y-3">
          {competencyMap.map((m) => (
            <li
              key={m.competency}
              className="grid gap-3 rounded-xl border p-4 lg:grid-cols-[minmax(0,2fr)_auto_minmax(0,1fr)_auto_minmax(0,1.2fr)] lg:items-center"
            >
              <div className="flex flex-wrap gap-1.5">
                {m.skills.map((s) => (
                  <Pill key={s} tone="electric">
                    {s}
                  </Pill>
                ))}
              </div>
              <ArrowRight className="hidden size-4 text-muted-foreground lg:block" aria-hidden />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Strategic Theme
                </p>
                <p className="text-sm font-semibold">{m.competency}</p>
              </div>
              <ArrowRight className="hidden size-4 text-muted-foreground lg:block" aria-hidden />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Strategic Goal
                </p>
                <p className="text-sm font-semibold">{m.capability}</p>
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      {/* Role Architecture Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold tracking-tight">
            Nexora Role Architecture ({visibleRoles.length} of {FRAMEWORK.length} roles)
          </h2>
          <p className="text-xs text-muted-foreground">
            Core requirements carry 2x weight; Preferred requirements carry 1x weight in Role Fit
            scoring
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              aria-label="Filter roles"
              placeholder="Search roles or skills"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-card pl-9 sm:w-56"
            />
          </div>
          <select
            aria-label="Filter by Business Unit"
            value={buFilter}
            onChange={(e) => setBuFilter(e.target.value)}
            className="h-9 rounded-md border border-input bg-card px-3 text-sm"
          >
            {BUS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {visibleRoles.map((r) => (
          <Panel key={r.roleId}>
            <PanelTitle
              title={`${r.roleId} · ${r.role}`}
              hint={`${r.family} · ${r.jobFamily} · ${r.level}`}
              action={
                <div className="flex items-center gap-1.5">
                  {r.emerging ? <Pill tone="electric">Emerging</Pill> : null}
                  <Pill tone="primary">{r.holders} FTE</Pill>
                </div>
              }
            />
            <ul className="space-y-2">
              {r.skills.map(([name, level, importance]) => (
                <li
                  key={name}
                  className="grid grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center gap-2.5 text-sm"
                >
                  <span className="truncate">{name}</span>
                  <span
                    className={
                      importance === "Core"
                        ? "rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary"
                        : "rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
                    }
                  >
                    {importance}
                  </span>
                  <LevelPips level={level} />
                  <span className="w-6 text-right font-mono text-xs tabular-nums text-muted-foreground">
                    L{level}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        ))}
      </div>
    </div>
  );
}
