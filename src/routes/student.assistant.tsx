import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import ReactMarkdown from "react-markdown";
import { AlertTriangle, BadgeCheck, Bot, Loader2, Send, Sparkles, User } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { SkillChip, SkillTag } from "@/components/skills/SkillTag";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useStudentRecord } from "@/hooks/useSkillChainData";
import {
  useCareerGoal,
  useOpenOpportunities,
  useProfileSkills,
} from "@/hooks/useSkillIntelligence";
import { careerAssistant } from "@/lib/ai.functions";
import { analyseRoleGap, matchSkills } from "@/lib/skills/matching";

export const Route = createFileRoute("/student/assistant")({
  component: Page,
  head: () => ({
    meta: [
      { title: "AI Career Assistant | SkillChain" },
      {
        name: "description",
        content:
          "Ask the SkillChain career assistant about your blockchain-verified skills, skill gaps and matching opportunities.",
      },
      { property: "og:title", content: "AI Career Assistant | SkillChain" },
      {
        property: "og:description",
        content:
          "Chat with an assistant grounded in your real SkillChain profile: verified credentials, skills and open roles.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

const SUGGESTIONS = [
  "What are my strongest verified skills?",
  "What skills am I missing for Data Analyst?",
  "Which opportunities match my profile?",
  "What should I learn next?",
];

type ChatMessage = { role: "user" | "assistant"; content: string };

function Page() {
  const { data: student, isLoading: studentLoading } = useStudentRecord();
  const skills = useProfileSkills(student?.id);
  const goal = useCareerGoal(student?.id);
  const opportunities = useOpenOpportunities();

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const callAssistant = useServerFn(careerAssistant);

  const ask = useMutation({
    mutationFn: async (question: string) =>
      callAssistant({ data: { question, targetRole: goal.data?.target_role ?? null } }),
    onSuccess: (res) => {
      setMessages((m) => [...m, { role: "assistant", content: res.answer }]);
    },
  });

  const all = skills.data ?? [];
  const verified = all.filter((s) => s.verified);
  const selfDeclared = all.filter((s) => !s.verified);
  const targetRole = goal.data?.target_role ?? null;
  const gap = targetRole ? analyseRoleGap(targetRole, all) : null;
  const missing = gap?.requiredMatches.filter((m) => m.kind === "missing").map((m) => m.required) ?? [];

  const topOpportunities = useMemo(() => {
    if (!opportunities.data?.length || !all.length) return [];
    return opportunities.data
      .map((o) => ({
        opportunity: o,
        result: matchSkills(
          o.job_required_skills.map((s) => s.skill_name),
          o.job_preferred_skills.map((s) => s.skill_name),
          all,
        ),
      }))
      .sort((a, b) => b.result.score - a.result.score)
      .slice(0, 3);
  }, [opportunities.data, all]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, ask.isPending]);

  const profileEmpty = !skills.isLoading && all.length === 0;

  function send(question: string) {
    const q = question.trim();
    if (!q || ask.isPending) return;
    setMessages((m) => [...m, { role: "user", content: q }]);
    setInput("");
    ask.mutate(q);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Career Assistant"
        description="Grounded in your real SkillChain profile — blockchain-verified credentials, self-declared skills and live opportunities."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="flex min-h-[520px] flex-col shadow-none">
          <CardHeader className="border-b border-border">
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-accent" />
              Career chat
            </CardTitle>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col gap-4 p-0">
            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-5">
              <div className="flex gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="space-y-3 text-sm">
                  <p className="font-medium">Welcome to your career assistant.</p>
                  <p className="text-muted-foreground">
                    I can analyse the skills on your profile — separating blockchain-verified ones from
                    self-declared ones — review your credentials and internships, compare you against
                    target-role requirements, and point out which open opportunities fit best. I only
                    answer from your actual profile data; I never mark a skill as verified unless a
                    credential is confirmed on-chain.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {SUGGESTIONS.map((s) => (
                      <Button
                        key={s}
                        size="sm"
                        variant="outline"
                        disabled={ask.isPending}
                        onClick={() => send(s)}
                      >
                        {s}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              {messages.map((m, i) => (
                <div key={i} className={m.role === "user" ? "flex justify-end gap-3" : "flex gap-3"}>
                  {m.role === "assistant" ? (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
                      <Bot className="h-4 w-4" />
                    </div>
                  ) : null}
                  <div
                    className={
                      m.role === "user"
                        ? "max-w-[80%] rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground"
                        : "prose prose-sm max-w-none dark:prose-invert text-sm [&_p]:my-2 [&_ul]:my-2"
                    }
                  >
                    {m.role === "assistant" ? <ReactMarkdown>{m.content}</ReactMarkdown> : m.content}
                  </div>
                  {m.role === "user" ? (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <User className="h-4 w-4" />
                    </div>
                  ) : null}
                </div>
              ))}

              {ask.isPending ? (
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
                    <Bot className="h-4 w-4" />
                  </div>
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Analysing your profile…
                  </span>
                </div>
              ) : null}

              {ask.isError ? (
                <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div className="space-y-2">
                    <p>{(ask.error as Error).message}</p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const last = [...messages].reverse().find((m) => m.role === "user");
                        if (last) send(last.content);
                      }}
                    >
                      Retry
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>

            <form
              className="flex items-end gap-2 border-t border-border p-4"
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
            >
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send(input);
                  }
                }}
                placeholder="Ask about your skills, gaps or matching opportunities…"
                rows={2}
                className="min-h-[56px] resize-none"
              />
              <Button type="submit" disabled={!input.trim() || ask.isPending}>
                {ask.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                <span className="sr-only">Send</span>
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Your skills</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {studentLoading || skills.isLoading ? (
                <>
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-16 w-full" />
                </>
              ) : skills.isError ? (
                <p className="text-sm text-destructive">Could not load your skills.</p>
              ) : profileEmpty ? (
                <p className="text-sm text-muted-foreground">
                  Your profile has no skills yet. Add skills or extract them from your resume on the
                  Skills page — the assistant answers only from real profile data.
                </p>
              ) : (
                <>
                  <div className="space-y-2">
                    <SkillTag tone="verified" label={`Blockchain Verified · ${verified.length}`} />
                    {verified.length ? (
                      <div className="flex flex-wrap gap-1.5">
                        {verified.map((s) => (
                          <SkillChip key={s.id} name={s.name} tone="verified" />
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No on-chain confirmed credentials yet.
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <SkillTag tone="self" label={`Self Declared · ${selfDeclared.length}`} />
                    {selfDeclared.length ? (
                      <div className="flex flex-wrap gap-1.5">
                        {selfDeclared.map((s) => (
                          <SkillChip key={s.id} name={s.name} tone={s.source === "ai" ? "ai" : "self"} />
                        ))}
                      </div>
                    ) : null}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Skill gap</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {!targetRole ? (
                <p className="text-muted-foreground">
                  Set a target role on the Skill Gap page to see role-specific gaps here.
                </p>
              ) : !gap ? (
                <p className="text-muted-foreground">No requirements are curated for {targetRole}.</p>
              ) : (
                <>
                  <p className="flex items-center gap-2">
                    <BadgeCheck className="h-4 w-4 text-success" />
                    <span className="font-medium">{targetRole}</span>
                    <Badge variant="secondary">{gap.score}% match</Badge>
                  </p>
                  {missing.length ? (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {missing.map((m) => (
                        <SkillChip key={m} name={m} tone="gap" />
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">You cover every required skill for this role.</p>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-2"
                    disabled={ask.isPending}
                    onClick={() => send(`What skills am I missing for ${targetRole}?`)}
                  >
                    Ask about this gap
                  </Button>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Recommended opportunities</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {opportunities.isLoading ? (
                <Skeleton className="h-16 w-full" />
              ) : topOpportunities.length === 0 ? (
                <p className="text-muted-foreground">
                  No matching open opportunities right now.
                </p>
              ) : (
                topOpportunities.map(({ opportunity, result }) => (
                  <div key={opportunity.id} className="rounded-lg border border-border p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium">{opportunity.title}</p>
                      <Badge variant="secondary">{result.score}%</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {opportunity.company}
                      {opportunity.location ? ` · ${opportunity.location}` : ""}
                    </p>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="mt-1 h-7 px-2"
                      disabled={ask.isPending}
                      onClick={() =>
                        send(`Am I a good fit for ${opportunity.title} at ${opportunity.company}?`)
                      }
                    >
                      Ask the assistant
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
