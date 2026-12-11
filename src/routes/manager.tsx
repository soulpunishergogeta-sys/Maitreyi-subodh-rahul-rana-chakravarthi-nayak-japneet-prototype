import { createFileRoute, Outlet } from "@tanstack/react-router";
import { LayoutDashboard } from "lucide-react";
import { AppShell, type NavItem } from "@/components/app-shell";
import { MANAGER_USER } from "@/lib/skillverse-data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/manager")({ component: ManagerLayout });

function ManagerLayout() {
  const { submissions } = useStore();
  const pending = submissions.filter((s) => s.status === "pending").length;

  const nav: NavItem[] = [
    { to: "/manager", label: "Team Overview", icon: LayoutDashboard, exact: true, badge: pending },
  ];

  return (
    <AppShell portal="Manager Portal" audience="manager" nav={nav} user={MANAGER_USER}>
      <Outlet />
    </AppShell>
  );
}
