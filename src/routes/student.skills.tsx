import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState, ErrorState, LoadingRows } from "@/components/common/States";
import { SkillTag } from "@/components/skills/SkillTag";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { useStudentRecord } from "@/hooks/useSkillChainData";
import { useProfileSkills } from "@/hooks/useSkillIntelligence";
import { extractSkills, type ExtractedSkill } from "@/lib/ai.functions";
import { normalizeSkill } from "@/lib/skills/taxonomy";

export const Route = createFileRoute("/student/skills")({
  component: Page,
});

function Page() {
  const { data: student } = useStudentRecord();
  const skills = useProfileSkills(student?.id);
  const queryClient = useQueryClient();
  const runExtract = useServerFn(extractSkills);

  const [resume, setResume] = useState("");
  const [manual, setManual] = useState("");
  const [found, setFound] = useState<ExtractedSkill[] | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const existing = useMemo(
    () => new Set((skills.data ?? []).map((s) => s.name.toLowerCase())),
    [skills.data],
  );

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["profile-skills", student?.id] });
    void queryClient.invalidateQueries({ queryKey: ["skills", student?.id] });
  };

  const extraction = useMutation({
    mutationFn: async (text: string) => runExtract({ data: { text } }),
    onSuccess: (res) => {
      setFound(res.skills);
      setNote(res.note);
      if (res.skills.length === 0) toast.info("No known skills were recognised in that text.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const save = useMutation({
    mutationFn: async (items: Array<{ name: string; category: string; confidence: number; source: string }>) => {
      if (!student?.id) throw new Error("Your student record is not ready yet.");
      const rows = items.map((i) => ({
        student_id: student.id,
        skill_name: i.name,
        category: i.category,
        confidence: i.confidence,
        source: i.source as "student" | "assessment",
        // Never verified here: verification comes only from an on-chain credential.
        verification_status: "self_declared" as const,
      }));
      const { error } = await supabase.from("skills").insert(rows);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Skills added as self-declared.");
      setFound(null);
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("skills").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
    onError: (e: Error) => toast.error(e.message),
  });

  const newFound = (found ?? []).filter((s) => !existing.has(s.name.toLowerCase()));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skills"
        description="Extract skills from your resume, add them manually, and see what is blockchain verified."
      />

      <Alert>
        <AlertTitle>Extraction never verifies a skill</AlertTitle>
        <AlertDescription>
          Anything added here is stored as <strong>self declared</strong>. A skill only becomes
          Blockchain Verified when it is linked to a credential confirmed on-chain.
        </AlertDescription>
      </Alert>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-4 w-4" /> AI skill extraction
          </CardTitle>
          <CardDescription>
            Paste your resume text or a credential description. Emails, phone numbers and wallet
            addresses are stripped before anything leaves the server.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            rows={7}
            value={resume}
            onChange={(e) => setResume(e.target.value)}
            placeholder="Paste resume text here (at least 30 characters)…"
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              onClick={() => extraction.mutate(resume)}
              disabled={extraction.isPending || resume.trim().length < 30}
            >
              {extraction.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Extract skills
            </Button>
            <label className="text-sm text-muted-foreground">
              <input
                type="file"
                accept=".txt,.md,text/plain,text/markdown"
                className="block w-full text-sm file:mr-3 file:rounded-md file:border file:border-border file:bg-muted file:px-3 file:py-1.5 file:text-sm"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.size > 1_000_000) {
                    toast.error("Please upload a file under 1 MB.");
                    return;
                  }
                  setResume(await file.text());
                }}
              />
            </label>
          </div>
          {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}

          {found ? (
            <div className="space-y-3 rounded-lg border border-border p-4">
              <p className="text-sm font-medium">
                {newFound.length} new skill{newFound.length === 1 ? "" : "s"} found
                {found.length - newFound.length > 0
                  ? ` (${found.length - newFound.length} already on your profile)`
                  : ""}
              </p>
              <div className="flex flex-wrap gap-2">
                {found.map((s) => (
                  <SkillTag
                    key={s.name}
                    tone={s.provider === "ai" ? "ai" : "self"}
                    label={`${s.name} · ${s.category} · ${(s.confidence * 100).toFixed(0)}%`}
                  />
                ))}
              </div>
              {newFound.length ? (
                <Button
                  size="sm"
                  onClick={() =>
                    save.mutate(
                      newFound.map((s) => ({
                        name: s.name,
                        category: s.category,
                        confidence: s.confidence,
                        source: "assessment",
                      })),
                    )
                  }
                  disabled={save.isPending}
                >
                  Add {newFound.length} as self-declared
                </Button>
              ) : null}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Add a skill manually</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Input
            value={manual}
            onChange={(e) => setManual(e.target.value)}
            placeholder="e.g. Power BI"
            className="max-w-xs"
          />
          <Button
            variant="secondary"
            disabled={!manual.trim() || save.isPending}
            onClick={() => {
              const n = normalizeSkill(manual);
              if (!n) {
                toast.error("That does not look like a valid skill name.");
                return;
              }
              if (existing.has(n.name.toLowerCase())) {
                toast.info("That skill is already listed.");
                return;
              }
              save.mutate([{ name: n.name, category: n.category, confidence: 1, source: "student" }]);
              setManual("");
            }}
          >
            Add skill
          </Button>
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Your skills</CardTitle>
        </CardHeader>
        <CardContent>
          {skills.isLoading ? <LoadingRows /> : null}
          {skills.isError ? <ErrorState message="Could not load your skills." /> : null}
          {skills.data && skills.data.length === 0 ? (
            <EmptyState title="No skills yet" description="Extract from your resume or add one manually." />
          ) : null}
          <div className="grid gap-2">
            {(skills.data ?? []).map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="font-medium">{s.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {s.category}
                    {s.confidence != null ? ` · confidence ${(Number(s.confidence) * 100).toFixed(0)}%` : ""}
                    {s.issuerName ? ` · ${s.issuerName}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <SkillTag tone={s.verified ? "verified" : "self"} />
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Remove ${s.name}`}
                    onClick={() => remove.mutate(s.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
