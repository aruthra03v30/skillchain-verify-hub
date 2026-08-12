import { createFileRoute, Outlet } from "@tanstack/react-router";
import {
  Award,
  Bot,
  BadgeCheck,
  Briefcase,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  ShieldCheck,
  Settings,
  Sparkles,
  Target,
  User,
} from "lucide-react";
import { DashboardLayout, type NavItem } from "@/components/layout/DashboardLayout";
import { requireRole } from "@/lib/route-guards";

const ITEMS: NavItem[] = [
  { to: "/student/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/student/profile", label: "Profile", icon: User },
  { to: "/student/skills", label: "Skills", icon: BadgeCheck },
  { to: "/student/skill-profile", label: "Skill Profile", icon: Sparkles },
  { to: "/student/skill-gap", label: "Skill Gap", icon: Target },
  { to: "/student/assistant", label: "Career Assistant", icon: Bot },
  { to: "/student/education", label: "Education", icon: GraduationCap },
  { to: "/student/projects", label: "Projects", icon: FolderGit2 },
  { to: "/student/internships", label: "Internships", icon: Briefcase },
  { to: "/student/credentials", label: "Credentials", icon: Award },
  { to: "/student/verification", label: "Verification", icon: ShieldCheck },
  { to: "/student/settings", label: "Settings", icon: Settings },
];

export const Route = createFileRoute("/student")({
  ssr: false,
  beforeLoad: () => requireRole("student"),
  component: () => (
    <DashboardLayout items={ITEMS} areaLabel="Student">
      <Outlet />
    </DashboardLayout>
  ),
});
