import { createFileRoute, Outlet } from "@tanstack/react-router";
import { LayoutDashboard, Search, Settings, ShieldCheck, Sparkles, Users } from "lucide-react";
import { DashboardLayout, type NavItem } from "@/components/layout/DashboardLayout";
import { requireRole } from "@/lib/route-guards";

const ITEMS: NavItem[] = [
  { to: "/recruiter/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/recruiter/search", label: "Search", icon: Search },
  { to: "/recruiter/students", label: "Candidates", icon: Users },
  { to: "/recruiter/verify", label: "Verify", icon: ShieldCheck },
  { to: "/recruiter/job-matching", label: "Job matching", icon: Sparkles },
  { to: "/recruiter/settings", label: "Settings", icon: Settings },
];

export const Route = createFileRoute("/recruiter")({
  ssr: false,
  beforeLoad: () => requireRole("recruiter"),
  component: () => (
    <DashboardLayout items={ITEMS} areaLabel="Recruiter">
      <Outlet />
    </DashboardLayout>
  ),
});
