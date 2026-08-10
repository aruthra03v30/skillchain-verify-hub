import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, BadgeCheck, Circle, Layers } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { EmptyState, ErrorState, LoadingRows } from "@/components/common/States";
import { SkillTag } from "@/components/skills/SkillTag";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useStudentRecord, useStudentCredentials, useInternships } from "@/hooks/useSkillChainData";
import { useCareerGoal, useProfileSkills } from "@/hooks/useSkillIntelligence";
import { careerReadiness, monthsBetween, type ProfileSkill } from "@/lib/skills/matching";

export const Route = createFileRoute("/student/skill-profile")({
  component: Page,
  head: () => ({
    meta: [
      { title: "Skill Profile | SkillChain" },
      {
        name: "description",
        content:
          "Your SkillChain career passport: blockchain-verified skills, self-declared skills and career readiness.",
      },
    ],
  }),
});

function Page() {
  const { data: student } = useStudentRecord();
  const skills = useProfileSkills(student?.id);
  const credentials = useStudentCredentials(student?.id);
  const internships = useInternships(student?.id);
  const goal = useCareerGoal(student?.id);
  const [selected, setSelected] = useState<ProfileSkill | null>(null);

  const list = skills.data ?? [];
  const verified = list.filter((s) => s.verified);
  const declared = list.filter((s) => !s.verified);

  const categories = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of list) map.set(s.category, (map.get(s.category) ?? 0) + 1);
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [list]);

  const confirmedCredentials = (credentials.data ?? []).filter((c) => c.on_chain_confirmed).length;
  const expiring = (credentials.data ?? []).filter((c) => {
    if (!c.expiry_date) return false;
    const days = (new Date(c.expiry_date).getTime() - Date.now()) / 86_400_000;
    return days > 0 && days < 90;
  });

  const internshipMonths = (internships.data ?? []).reduce(
    (sum, i) => sum + monthsBetween(i.start_date, i.end_date),
    0,
  );

  const readiness = careerReadiness({
    skills: list,
    role: goal.data?.target_role ?? null,
    confirmedCredentials,
    internshipMonths,
  });

  const recentlyVerified = [...verified]
    .filter((s) => s.verifiedAt)
    .sort((a, b) => (b.verifiedAt ?? "").localeCompare(a.verifiedAt ?? ""))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skill Profile"
        description="Your career passport — what is proven on-chain and what you have declared yourself."
        actions={
          <Button asChild variant="secondary">
            <Link to="/student/skill-gap">Run gap analysis</Link>
          </Button>
        }
      />

      {skills.isLoading ? <LoadingRows /> : null}
      {skills.isError ? <ErrorState message="Could not load your skill profile." /> : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total skills" value={list.length} icon={Layers} />
        <StatCard label="Blockchain verified" value={verified.length} icon={BadgeCheck} />
        <StatCard label="Self declared" value={declared.length} icon={Circle} />
        <StatCard label="Confirmed credentials" value={confirmedCredentials} icon={Award} />
      </div>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Career readiness: {readiness.total}/100</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={readiness.total} />
          <div className="grid gap-3 sm:grid-cols-2">
            {readiness.factors.map((f) => (
              <div key={f.label} className="rounded-lg border border-border p-3">
                <div className="flex items-center justify-between text-sm font-medium">
                  <span>{f.label}</span>
                  <span>
                    {f.points}/{f.max}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{f.detail}</p>
              </div>
            ))}
          </div>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {readiness.suggestions.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <SkillColumn
          title="Verified skills"
          hint="Backed by a credential confirmed on the blockchain."
          items={verified}
          onSelect={setSelected}
          tone="verified"
        />
        <SkillColumn
          title="Self-declared skills"
          hint="Not backed by a verified credential."
          items={declared}
          onSelect={setSelected}
          tone="self"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Skill categories</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {categories.length === 0 ? (
              <p className="text-sm text-muted-foreground">No categories yet.</p>
            ) : (
              categories.map(([name, count]) => (
                <div key={name} className="flex items-center justify-between text-sm">
                  <span>{name}</span>
                  <span className="text-muted-foreground">{count}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Recently verified</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {recentlyVerified.length === 0 ? (
              <p className="text-sm text-muted-foreground">No verified skills yet.</p>
            ) : (
              recentlyVerified.map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-2 text-sm">
                  <span>{s.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {s.verifiedAt ? new Date(s.verifiedAt).toLocaleDateString() : ""}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Expiring credentials</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {expiring.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing expiring in the next 90 days.</p>
            ) : (
              expiring.map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate">{c.title}</span>
                  <span className="text-xs text-muted-foreground">{c.expiry_date}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected?.name}</DialogTitle>
            <DialogDescription>{selected?.category}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <SkillTag tone={selected?.verified ? "verified" : "self"} />
            <p>
              <span className="text-muted-foreground">Source: </span>
              {selected?.source ?? "student"}
            </p>
            <p>
              <span className="text-muted-foreground">Confidence: </span>
              {selected?.confidence != null ? `${(Number(selected.confidence) * 100).toFixed(0)}%` : "—"}
            </p>
            {selected?.verified ? (
              <>
                <p>
                  <span className="text-muted-foreground">Supporting credential: </span>
                  {selected.credentialTitle}
                </p>
                <p>
                  <span className="text-muted-foreground">Issuer: </span>
                  {selected.issuerName}
                </p>
                <p>
                  <span className="text-muted-foreground">Verified: </span>
                  {selected.verifiedAt ? new Date(selected.verifiedAt).toLocaleString() : "—"}
                </p>
                <Button asChild size="sm" variant="secondary">
                  <Link to="/student/credentials">View credential</Link>
                </Button>
              </>
            ) : (
              <p className="text-muted-foreground">
                This skill is self declared. It becomes Blockchain Verified only when an authorised
                issuer issues a credential for it and the credential is confirmed on-chain.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SkillColumn({
  title,
  hint,
  items,
  tone,
  onSelect,
}: {
  title: string;
  hint: string;
  items: ProfileSkill[];
  tone: "verified" | "self";
  onSelect: (s: ProfileSkill) => void;
}) {
  return (
    <Card className="shadow-none">
      <CardHeader>
        <CardTitle className="text-base">
          {title} ({items.length})
        </CardTitle>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <EmptyState title="Nothing here yet" description={hint} />
        ) : (
          <div className="grid gap-2">
            {items.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelect(s)}
                className="flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3 text-left hover:bg-muted/50"
              >
                <div className="min-w-0">
                  <p className="font-medium">{s.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {s.category}
                    {s.issuerName ? ` · ${s.issuerName}` : ""}
                  </p>
                </div>
                <SkillTag tone={tone} />
              </button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
