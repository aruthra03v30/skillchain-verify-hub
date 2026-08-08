import type { Database } from "@/integrations/supabase/types";

export type AppRole = Database["public"]["Enums"]["app_role"];
export type VerificationStatus = Database["public"]["Enums"]["verification_status"];
export type CredentialStatus = Database["public"]["Enums"]["credential_status"];
export type OrgStatus = Database["public"]["Enums"]["org_status"];
export type SkillSource = Database["public"]["Enums"]["skill_source"];

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Student = Database["public"]["Tables"]["students"]["Row"];
export type Issuer = Database["public"]["Tables"]["issuers"]["Row"];
export type Recruiter = Database["public"]["Tables"]["recruiters"]["Row"];
export type Skill = Database["public"]["Tables"]["skills"]["Row"];
export type Education = Database["public"]["Tables"]["education"]["Row"];
export type Project = Database["public"]["Tables"]["projects"]["Row"];
export type Internship = Database["public"]["Tables"]["internships"]["Row"];
export type Credential = Database["public"]["Tables"]["credentials"]["Row"];
export type VerificationLog = Database["public"]["Tables"]["verification_logs"]["Row"];

export const ROLE_HOME: Record<AppRole, string> = {
  student: "/student/dashboard",
  issuer: "/issuer/dashboard",
  recruiter: "/recruiter/dashboard",
  admin: "/admin/dashboard",
};

export const STATUS_LABEL: Record<string, string> = {
  self_declared: "Self Declared",
  pending: "Pending",
  verified: "Verified",
  rejected: "Rejected",
  valid: "Valid",
  expired: "Expired",
  revoked: "Revoked",
  approved: "Approved",
};

/**
 * Blockchain integration is NOT implemented yet (planned phase 2-6).
 * Keep this flag as the single source of truth so UI never claims
 * blockchain verification before a real smart contract is connected.
 */
export const BLOCKCHAIN_ENABLED = false;
