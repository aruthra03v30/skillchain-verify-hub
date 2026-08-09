import { createFileRoute, Outlet } from "@tanstack/react-router";
import {
  Award,
  FilePlus2,
  Briefcase,
  Building2,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import { DashboardLayout, type NavItem } from "@/components/layout/DashboardLayout";
import { requireRole } from "@/lib/route-guards";

const ITEMS: NavItem[] = [
  { to: "/issuer/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/issuer/profile", label: "Organisation", icon: Building2 },
  { to: "/issuer/students", label: "Students", icon: Users },
  { to: "/issuer/credentials", label: "Credentials", icon: Award },
  { to: "/issuer/issue", label: "Issue credential", icon: FilePlus2 },
  { to: "/issuer/internships", label: "Internships", icon: Briefcase },
  { to: "/issuer/verification", label: "Verification", icon: ShieldCheck },
  { to: "/issuer/settings", label: "Settings", icon: Settings },
];

export const Route = createFileRoute("/issuer")({
  ssr: false,
  beforeLoad: () => requireRole("issuer"),
  component: () => (
    <DashboardLayout items={ITEMS} areaLabel="Issuer">
      <Outlet />
    </DashboardLayout>
  ),
});
