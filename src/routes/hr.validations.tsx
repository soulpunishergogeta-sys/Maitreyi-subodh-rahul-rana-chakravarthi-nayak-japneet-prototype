import { createFileRoute } from "@tanstack/react-router";
import { Check, FileText, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeader, Panel, PanelTitle, Pill } from "@/components/sv";
import { pageHead } from "@/lib/head";
import { levelName } from "@/lib/skillverse-data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/hr/validations")({
  head: () =>
    pageHead(
      "Validation Queue",
      "Review evidence employees have submitted and verify their skills.",
    ),
  component: Validations,
});

function Validations() {
  const { submissions, decide } = useStore();
  const pending = submissions.filter((x) => x.status === "pending");
  const decided = submissions.filter((x) => x.status !== "pending");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Validation Queue"
        subtitle="Evidence submitted by employees, waiting for verification. Decisions update their Skills Passport immediately."
      />

      <Panel>
        <PanelTitle
          title="Awaiting review"
          hint={`${pending.length} submission${pending.length === 1 ? "" : "s"}`}
        />
        {pending.length === 0 ? (
          <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
            You're all caught up. New submissions will appear here.
          </p>
        ) : (
          <ul className="space-y-3">
            {pending.map((x) => (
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
                    <Pill>{x.category}</Pill>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {x.employee} · {x.role} · submitted {x.submitted}
                  </p>
                  <p className="mt-2 flex items-center gap-1.5 text-sm">
                    <FileText className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                    <span className="truncate">{x.evidence}</span>
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button
                    variant="outline"
                    aria-label={`Return ${x.skill} to ${x.employee}`}
                    onClick={() => {
                      decide(x.id, "returned");
                      toast("Returned to employee for more evidence");
                    }}
                  >
                    <Undo2 aria-hidden /> Return
                  </Button>
                  <Button
                    aria-label={`Verify ${x.skill} for ${x.employee}`}
                    onClick={() => {
                      decide(x.id, "approved");
                      toast.success(`${x.skill} verified for ${x.employee}`);
                    }}
                  >
                    <Check aria-hidden /> Verify
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {decided.length > 0 && (
        <Panel>
          <PanelTitle title="Recently decided" />
          <ul className="divide-y">
            {decided.map((x) => (
              <li
                key={x.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {x.skill} · {x.employee}
                  </p>
                  <p className="text-xs text-muted-foreground">Level {x.level}</p>
                </div>
                <Pill tone={x.status === "approved" ? "success" : "warning"}>
                  {x.status === "approved" ? "Verified" : "Returned"}
                </Pill>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
