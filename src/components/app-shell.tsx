import { Link, type LinkProps } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  Bell,
  CheckCheck,
  Coins,
  RotateCcw,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { NEXORA_EMPLOYEES, NEXORA_META } from "@/lib/skillverse-data";
import { useStore, type AppNotification } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Logo, type Tone } from "./sv";

export interface NavItem {
  to: NonNullable<LinkProps["to"]>;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  badge?: string | number;
}

interface LegacyNote {
  title: string;
  detail: string;
  tone: string;
}

const DOT: Record<string, string> = {
  warning: "bg-warning",
  success: "bg-success",
  info: "bg-electric",
};

export function AppShell({
  portal,
  audience,
  nav,
  user,
  notifications: legacyNotifications,
  showTokenWallet = false,
  showEmployeeSwitcher = false,
  children,
}: {
  portal: string;
  audience?: AppNotification["audience"];
  nav: NavItem[];
  user: { name: string; initials: string; role: string };
  notifications?: readonly LegacyNote[];
  showTokenWallet?: boolean;
  showEmployeeSwitcher?: boolean;
  children: ReactNode;
  tone?: Tone;
}) {
  const {
    activeEmployeeId,
    setActiveEmployeeId,
    notifications: storeNotes,
    markNotificationRead,
    markAllRead,
    tokens,
    resetDemo,
  } = useStore();

  const items: AppNotification[] = audience
    ? storeNotes.filter((n) => n.audience === audience)
    : (legacyNotifications ?? []).map((n, idx) => ({
        id: `legacy-${idx}`,
        audience: "employee",
        category: "nudge",
        title: n.title,
        detail: n.detail,
        tone: (n.tone === "warning" || n.tone === "success"
          ? n.tone
          : "info") as AppNotification["tone"],
        date: "Today",
        read: false,
      }));

  const unreadCount = items.filter((n) => !n.read).length;

  const links = (mobile: boolean) =>
    nav.map((item) => (
      <Link
        key={item.label}
        to={item.to}
        activeOptions={{ exact: item.exact ?? false }}
        className={cn(
          "flex items-center justify-between gap-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap",
          mobile
            ? "shrink-0 px-3 py-1.5 text-muted-foreground hover:text-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground"
            : "px-3 py-2.5 text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground data-[status=active]:bg-sidebar-accent data-[status=active]:text-sidebar-accent-foreground",
        )}
      >
        <span className="flex items-center gap-3 min-w-0">
          <item.icon className="size-4 shrink-0" aria-hidden />
          <span className="truncate">{item.label}</span>
        </span>
        {item.badge !== undefined && Number(item.badge) > 0 ? (
          <span className="ml-1 shrink-0 rounded-full bg-electric/20 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-sidebar-foreground">
            {item.badge}
          </span>
        ) : null}
      </Link>
    ));

  return (
    <div className="min-h-screen bg-background bg-page">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-sidebar px-4 py-5 text-sidebar-foreground lg:flex">
        <Link to="/" className="px-2">
          <Logo onDark />
        </Link>
        <p className="mt-7 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-sidebar-foreground/50">
          {portal}
        </p>
        <nav className="mt-2 flex flex-col gap-1 overflow-y-auto" aria-label={portal}>
          {links(false)}
        </nav>
        <div className="mt-auto space-y-2.5 pt-4">
          {showTokenWallet ? (
            <Link
              to="/employee/rewards"
              className="flex items-center justify-between rounded-xl border border-sidebar-border bg-sidebar-accent/50 px-3 py-2.5 transition-colors hover:bg-sidebar-accent"
            >
              <span className="flex items-center gap-2 text-xs text-sidebar-foreground/80">
                <Coins className="size-4 text-warning" aria-hidden />
                Token Wallet
              </span>
              <span className="font-mono text-sm font-semibold tabular-nums text-sidebar-foreground">
                {tokens.toLocaleString("en-IN")} SVT
              </span>
            </Link>
          ) : null}
          <div className="rounded-xl border border-sidebar-border bg-sidebar-accent/40 p-3">
            <div className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-xs font-semibold text-sidebar-primary-foreground">
                {user.initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{user.name}</p>
                <p className="truncate text-xs text-sidebar-foreground/60">{user.role}</p>
              </div>
            </div>
            {showEmployeeSwitcher ? (
              <div className="mt-2.5">
                <label
                  htmlFor="sidebar-emp-switch"
                  className="mb-1 flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-sidebar-foreground/60"
                >
                  <Users className="size-3" aria-hidden /> Switch Nexora Profile (20)
                </label>
                <select
                  id="sidebar-emp-switch"
                  value={activeEmployeeId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setActiveEmployeeId(nextId);
                    const picked = NEXORA_EMPLOYEES.find((x) => x.employeeId === nextId);
                    if (picked)
                      toast.success(`Switched profile to ${picked.fullName} (${picked.jobTitle})`);
                  }}
                  className="h-8 w-full rounded-lg border border-sidebar-border bg-sidebar px-2 text-xs text-sidebar-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {NEXORA_EMPLOYEES.map((e) => (
                    <option key={e.employeeId} value={e.employeeId}>
                      {e.employeeId} · {e.fullName} ({e.jobTitle})
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
            <div className="mt-3 flex gap-1.5">
              <Link
                to="/"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-sidebar-border px-2.5 py-1.5 text-xs font-medium text-sidebar-foreground/85 transition-colors hover:bg-sidebar-accent whitespace-nowrap"
              >
                <ArrowLeftRight className="size-3.5" aria-hidden /> Switch role
              </Link>
              <button
                type="button"
                title="Reset Nexora dataset"
                aria-label="Reset demo data"
                onClick={() => {
                  resetDemo();
                  toast.success("Nexora Technologies dataset reset to initial state");
                }}
                className="flex items-center justify-center rounded-lg border border-sidebar-border px-2 py-1.5 text-xs text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
              >
                <RotateCcw className="size-3.5" aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="no-print sticky top-0 z-20 border-b bg-background/85 backdrop-blur-md">
          <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <Link to="/" className="lg:hidden">
              <Logo />
            </Link>
            <div className="hidden items-center gap-2 text-sm text-muted-foreground lg:flex">
              <span className="font-medium text-foreground">{portal}</span>
              <span aria-hidden>·</span>
              <span className="text-xs">
                {NEXORA_META.organisation} · As of {NEXORA_META.asOfDate}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {showEmployeeSwitcher ? (
                <select
                  aria-label="Switch active Nexora employee"
                  value={activeEmployeeId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setActiveEmployeeId(nextId);
                    const picked = NEXORA_EMPLOYEES.find((x) => x.employeeId === nextId);
                    if (picked) toast.success(`Switched to ${picked.fullName}`);
                  }}
                  className="h-8 max-w-44 rounded-lg border bg-card px-2 text-xs font-medium text-foreground lg:hidden"
                >
                  {NEXORA_EMPLOYEES.map((e) => (
                    <option key={e.employeeId} value={e.employeeId}>
                      {e.fullName}
                    </option>
                  ))}
                </select>
              ) : null}
              {showTokenWallet ? (
                <Link
                  to="/employee/rewards"
                  className="inline-flex items-center gap-1.5 rounded-lg border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-electric/50 whitespace-nowrap"
                >
                  <Coins className="size-3.5 text-warning" aria-hidden />
                  <span className="font-mono font-semibold tabular-nums">
                    {tokens.toLocaleString("en-IN")}
                  </span>
                  <span className="text-muted-foreground">SVT</span>
                </Link>
              ) : null}
              <Popover>
                <PopoverTrigger
                  aria-label="Notifications"
                  className="relative flex size-9 items-center justify-center rounded-lg border bg-card text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Bell className="size-4" aria-hidden />
                  {unreadCount > 0 ? (
                    <span className="absolute -right-1 -top-1 flex min-w-4 items-center justify-center rounded-full bg-electric px-1 text-[10px] font-semibold tabular-nums text-primary-foreground">
                      {unreadCount}
                    </span>
                  ) : null}
                </PopoverTrigger>
                <PopoverContent align="end" className="w-96 p-0">
                  <div className="flex items-center justify-between border-b px-4 py-3">
                    <p className="text-sm font-semibold">Notifications & Nudges</p>
                    {audience && unreadCount > 0 ? (
                      <button
                        type="button"
                        onClick={() => markAllRead(audience)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                      >
                        <CheckCheck className="size-3.5" aria-hidden /> Mark all read
                      </button>
                    ) : null}
                  </div>
                  {items.length === 0 ? (
                    <p className="p-6 text-center text-xs text-muted-foreground">
                      No notifications yet.
                    </p>
                  ) : (
                    <ul className="max-h-96 divide-y overflow-y-auto">
                      {items.map((n) => (
                        <li
                          key={n.id}
                          className={cn(
                            "px-4 py-3 transition-colors",
                            !n.read ? "bg-accent/40" : "bg-card",
                          )}
                        >
                          <div className="flex gap-3">
                            <span
                              className={cn(
                                "mt-1.5 size-2 shrink-0 rounded-full",
                                DOT[n.tone] ?? "bg-electric",
                              )}
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium leading-snug">{n.title}</p>
                              <p className="mt-0.5 text-xs text-muted-foreground">{n.detail}</p>
                              <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                                <span>{n.date}</span>
                                <div className="flex items-center gap-3">
                                  {n.linkTo ? (
                                    <Link
                                      to={n.linkTo as NonNullable<LinkProps["to"]>}
                                      onClick={() => markNotificationRead(n.id)}
                                      className="font-medium text-primary hover:underline"
                                    >
                                      Open
                                    </Link>
                                  ) : null}
                                  {!n.read ? (
                                    <button
                                      type="button"
                                      onClick={() => markNotificationRead(n.id)}
                                      className="hover:text-foreground"
                                    >
                                      Dismiss
                                    </button>
                                  ) : null}
                                </div>
                              </div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </PopoverContent>
              </Popover>
              <Link
                to="/"
                className="flex items-center gap-1.5 rounded-lg border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground lg:hidden whitespace-nowrap"
              >
                <ArrowLeftRight className="size-3.5" aria-hidden /> Roles
              </Link>
            </div>
          </div>
          <nav
            className="flex gap-1 overflow-x-auto px-3 pb-2 lg:hidden"
            aria-label={`${portal} sections`}
          >
            {links(true)}
          </nav>
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
