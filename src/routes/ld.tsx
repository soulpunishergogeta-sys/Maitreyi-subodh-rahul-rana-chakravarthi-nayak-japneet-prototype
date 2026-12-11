import { createFileRoute, Outlet } from "@tanstack/react-router";
import { LayoutDashboard, Trophy } from "lucide-react";
import { AppShell, type NavItem } from "@/components/app-shell";
import { LD_ADMIN } from "@/lib/skillverse-data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/ld")({ component: LdLayout });

function LdLayout() {
  const { quests } = useStore();
  const actionCount = quests.filter(
    (q) => q.status === "pending_approval" || q.status === "awaiting_assessment",
  ).length;

  const nav: NavItem[] = [
    { to: "/ld", label: "L&D Analytics", icon: LayoutDashboard, exact: true },
    { to: "/ld/quests", label: "Quests & Catalogue", icon: Trophy, badge: actionCount },
  ];

  return (
    <AppShell portal="L&D Administration" audience="ld" nav={nav} user={LD_ADMIN}>
      <Outlet />
    </AppShell>
  );
}
