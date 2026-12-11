import { createFileRoute, Outlet } from "@tanstack/react-router";
import {
  ClipboardCheck,
  GitCompareArrows,
  Globe,
  Grid3x3,
  LayoutDashboard,
  LineChart,
  Network,
  TableProperties,
} from "lucide-react";
import { AppShell, type NavItem } from "@/components/app-shell";
import { HR_ADMIN } from "@/lib/skillverse-data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/hr")({ component: HrLayout });

function HrLayout() {
  const { submissions } = useStore();
  const pendingCount = submissions.filter((s) => s.status === "pending").length;

  const nav: NavItem[] = [
    { to: "/hr", label: "Workforce Overview", icon: LayoutDashboard, exact: true },
    { to: "/hr/transitions", label: "Skill Transitions", icon: GitCompareArrows },
    { to: "/hr/industry", label: "Industry Intelligence", icon: Globe },
    { to: "/hr/forecasting", label: "Predictive Planning", icon: LineChart },
    { to: "/hr/inventory", label: "Skills & Capabilities", icon: TableProperties },
    { to: "/hr/gaps", label: "Skill Gaps & Nudges", icon: Grid3x3 },
    { to: "/hr/validations", label: "Validation Queue", icon: ClipboardCheck, badge: pendingCount },
    { to: "/hr/framework", label: "Competency Mapping", icon: Network },
  ];

  return (
    <AppShell portal="HR Administration" audience="hr" nav={nav} user={HR_ADMIN}>
      <Outlet />
    </AppShell>
  );
}
