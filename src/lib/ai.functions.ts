import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  extractSkillsFromText as deterministicExtract,
  normalizeSkill,
  SKILL_CATEGORIES,
  type SkillCategory,
} from "@/lib/skills/taxonomy";

const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";
const MODEL = "google/gemini-3.6-flash";

export type ExtractedSkill = {
  name: string;
  category: SkillCategory;
  confidence: number;
  provider: "ai" | "keyword";
};

/** Redact anything that must never reach an external AI service. */
function sanitize(text: string): string {
  return text
    .replace(/0x[a-fA-F0-9]{40,}/g, "[redacted-address]")
    .replace(/\b[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}\b/g, "[redacted-email]")
    .replace(/\b(?:\+?\d[\d\s-]{8,}\d)\b/g, "[redacted-phone]")
    .replace(/\b(seed phrase|private key|mnemonic|password|secret|token)\b[^\n]*/gi, "[redacted]")
    .slice(0, 12000);
}

async function callGateway(
  apiKey: string,
  messages: Array<{ role: string; content: string }>,
): Promise<string> {
  const res = await fetch(GATEWAY, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Lovable-API-Key": apiKey },
    body: JSON.stringify({ model: MODEL, messages }),
  });
  if (res.status === 429) throw new Error("AI rate limit reached. Please try again shortly.");
  if (res.status === 402) throw new Error("AI credits exhausted for this workspace.");
  if (!res.ok) throw new Error(`AI request failed (${res.status}): ${(await res.text()).slice(0, 300)}`);
  const json = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  return json.choices?.[0]?.message?.content ?? "";
}

export const getAiStatus = createServerFn({ method: "GET" }).handler(async () => ({
  configured: Boolean(process.env["LOVABLE_API_KEY"]),
  model: MODEL,
}));

/**
 * AI skill extraction. Output is always passed through the deterministic taxonomy,
 * so the model can never introduce a skill outside the known vocabulary shape, and
 * it can NEVER mark a skill as verified — verification comes only from the chain.
 */
export const extractSkills = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { text: string }) => {
    const text = String(input?.text ?? "").trim();
    if (text.length < 30) throw new Error("Please provide at least 30 characters of resume text.");
    return { text: text.slice(0, 20000) };
  })
  .handler(async ({ data }): Promise<{ skills: ExtractedSkill[]; provider: "ai" | "keyword"; note: string }> => {
    const clean = sanitize(data.text);
    const keyword = deterministicExtract(clean).map<ExtractedSkill>((s) => ({
      name: s.name,
      category: s.category,
      confidence: 0.6,
      provider: "keyword",
    }));

    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) {
      return {
        skills: keyword,
        provider: "keyword",
        note: "No AI provider is configured, so deterministic keyword extraction was used.",
      };
    }

    try {
      const content = await callGateway(apiKey, [
        {
          role: "system",
          content:
            "You extract professional skills from resume text. Reply with JSON only: " +
            '{"skills":[{"name":"","category":"","confidence":0.0}]}. ' +
            `category must be one of: ${SKILL_CATEGORIES.join(", ")}. ` +
            "confidence is 0-1 and reflects how clearly the text evidences the skill. " +
            "Never invent skills that are not evidenced in the text. Never claim any skill is verified.",
        },
        { role: "user", content: clean },
      ]);

      const raw = content.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(raw) as { skills?: Array<{ name?: string; category?: string; confidence?: number }> };
      const seen = new Map<string, ExtractedSkill>();
      for (const item of parsed.skills ?? []) {
        const normalized = normalizeSkill(String(item?.name ?? ""));
        if (!normalized) continue;
        const category = SKILL_CATEGORIES.includes(item?.category as SkillCategory)
          ? (item!.category as SkillCategory)
          : normalized.category;
        const confidence = Math.min(1, Math.max(0.1, Number(item?.confidence ?? 0.7) || 0.7));
        seen.set(normalized.name, { name: normalized.name, category, confidence, provider: "ai" });
      }
      for (const k of keyword) if (!seen.has(k.name)) seen.set(k.name, k);

      const skills = [...seen.values()].sort((a, b) => b.confidence - a.confidence);
      return { skills, provider: "ai", note: `Extracted with ${MODEL} and normalised against the SkillChain taxonomy.` };
    } catch (error) {
      return {
        skills: keyword,
        provider: "keyword",
        note: `AI extraction unavailable (${(error as Error).message}). Deterministic keyword extraction was used instead.`,
      };
    }
  });

type AssistantContext = {
  verifiedSkills: string[];
  selfDeclaredSkills: string[];
  credentials: Array<{ title: string; issuer: string; onChain: boolean; status: string }>;
  internships: Array<{ company: string; role: string }>;
  opportunities: Array<{ title: string; company: string; required: string[] }>;
  targetRole: string | null;
};

/**
 * Career assistant. The profile context is loaded server-side with the caller's own
 * RLS-scoped client, so the browser cannot inject facts, and nothing sensitive
 * (emails, wallets, tokens) is included.
 */
export const careerAssistant = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { question: string; targetRole?: string | null }) => {
    const question = String(input?.question ?? "").trim();
    if (!question) throw new Error("Ask a question first.");
    return { question: question.slice(0, 1000), targetRole: input?.targetRole ?? null };
  })
  .handler(async ({ data, context }): Promise<{ answer: string; configured: boolean; context: AssistantContext }> => {
    const { supabase } = context;

    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("user_id", context.userId)
      .maybeSingle();
    const { data: student } = profile
      ? await supabase.from("students").select("id").eq("profile_id", profile.id).maybeSingle()
      : { data: null };

    const studentId = student?.id ?? null;

    const [skillRows, credentialRows, internshipRows, jobRows] = await Promise.all([
      studentId
        ? supabase.from("skills").select("skill_name, verification_status, category").eq("student_id", studentId)
        : Promise.resolve({ data: [] as never[] }),
      studentId
        ? supabase
            .from("credentials")
            .select("title, status, on_chain_confirmed, issuers(organization_name)")
            .eq("student_id", studentId)
        : Promise.resolve({ data: [] as never[] }),
      studentId
        ? supabase.from("internships").select("company_name, role").eq("student_id", studentId)
        : Promise.resolve({ data: [] as never[] }),
      supabase
        .from("job_opportunities")
        .select("title, company, job_required_skills(skill_name)")
        .eq("is_open", true)
        .limit(15),
    ]);

    const skills = (skillRows.data ?? []) as Array<{ skill_name: string; verification_status: string }>;
    const creds = (credentialRows.data ?? []) as Array<{
      title: string;
      status: string;
      on_chain_confirmed: boolean;
      issuers: { organization_name: string } | null;
    }>;

    const ctx: AssistantContext = {
      verifiedSkills: skills.filter((s) => s.verification_status === "verified").map((s) => s.skill_name),
      selfDeclaredSkills: skills.filter((s) => s.verification_status !== "verified").map((s) => s.skill_name),
      credentials: creds.map((c) => ({
        title: c.title,
        issuer: c.issuers?.organization_name ?? "Unknown issuer",
        onChain: c.on_chain_confirmed,
        status: c.status,
      })),
      internships: ((internshipRows.data ?? []) as Array<{ company_name: string; role: string }>).map((i) => ({
        company: i.company_name,
        role: i.role,
      })),
      opportunities: ((jobRows.data ?? []) as Array<{
        title: string;
        company: string;
        job_required_skills: Array<{ skill_name: string }> | null;
      }>).map((j) => ({
        title: j.title,
        company: j.company,
        required: (j.job_required_skills ?? []).map((s) => s.skill_name),
      })),
      targetRole: data.targetRole,
    };

    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) {
      return {
        answer:
          "The AI career assistant is not configured in this environment, so no AI answer can be produced. Your Skill Profile, Skill Gap Analysis and Opportunities pages still work — they use the deterministic matching engine.",
        configured: false,
        context: ctx,
      };
    }

    const answer = await callGateway(apiKey, [
      {
        role: "system",
        content:
          "You are the SkillChain career assistant. Answer ONLY from the JSON profile provided. " +
          "Blockchain-verified skills come from credentials confirmed on-chain; self-declared skills are not verified. " +
          "Never describe a self-declared skill as verified. Never invent skills, credentials, companies or opportunities. " +
          "If the profile does not contain the information, say so plainly. Be concise and practical. " +
          "Do not make claims about employment probability.",
      },
      { role: "user", content: `Student profile JSON:\n${JSON.stringify(ctx)}\n\nQuestion: ${data.question}` },
    ]);

    return { answer: answer || "No answer was returned by the AI provider.", configured: true, context: ctx };
  });
