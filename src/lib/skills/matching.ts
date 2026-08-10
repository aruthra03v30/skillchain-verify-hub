/**
 * Transparent, deterministic matching. No randomness, no AI.
 * Every number produced here can be traced back to the student's stored data.
 */
import { categorizeSkill, normalizeSkill, sameSkill, TARGET_ROLES } from "./taxonomy";

export type ProfileSkill = {
  id: string;
  name: string;
  category: string;
  /** True ONLY when backed by a credential confirmed on the blockchain. */
  verified: boolean;
  confidence: number | null;
  source: string;
  credentialId: string | null;
  credentialTitle: string | null;
  issuerName: string | null;
  verifiedAt: string | null;
};

export const WEIGHT_VERIFIED = 1;
export const WEIGHT_SELF_DECLARED = 0.6;
export const WEIGHT_PARTIAL = 0.3;

export type MatchKind = "verified" | "self_declared" | "partial" | "missing";

export type SkillMatch = {
  required: string;
  kind: MatchKind;
  matchedWith: string | null;
  weight: number;
};

function classify(required: string, skills: ProfileSkill[]): SkillMatch {
  const exact = skills.find((s) => sameSkill(s.name, required));
  if (exact) {
    return {
      required,
      kind: exact.verified ? "verified" : "self_declared",
      matchedWith: exact.name,
      weight: exact.verified ? WEIGHT_VERIFIED : WEIGHT_SELF_DECLARED,
    };
  }
  const requiredCategory = categorizeSkill(required);
  const related =
    requiredCategory === "Other"
      ? undefined
      : skills.find((s) => s.category === requiredCategory);
  if (related) {
    return { required, kind: "partial", matchedWith: related.name, weight: WEIGHT_PARTIAL };
  }
  return { required, kind: "missing", matchedWith: null, weight: 0 };
}

export type MatchResult = {
  score: number;
  requiredMatches: SkillMatch[];
  preferredMatches: SkillMatch[];
  matchedCount: number;
  verifiedCount: number;
  requiredCount: number;
  explanation: string;
};

/**
 * Score = (weighted required coverage x 90) + (weighted preferred coverage x 10).
 * Verified skills count full weight, self-declared 0.6, category-adjacent 0.3.
 */
export function matchSkills(
  required: string[],
  preferred: string[],
  skills: ProfileSkill[],
): MatchResult {
  const req = required.filter(Boolean);
  const pref = preferred.filter(Boolean);
  const requiredMatches = req.map((r) => classify(r, skills));
  const preferredMatches = pref.map((p) => classify(p, skills));

  const requiredScore = req.length
    ? requiredMatches.reduce((sum, m) => sum + m.weight, 0) / req.length
    : 0;
  const preferredScore = pref.length
    ? preferredMatches.reduce((sum, m) => sum + m.weight, 0) / pref.length
    : 0;

  const score = req.length
    ? Math.round(requiredScore * 90 + preferredScore * 10)
    : Math.round(preferredScore * 100);

  const matchedCount = requiredMatches.filter(
    (m) => m.kind === "verified" || m.kind === "self_declared",
  ).length;
  const verifiedCount = requiredMatches.filter((m) => m.kind === "verified").length;

  const explanation = req.length
    ? `${score}% match: you have ${matchedCount} of ${req.length} required skills, ` +
      `${verifiedCount} of them blockchain-verified (verified skills count full weight, ` +
      `self-declared skills count ${WEIGHT_SELF_DECLARED}, related-category skills count ${WEIGHT_PARTIAL}). ` +
      `Required skills contribute 90% of the score and preferred skills 10%.`
    : "This opportunity lists no required skills, so the score is based on preferred skills only.";

  return {
    score,
    requiredMatches,
    preferredMatches,
    matchedCount,
    verifiedCount,
    requiredCount: req.length,
    explanation,
  };
}

export function analyseRoleGap(role: string, skills: ProfileSkill[]): MatchResult | null {
  const spec = TARGET_ROLES[role];
  if (!spec) return null;
  return matchSkills(spec.required, spec.preferred, skills);
}

export type ReadinessFactor = {
  label: string;
  points: number;
  max: number;
  detail: string;
};

export type ReadinessScore = {
  total: number;
  factors: ReadinessFactor[];
  suggestions: string[];
};

/**
 * Career Readiness = 35 verified skills + 35 role coverage + 15 credentials + 15 experience.
 * Every factor is derived from stored records and shown to the student.
 */
export function careerReadiness(input: {
  skills: ProfileSkill[];
  role: string | null;
  confirmedCredentials: number;
  internshipMonths: number;
}): ReadinessScore {
  const verified = input.skills.filter((s) => s.verified);

  const verifiedPoints = Math.min(35, Math.round((verified.length / 8) * 35));
  const match = input.role ? analyseRoleGap(input.role, input.skills) : null;
  const coveragePoints = match ? Math.round((match.score / 100) * 35) : 0;
  const credentialPoints = Math.min(15, input.confirmedCredentials * 5);
  const experiencePoints = Math.min(15, Math.round((input.internshipMonths / 12) * 15));

  const factors: ReadinessFactor[] = [
    {
      label: "Verified skills",
      points: verifiedPoints,
      max: 35,
      detail: `${verified.length} blockchain-verified skill${verified.length === 1 ? "" : "s"} (full marks at 8).`,
    },
    {
      label: "Role skill coverage",
      points: coveragePoints,
      max: 35,
      detail: input.role
        ? `${match?.score ?? 0}% coverage of ${input.role} requirements.`
        : "Set a target role to score this factor.",
    },
    {
      label: "Credentials",
      points: credentialPoints,
      max: 15,
      detail: `${input.confirmedCredentials} credential${input.confirmedCredentials === 1 ? "" : "s"} confirmed on-chain (full marks at 3).`,
    },
    {
      label: "Experience",
      points: experiencePoints,
      max: 15,
      detail: `${input.internshipMonths} month${input.internshipMonths === 1 ? "" : "s"} of recorded internship experience (full marks at 12).`,
    },
  ];

  const suggestions: string[] = [];
  if (verifiedPoints < 35)
    suggestions.push("Ask an authorised issuer to issue credentials for skills you already hold, so they become blockchain verified.");
  if (input.role && coveragePoints < 30 && match)
    suggestions.push(
      `Close the gap for ${input.role}: ${match.requiredMatches
        .filter((m) => m.kind === "missing" || m.kind === "partial")
        .map((m) => m.required)
        .slice(0, 4)
        .join(", ") || "none"}.`,
    );
  if (!input.role) suggestions.push("Choose a target role so your readiness can be measured against real requirements.");
  if (credentialPoints < 15) suggestions.push("Add more credentials and confirm them on-chain.");
  if (experiencePoints < 15) suggestions.push("Record internship experience to strengthen the experience factor.");

  return {
    total: factors.reduce((sum, f) => sum + f.points, 0),
    factors,
    suggestions,
  };
}

export function monthsBetween(start: string | null, end: string | null): number {
  if (!start) return 0;
  const from = new Date(start).getTime();
  const to = end ? new Date(end).getTime() : Date.now();
  if (Number.isNaN(from) || Number.isNaN(to) || to < from) return 0;
  return Math.max(0, Math.round((to - from) / (1000 * 60 * 60 * 24 * 30.44)));
}

/** Rank free-text search terms against a candidate's skills (verified first). */
export function searchRank(terms: string[], skills: ProfileSkill[]) {
  const normalized = terms
    .map((t) => normalizeSkill(t)?.name)
    .filter((t): t is string => Boolean(t));
  const matches = normalized.map((t) => classify(t, skills));
  const verifiedHits = matches.filter((m) => m.kind === "verified");
  const declaredHits = matches.filter((m) => m.kind === "self_declared");
  const score = normalized.length
    ? Math.round((matches.reduce((s, m) => s + m.weight, 0) / normalized.length) * 100)
    : 0;
  return { score, matches, verifiedHits, declaredHits, terms: normalized };
}
