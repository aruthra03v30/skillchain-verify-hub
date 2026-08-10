import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { ProfileSkill } from "@/lib/skills/matching";

type SkillRow = {
  id: string;
  skill_name: string;
  category: string | null;
  verification_status: string;
  source: string;
  confidence: number | null;
  verified_at: string | null;
  credential_id: string | null;
  credentials: {
    id: string;
    title: string;
    status: string;
    on_chain_confirmed: boolean;
    issuers: { organization_name: string } | null;
  } | null;
};

const SKILL_SELECT =
  "id, skill_name, category, verification_status, source, confidence, verified_at, credential_id, credentials(id, title, status, on_chain_confirmed, issuers(organization_name))";

export function toProfileSkills(rows: SkillRow[]): ProfileSkill[] {
  return rows.map((r) => {
    const cred = r.credentials;
    // Anti-fraud: verified ONLY when the linked credential is confirmed on-chain.
    const verified = Boolean(cred?.on_chain_confirmed && cred?.status === "valid");
    return {
      id: r.id,
      name: r.skill_name,
      category: r.category ?? "Other",
      verified,
      confidence: r.confidence,
      source: r.source,
      credentialId: verified ? (cred?.id ?? null) : null,
      credentialTitle: verified ? (cred?.title ?? null) : null,
      issuerName: verified ? (cred?.issuers?.organization_name ?? null) : null,
      verifiedAt: verified ? r.verified_at : null,
    };
  });
}

export function useProfileSkills(studentId: string | undefined) {
  return useQuery({
    queryKey: ["profile-skills", studentId],
    enabled: !!studentId,
    queryFn: async (): Promise<ProfileSkill[]> => {
      const { data, error } = await supabase
        .from("skills")
        .select(SKILL_SELECT)
        .eq("student_id", studentId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return toProfileSkills((data ?? []) as unknown as SkillRow[]);
    },
  });
}

export function useCandidateSkills(studentIds: string[]) {
  const key = [...studentIds].sort().join(",");
  return useQuery({
    queryKey: ["candidate-skills", key],
    enabled: studentIds.length > 0,
    queryFn: async (): Promise<Record<string, ProfileSkill[]>> => {
      const { data, error } = await supabase
        .from("skills")
        .select(`student_id, ${SKILL_SELECT}`)
        .in("student_id", studentIds);
      if (error) throw error;
      const grouped: Record<string, ProfileSkill[]> = {};
      for (const row of (data ?? []) as unknown as Array<SkillRow & { student_id: string }>) {
        const list = grouped[row.student_id] ?? (grouped[row.student_id] = []);
        list.push(...toProfileSkills([row]));
      }
      return grouped;
    },
  });
}

export type OpportunityRow = {
  id: string;
  recruiter_id: string;
  title: string;
  company: string;
  location: string | null;
  work_type: string;
  opportunity_type: string;
  experience_level: string;
  description: string | null;
  application_url: string | null;
  posted_date: string;
  deadline: string | null;
  is_open: boolean;
  job_required_skills: Array<{ id: string; skill_name: string; category: string | null }>;
  job_preferred_skills: Array<{ id: string; skill_name: string; category: string | null }>;
};

const OPP_SELECT =
  "*, job_required_skills(id, skill_name, category), job_preferred_skills(id, skill_name, category)";

export function useOpenOpportunities() {
  return useQuery({
    queryKey: ["open-opportunities"],
    queryFn: async (): Promise<OpportunityRow[]> => {
      const { data, error } = await supabase
        .from("job_opportunities")
        .select(OPP_SELECT)
        .eq("is_open", true)
        .order("posted_date", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as OpportunityRow[];
    },
  });
}

export function useRecruiterOpportunities(recruiterId: string | undefined) {
  return useQuery({
    queryKey: ["recruiter-opportunities", recruiterId],
    enabled: !!recruiterId,
    queryFn: async (): Promise<OpportunityRow[]> => {
      const { data, error } = await supabase
        .from("job_opportunities")
        .select(OPP_SELECT)
        .eq("recruiter_id", recruiterId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as OpportunityRow[];
    },
  });
}

export function useCareerGoal(studentId: string | undefined) {
  return useQuery({
    queryKey: ["career-goal", studentId],
    enabled: !!studentId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("career_goals")
        .select("*")
        .eq("student_id", studentId!)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useStudentApplications(studentId: string | undefined) {
  return useQuery({
    queryKey: ["student-applications", studentId],
    enabled: !!studentId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("job_applications")
        .select("*")
        .eq("student_id", studentId!);
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useApplicants(recruiterId: string | undefined) {
  return useQuery({
    queryKey: ["applicants", recruiterId],
    enabled: !!recruiterId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("job_applications")
        .select(
          "*, job_opportunities!inner(id, title, company, recruiter_id), students(id, institution, degree, graduation_year, profiles(full_name, location))",
        )
        .eq("job_opportunities.recruiter_id", recruiterId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}
