import { createFileRoute } from "@tanstack/react-router";
import { BellRing, Coins, Send } from "lucide-react";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader, Panel, PanelTitle } from "@/components/sv";
import { pageHead } from "@/lib/head";
import {
  DEMAND_SUPPLY,
  GAP_ACTIONS,
  HEATMAP,
  HEATMAP_SKILLS,
  NEXORA_EMPLOYEES,
  TAXONOMY,
} from "@/lib/skillverse-data";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/hr/gaps")({
  head: () =>
    pageHead(
      "Skill Gap Analysis & Upskilling Nudges",
      "Identify Nexora Technologies capability shortfalls across 7 Business Units and dispatch personalised upskilling nudges with Skill Route links and SVT token incentives.",
    ),
  component: Gaps,
});

const CELL = [
  { label: "On target", cls: "bg-success/15 text-success" },
  { label: "Minor gap", cls: "bg-warning/15 text-warning-foreground" },
  { label: "Significant gap", cls: "bg-warning/45 text-warning-foreground" },
  { label: "Critical gap", cls: "bg-destructive/20 text-destructive" },
];

const tick = { fontSize: 11, fill: "var(--muted-foreground)" };

function Gaps() {
  const { activeEmployee, sendNudge } = useStore();
  const [sent, setSent] = useState<string[]>([]);
  const [recipientName, setRecipientName] = useState(activeEmployee.name);
  const [nudgeSkill, setNudgeSkill] = useState("Retrieval-Augmented Generation (RAG)");
  const [nudgeBonus, setNudgeBonus] = useState(120);
  const [nudgeMessage, setNudgeMessage] = useState(
    "Priority SG01 capability for FY27 AI delivery. Follow your personalised Nexora Transferable Skill Route to unlock ML / GenAI Engineer & AI Solutions Architect openings.",
  );

  const handleCustomNudge = () => {
    if (!nudgeMessage.trim()) {
      toast.error("Write a short nudge message");
      return;
    }
    sendNudge({
      recipientName,
      fromRole: "HR Admin",
      skillName: nudgeSkill,
      message: nudgeMessage.trim(),
      tokenBonus: nudgeBonus,
    });
    toast.success(
      `Upskilling nudge sent to ${recipientName} for ${nudgeSkill} (+${nudgeBonus} SVT incentive)`,
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skill Gap Analysis & Upskilling Nudges"
        subtitle="Spot H3 shortfalls across Nexora's 7 Business Units and nudge employees onto Transferable Skill Routes with SkillVerse Token incentives."
      />

      <Panel>
        <PanelTitle
          title="Business Unit Gap Heatmap"
          hint="6 strategic frontier skills mapped across Nexora's 7 Business Units (7,508 FTE)"
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-separate border-spacing-1.5">
            <thead>
              <tr>
                <th className="w-48 text-left text-xs font-medium text-muted-foreground">
                  Business Unit
                </th>
                {HEATMAP_SKILLS.map((s) => (
                  <th key={s} className="text-xs font-medium text-muted-foreground">
                    {s}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {HEATMAP.map((row) => (
                <tr key={row.dept}>
                  <th scope="row" className="text-left">
                    <p className="text-sm font-medium">{row.dept}</p>
                    <p className="text-xs font-normal text-muted-foreground">
                      {row.headcount.toLocaleString("en-IN")} FTE
                    </p>
                  </th>
                  {row.cells.map((v, i) => {
                    const c = CELL[v] ?? CELL[0];
                    return (
                      <td
                        key={HEATMAP_SKILLS[i] ?? i}
                        className={cn(
                          "h-12 rounded-lg text-center text-xs font-medium transition-transform hover:scale-[1.03]",
                          c?.cls,
                        )}
                      >
                        {c?.label}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {CELL.map((c) => (
            <span
              key={c.label}
              className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", c.cls)}
            >
              {c.label}
            </span>
          ))}
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <PanelTitle
            title="Org Skill Supply vs H3 Demand (Top 8 Critical Gaps)"
            hint="Current L3+ proficient FTE vs H3 (24–36m) required FTE from Skill_Gap_Org"
          />
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DEMAND_SUPPLY} margin={{ left: -12, right: 4, top: 8 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="skill"
                  tick={{ ...tick, fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                />
                <YAxis tick={tick} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: "var(--muted)" }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  name="L3+ FTE Today"
                  dataKey="supply"
                  fill="var(--electric)"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  name="H3 Required FTE"
                  dataKey="demand"
                  fill="var(--warning)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel>
          <PanelTitle
            title="Dispatch Live Upskilling Nudge"
            hint="Delivers directly to the Employee Notification Center with a 1-click Skill Route link"
          />
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <Label htmlFor="nudge-recipient">Target employee</Label>
                <select
                  id="nudge-recipient"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="mt-1.5 h-9 w-full rounded-md border border-input bg-card px-2.5 text-sm"
                >
                  {NEXORA_EMPLOYEES.map((emp) => (
                    <option key={emp.employeeId} value={emp.fullName}>
                      {emp.fullName} ({emp.employeeId})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="nudge-skill">Target skill to build</Label>
                <select
                  id="nudge-skill"
                  value={nudgeSkill}
                  onChange={(e) => setNudgeSkill(e.target.value)}
                  className="mt-1.5 h-9 w-full rounded-md border border-input bg-card px-2.5 text-sm"
                >
                  {TAXONOMY.map((t) => (
                    <option key={t.id} value={t.name}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="nudge-bonus">SVT bonus</Label>
                <Input
                  id="nudge-bonus"
                  type="number"
                  min={0}
                  max={500}
                  step={25}
                  value={nudgeBonus}
                  onChange={(e) => setNudgeBonus(Number(e.target.value) || 0)}
                  className="mt-1.5 bg-card font-mono"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="nudge-msg">Personalised nudge message</Label>
              <Textarea
                id="nudge-msg"
                value={nudgeMessage}
                onChange={(e) => setNudgeMessage(e.target.value)}
                className="mt-1.5 min-h-20 bg-card"
              />
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <Coins className="size-3.5 text-warning" aria-hidden /> Recipient: {recipientName}
              </span>
              <Button onClick={handleCustomNudge}>
                <Send className="size-3.5" aria-hidden /> Send Nudge Now
              </Button>
            </div>
          </div>
        </Panel>
      </div>

      <Panel>
        <PanelTitle
          title="Strategic Reskilling Campaigns (SG01–SG05)"
          hint="One-click nudges wired directly to the Employee portal notification feed"
        />
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {GAP_ACTIONS.map((a) => {
            const done = sent.includes(a.title);
            return (
              <li key={a.title} className="flex flex-col justify-between rounded-xl border p-4">
                <div>
                  <p className="font-medium text-sm">{a.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{a.detail}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Impact: <span className="font-medium text-foreground">{a.impact}</span> · Bonus:
                    +{a.tokenBonus} SVT
                  </p>
                </div>
                <Button
                  variant={done ? "ghost" : "outline"}
                  size="sm"
                  className="mt-4 w-full"
                  disabled={done}
                  onClick={() => {
                    setSent((s) => [...s, a.title]);
                    sendNudge({
                      recipientName: activeEmployee.name,
                      fromRole: "HR Admin",
                      skillName: a.targetSkill,
                      message: a.detail,
                      tokenBonus: a.tokenBonus,
                    });
                    toast.success(`Nudge delivered to ${activeEmployee.name} for ${a.targetSkill}`);
                  }}
                >
                  <BellRing className="size-3.5" aria-hidden />{" "}
                  {done ? "Nudge delivered" : "Send upskilling nudge"}
                </Button>
              </li>
            );
          })}
        </ul>
      </Panel>
    </div>
  );
}
