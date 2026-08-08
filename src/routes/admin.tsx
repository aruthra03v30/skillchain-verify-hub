import { createFileRoute, Outlet } from "@tanstack/react-router";
import {
  Award,
  BarChart3,
  Building2,
  GraduationCap,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  UserSearch,
  Users,
} from "lucide-react";
import { DashboardLayout, type NavItem } from "@/components/layout/DashboardLayout";
import { requireRole } from "@/lib/route-guards";

const ITEMS: NavItem[] = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/students", label: "Students", icon: GraduationCap },
  { to: "/admin/issuers", label: "Issuers", icon: Building2 },
  { to: "/admin/recruiters", label: "Recruiters", icon: UserSearch },
  { to: "/admin/credentials", label: "Credentials", icon: Award },
  { to: "/admin/verification", label: "Verification", icon: ShieldCheck },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

export const Route = createFileRoute("/admin")({
  ssr: false,
  beforeLoad: () => requireRole("admin"),
  component: () => (
    <DashboardLayout items={ITEMS} areaLabel="Admin">
      <Outlet />
    </DashboardLayout>
  ),
});
