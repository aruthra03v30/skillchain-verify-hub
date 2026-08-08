import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export function useStudentRecord() {
  const { profile } = useAuth();
  return useQuery({
    queryKey: ["student-record", profile?.id],
    enabled: !!profile?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .eq("profile_id", profile!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useIssuerRecord() {
  const { profile } = useAuth();
  return useQuery({
    queryKey: ["issuer-record", profile?.id],
    enabled: !!profile?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("issuers")
        .select("*")
        .eq("profile_id", profile!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useRecruiterRecord() {
  const { profile } = useAuth();
  return useQuery({
    queryKey: ["recruiter-record", profile?.id],
    enabled: !!profile?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("recruiters")
        .select("*")
        .eq("profile_id", profile!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useSkills(studentId: string | undefined) {
  return useQuery({
    queryKey: ["skills", studentId],
    enabled: !!studentId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("skills")
        .select("*")
        .eq("student_id", studentId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useEducation(studentId: string | undefined) {
  return useQuery({
    queryKey: ["education", studentId],
    enabled: !!studentId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("education")
        .select("*")
        .eq("student_id", studentId!)
        .order("end_year", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useProjects(studentId: string | undefined) {
  return useQuery({
    queryKey: ["projects", studentId],
    enabled: !!studentId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("student_id", studentId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useInternships(studentId: string | undefined) {
  return useQuery({
    queryKey: ["internships", studentId],
    enabled: !!studentId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("internships")
        .select("*")
        .eq("student_id", studentId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useStudentCredentials(studentId: string | undefined) {
  return useQuery({
    queryKey: ["credentials", studentId],
    enabled: !!studentId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("credentials")
        .select("*, issuers(organization_name)")
        .eq("student_id", studentId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}
