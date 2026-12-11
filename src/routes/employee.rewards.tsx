import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Coins,
  Gift,
  GraduationCap,
  HeartHandshake,
  Palmtree,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import { useState } from "react";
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
import { PageHeader, Panel, PanelTitle, Pill, StatCard } from "@/components/sv";
import { pageHead } from "@/lib/head";
import { TOKEN_REWARDS, type TokenReward } from "@/lib/skillverse-data";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/employee/rewards")({
  head: () =>
    pageHead(
      "SkillVerse Token Wallet",
      "Earn SkillVerse Tokens (SVT) through verified skills and Career Quests, and redeem them for paid leave days and career perks.",
    ),
  component: RewardsWallet,
});

const CATEGORY_ICON: Record<TokenReward["category"], typeof Palmtree> = {
  "Time Off & Leave": Palmtree,
  "Learning & Growth": GraduationCap,
  "Wellness & Perks": Gift,
  Impact: HeartHandshake,
};

function RewardsWallet() {
  const { activeEmployee, tokens, tokenLedger, redeemReward } = useStore();
  const [cat, setCat] = useState<"All" | TokenReward["category"]>("All");
  const [selected, setSelected] = useState<TokenReward | null>(null);
  const [leaveDate, setLeaveDate] = useState("2026-12-18");

  const earnedTotal = tokenLedger.filter((t) => t.amount > 0).reduce((acc, t) => acc + t.amount, 0);
  const spentTotal = tokenLedger
    .filter((t) => t.amount < 0)
    .reduce((acc, t) => acc + Math.abs(t.amount), 0);
  const leaveRedeemed = tokenLedger.filter((t) => t.category === "Leave Redeemed").length;

  const visibleRewards =
    cat === "All" ? TOKEN_REWARDS : TOKEN_REWARDS.filter((r) => r.category === cat);

  const confirmRedeem = () => {
    if (!selected) return;
    const res = redeemReward(selected.id, selected.requiresDate ? leaveDate : undefined);
    if (res.ok) {
      toast.success(res.message);
      setSelected(null);
    } else {
      toast.error(res.message);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="SkillVerse Token Wallet & Perks"
        subtitle="Earn SkillVerse Tokens (SVT) from verified skills, assessments, and Career Quests — redeem them for paid recharge leaves, coaching, or certification vouchers."
      >
        <Button asChild variant="outline">
          <Link to="/employee/learning">
            <Trophy className="size-4" aria-hidden /> Earn via Quests
          </Link>
        </Button>
      </PageHeader>

      <section className="bg-hero rounded-3xl p-6 text-navy-foreground shadow-soft sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-navy-foreground/70">
              Available Digital Currency Balance
            </p>
            <div className="mt-2 flex items-baseline gap-3">
              <span className="font-mono text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
                {tokens.toLocaleString("en-IN")}
              </span>
              <span className="text-lg font-medium text-navy-foreground/80">SVT</span>
            </div>
            <p className="mt-2 max-w-xl text-sm text-navy-foreground/75">
              Tokens reward verified skill growth — never unverified self-declarations. Verify
              skills (+120 SVT), complete quest milestones (+60 to +120 SVT), or finish Career
              Quests (+300 SVT).
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 rounded-2xl border border-navy-foreground/15 bg-navy-foreground/8 p-4 text-center backdrop-blur-sm lg:w-96">
            <div>
              <p className="text-[11px] text-navy-foreground/70">Total Earned</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums">
                {earnedTotal.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="border-x border-navy-foreground/15">
              <p className="text-[11px] text-navy-foreground/70">Redeemed</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums">
                {spentTotal.toLocaleString("en-IN")}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-navy-foreground/70">Leaves Booked</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums">{leaveRedeemed}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={ShieldCheck}
          label="Skill Verified"
          value="+120 SVT"
          hint="Manager or assessment sign-off"
          tone="success"
        />
        <StatCard
          icon={Trophy}
          label="Career Quest Done"
          value="+300 SVT"
          hint="Full assessed pathway"
          tone="primary"
        />
        <StatCard
          icon={Palmtree}
          label="Half-Day Friday Off"
          value="250 SVT"
          hint="Instant calendar sync"
          tone="electric"
        />
        <StatCard
          icon={Calendar}
          label="1 Paid Leave Day"
          value="450 SVT"
          hint="Extra paid recharge day"
          tone="warning"
        />
      </div>

      <Panel>
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold tracking-tight">
              Redeem Tokens for Leaves & Perks
            </h2>
            <p className="text-sm text-muted-foreground">
              Choose paid time off, exam vouchers, coaching, or workspace credits.
            </p>
          </div>
          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Filter rewards by category"
          >
            {(
              [
                "All",
                "Time Off & Leave",
                "Learning & Growth",
                "Wellness & Perks",
                "Impact",
              ] as const
            ).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap",
                  cat === c
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {visibleRewards.map((reward) => {
            const Icon = CATEGORY_ICON[reward.category];
            const canAfford = tokens >= reward.cost;
            return (
              <div
                key={reward.id}
                className="flex flex-col justify-between rounded-2xl border bg-card p-5 transition-colors hover:border-electric/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-electric">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span className="font-mono text-base font-semibold tabular-nums text-foreground">
                      {reward.cost} SVT
                    </span>
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">{reward.category}</p>
                  <h3 className="mt-1 font-semibold leading-snug">{reward.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {reward.description}
                  </p>
                </div>

                <div className="mt-4 space-y-3 border-t pt-3">
                  <p className="text-[11px] text-muted-foreground">{reward.policyNote}</p>
                  <Button
                    className="w-full"
                    size="sm"
                    variant={canAfford ? "default" : "outline"}
                    disabled={!canAfford}
                    onClick={() => setSelected(reward)}
                  >
                    {canAfford ? (
                      <>
                        <Coins className="size-3.5" aria-hidden /> Redeem {reward.cost} SVT
                      </>
                    ) : (
                      `Need ${reward.cost - tokens} more SVT`
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel>
        <PanelTitle
          title="Token Transaction Ledger"
          hint="Complete history of earned SVT tokens and redeemed leaves or perks"
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="border-b bg-muted/40">
              <tr>
                <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">
                  Date
                </th>
                <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">
                  Activity
                </th>
                <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">
                  Category
                </th>
                <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">
                  Status
                </th>
                <th className="px-4 py-2.5 text-right text-xs font-medium text-muted-foreground">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y text-sm">
              {tokenLedger.map((tx) => {
                const earned = tx.amount > 0;
                return (
                  <tr key={tx.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {tx.date}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{tx.title}</p>
                      <p className="text-xs text-muted-foreground">{tx.detail}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{tx.category}</td>
                    <td className="px-4 py-3">
                      <Pill tone={tx.status === "Completed" ? "success" : "electric"}>
                        {tx.status}
                      </Pill>
                    </td>
                    <td
                      className={cn(
                        "px-4 py-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap",
                        earned ? "text-success" : "text-foreground",
                      )}
                    >
                      <span className="inline-flex items-center gap-1">
                        {earned ? (
                          <ArrowDownLeft className="size-3.5" aria-hidden />
                        ) : (
                          <ArrowUpRight className="size-3.5 text-muted-foreground" aria-hidden />
                        )}
                        {earned ? `+${tx.amount}` : tx.amount} SVT
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <Dialog open={selected !== null} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm redemption: {selected?.title}</DialogTitle>
            <DialogDescription>
              This will deduct{" "}
              <span className="font-mono font-semibold text-foreground">{selected?.cost} SVT</span>{" "}
              from your balance of{" "}
              <span className="font-mono font-semibold text-foreground">
                {tokens.toLocaleString("en-IN")} SVT
              </span>
              .
            </DialogDescription>
          </DialogHeader>
          {selected?.requiresDate ? (
            <div className="space-y-2">
              <Label htmlFor="leave-date">Select preferred leave date</Label>
              <Input
                id="leave-date"
                type="date"
                value={leaveDate}
                onChange={(e) => setLeaveDate(e.target.value)}
                min="2026-12-12"
              />
              <p className="text-xs text-muted-foreground">
                Your manager ({activeEmployee.manager}) will be notified automatically once
                confirmed.
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">{selected?.policyNote}</p>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelected(null)}>
              Cancel
            </Button>
            <Button onClick={confirmRedeem}>
              <CheckCircle2 className="size-4" aria-hidden /> Confirm & Redeem
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
