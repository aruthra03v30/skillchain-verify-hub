import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { MatchBreakdown } from "@/components/skills/MatchBreakdown";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useStudentRecord } from "@/hooks/useSkillChainData";
import { useCareerGoal, useProfileSkills } from "@/hooks/useSkillIntelligence";
import { analyseRoleGap } from "@/lib/skills/matching";
import { TARGET_ROLES, TARGET_ROLE_NAMES } from "@/lib/skills/taxonomy";

export const Route = createFileRoute("/student/skill-gap")({
  component: Page,
  head: () => ({
    meta: [
      { title: "AI Skill Gap Analysis | SkillChain" },
      {
        name: "description",
        content: "Compare your verified and self-declared skills against real target-role requirements.",
      },
    ],
  }),
});

function Page() {
  const { data: student } = useStudentRecord();
  const skills = useProfileSkills(student?.id);
  const goal = useCareerGoal(student?.id);
  const queryClient = useQueryClient();
  const [role, setRole] = useState<string>("");

  const activeRole = role || goal.data?.target_role || "";
  const result = activeRole ? analyseRoleGap(activeRole, skills.data ?? []) : null;

  const saveGoal = useMutation({
    mutationFn: async (target: string) => {
      if (!student?.id) throw new Error("Student record not ready.");
      const { error } = await supabase
        .from("career_goals")
        .insert({ student_id: student.id, target_role: target, is_primary: true });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Target role saved.");
      void queryClient.invalidateQueries({ queryKey: ["career-goal", student?.id] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const missing = result?.requiredMatches.filter((m) => m.kind === "missing").map((m) => m.required) ?? [];
  const strong = result?.requiredMatches.filter((m) => m.kind === "verified").map((m) => m.required) ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Skill Gap Analysis"
        description="Deterministic comparison of your skill profile against curated role requirements."
      />

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Target role</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-2">
          <Select value={activeRole} onValueChange={setRole}>
            <SelectTrigger className="max-w-xs">
              <SelectValue placeholder="Select a target role" />
            </SelectTrigger>
            <SelectContent>
              {TARGET_ROLE_NAMES.map((r) => (
                <SelectItem key={r} value={r}>
                  {r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="secondary"
            disabled={!activeRole || saveGoal.isPending}
            onClick={() => saveGoal.mutate(activeRole)}
          >
            Save as my goal
          </Button>
        </CardContent>
      </Card>

      {result && activeRole ? (
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-base">{activeRole}</CardTitle>
            <p className="text-xs text-muted-foreground">
              Required: {TARGET_ROLES[activeRole]?.required.join(", ")}
            </p>
          </CardHeader>
          <CardContent className="space-y-5">
            <MatchBreakdown result={result} />
            <div className="rounded-lg border border-border bg-muted/40 p-4 text-sm">
              <p className="font-medium">Learning recommendation</p>
              <p className="mt-1 text-muted-foreground">
                {strong.length
                  ? `Your profile is strongest in ${strong.slice(0, 3).join(", ")} (blockchain verified). `
                  : "You have no blockchain-verified skills for this role yet. "}
                {missing.length
                  ? `To become more competitive for ${activeRole} roles, prioritise ${missing.slice(0, 4).join(", ")}, and ask an authorised issuer to certify the skills you already have.`
                  : `You cover every required skill for ${activeRole}. Focus next on the preferred skills and on getting self-declared skills certified on-chain.`}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <p className="text-sm text-muted-foreground">Select a target role to see your gap analysis.</p>
      )}
    </div>
  );
}
