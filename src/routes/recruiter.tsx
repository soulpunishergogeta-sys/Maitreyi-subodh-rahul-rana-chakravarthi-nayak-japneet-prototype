import { createFileRoute, Outlet } from "@tanstack/react-router";
import { BriefcaseBusiness } from "lucide-react";
import { AppShell, type NavItem } from "@/components/app-shell";
import { RECRUITER_USER } from "@/lib/skillverse-data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/recruiter")({ component: RecruiterLayout });

function RecruiterLayout() {
  const { applications } = useStore();

  const nav: NavItem[] = [
    {
      to: "/recruiter",
      label: "Internal Recruiting",
      icon: BriefcaseBusiness,
      exact: true,
      badge: applications.length,
    },
  ];

  return (
    <AppShell portal="Internal Recruiter" audience="recruiter" nav={nav} user={RECRUITER_USER}>
      <Outlet />
    </AppShell>
  );
}
