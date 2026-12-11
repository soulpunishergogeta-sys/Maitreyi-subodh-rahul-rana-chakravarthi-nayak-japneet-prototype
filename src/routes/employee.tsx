import { createFileRoute, Outlet } from "@tanstack/react-router";
import {
  BriefcaseBusiness,
  Coins,
  Compass,
  GitBranch,
  IdCard,
  LayoutDashboard,
  PencilLine,
  Trophy,
} from "lucide-react";
import { AppShell, type NavItem } from "@/components/app-shell";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/employee")({ component: EmployeeLayout });

function EmployeeLayout() {
  const { activeEmployee, vacancies, transitionInvitations } = useStore();
  const openCount = vacancies.filter((v) => v.status !== "Filled").length;
  const pendingInvites = transitionInvitations.filter(
    (inv) => inv.employeeId === activeEmployee.id && inv.status === "sent",
  ).length;

  const nav: NavItem[] = [
    { to: "/employee", label: "Home", icon: LayoutDashboard, exact: true },
    {
      to: "/employee/marketplace",
      label: "Internal Marketplace",
      icon: BriefcaseBusiness,
      badge: openCount,
    },
    {
      to: "/employee/transitions",
      label: "Skill Transitions",
      icon: Compass,
      ...(pendingInvites > 0 ? { badge: pendingInvites } : {}),
    },
    { to: "/employee/tree", label: "Skill Tree & Routes", icon: GitBranch },
    { to: "/employee/learning", label: "Career Quests", icon: Trophy },
    { to: "/employee/passport", label: "Skills Passport", icon: IdCard },
    { to: "/employee/update", label: "Update Skills", icon: PencilLine },
    { to: "/employee/rewards", label: "Token Wallet", icon: Coins },
  ];

  return (
    <AppShell
      portal="Employee Portal"
      audience="employee"
      nav={nav}
      user={activeEmployee}
      showTokenWallet
      showEmployeeSwitcher
    >
      <Outlet />
    </AppShell>
  );
}
