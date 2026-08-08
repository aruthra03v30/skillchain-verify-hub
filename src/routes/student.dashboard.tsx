import { createFileRoute } from "@tanstack/react-router";
import { Award, BadgeCheck, Briefcase, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState, LoadingRows } from "@/components/common/States";
import { PhaseNotice } from "@/components/common/PhaseNotice";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import {
  useInternships,
  useSkills,
  useStudentCredentials,
  useStudentRecord,
} from "@/hooks/useSkillChainData";

export const Route = createFileRoute("/student/dashboard")({
  component: StudentDashboard,
});

function StudentDashboard() {
  const { profile } = useAuth();
  const { data: student, isLoading } = useStudentRecord();
  const skills = useSkills(student?.id);
  const internships = useInternships(student?.id);
  const credentials = useStudentCredentials(student?.id);

  const skillList = skills.data ?? [];
  const internshipList = internships.data ?? [];
  const credentialList = credentials.data ?? [];

  const verifiedSkills = skillList.filter((s) => s.verification_status === "verified").length;
  const verifiedInternships = internshipList.filter(
    (i) => i.verification_status === "verified",
  ).length;
  const validCredentials = credentialList.filter((c) => c.status === "valid").length;

  const checks = [
    { label: "Full name", done: !!profile?.full_name },
    { label: "Bio", done: !!profile?.bio },
    { label: "Location", done: !!profile?.location },
    { label: "Institution", done: !!student?.institution },
    { label: "Degree", done: !!student?.degree },
    { label: "Graduation year", done: !!student?.graduation_year },
    { label: "At least one skill", done: skillList.length > 0 },
    { label: "At least one project or internship", done: internshipList.length > 0 },
  ];
  const completion = Math.round((checks.filter((c) => c.done).length / checks.length) * 100);

  return (
    <>
      <PageHeader
        title={`Welcome${profile?.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}`}
        description="Your verified skills, internships and credentials at a glance."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Skills"
          value={skillList.length}
          hint={`${verifiedSkills} verified`}
          icon={BadgeCheck}
          loading={skills.isLoading}
        />
        <StatCard
          label="Internships"
          value={internshipList.length}
          hint={`${verifiedInternships} verified`}
          icon={Briefcase}
          loading={internships.isLoading}
        />
        <StatCard
          label="Credentials"
          value={credentialList.length}
          hint={`${validCredentials} valid`}
          icon={Award}
          loading={credentials.isLoading}
        />
        <StatCard
          label="Verification score"
          value="—"
          hint="Placeholder until scoring is implemented"
          icon={ShieldCheck}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="shadow-none lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">My skills</CardTitle>
          </CardHeader>
          <CardContent>
            {skills.isLoading || isLoading ? (
              <LoadingRows />
            ) : skillList.length === 0 ? (
              <EmptyState
                title="No skills yet"
                description="Add skills to your profile so issuers can verify them."
              />
            ) : (
              <ul className="divide-y divide-border">
                {skillList.slice(0, 6).map((skill) => (
                  <li key={skill.id} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <p className="text-sm font-medium">{skill.skill_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {skill.category ?? "Uncategorised"} · {skill.proficiency_level ?? "—"}
                      </p>
                    </div>
                    <StatusBadge status={skill.verification_status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Profile completion</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-3xl font-semibold">{completion}%</p>
            <Progress value={completion} className="mt-3" />
            <ul className="mt-4 space-y-2 text-sm">
              {checks
                .filter((c) => !c.done)
                .map((c) => (
                  <li key={c.label} className="text-muted-foreground">
                    Missing: {c.label}
                  </li>
                ))}
              {checks.every((c) => c.done) ? (
                <li className="text-success">Your profile is complete.</li>
              ) : null}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-base">My internships</CardTitle>
          </CardHeader>
          <CardContent>
            {internships.isLoading ? (
              <LoadingRows rows={2} />
            ) : internshipList.length === 0 ? (
              <EmptyState title="No internships added" />
            ) : (
              <ul className="divide-y divide-border">
                {internshipList.slice(0, 5).map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <p className="text-sm font-medium">{item.role}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.company_name} · {item.start_date ?? "—"} to {item.end_date ?? "present"}
                      </p>
                    </div>
                    <StatusBadge status={item.verification_status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-base">My credentials</CardTitle>
          </CardHeader>
          <CardContent>
            {credentials.isLoading ? (
              <LoadingRows rows={2} />
            ) : credentialList.length === 0 ? (
              <EmptyState
                title="No credentials yet"
                description="Credentials appear here once an authorised organisation issues them."
              />
            ) : (
              <ul className="divide-y divide-border">
                {credentialList.slice(0, 5).map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <p className="text-sm font-medium">{item.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.issuers?.organization_name ?? "Unknown issuer"} ·{" "}
                        {item.issue_date ?? "—"}
                      </p>
                    </div>
                    <StatusBadge status={item.status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <PhaseNotice title="SkillChain Verification Score is a placeholder">
        The score will be calculated once blockchain-backed credential verification is implemented.
        Nothing on this page is presented as blockchain verified.
      </PhaseNotice>
    </>
  );
}
