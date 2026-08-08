import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Award, BadgeCheck, Ban, Clock } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { PhaseNotice } from "@/components/common/PhaseNotice";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useIssuerRecord } from "@/hooks/useSkillChainData";

export const Route = createFileRoute("/issuer/dashboard")({
  component: IssuerDashboard,
});

function IssuerDashboard() {
  const { data: issuer, isLoading } = useIssuerRecord();

  const stats = useQuery({
    queryKey: ["issuer-stats", issuer?.id],
    enabled: !!issuer?.id,
    queryFn: async () => {
      const [credentials, internships, students] = await Promise.all([
        supabase.from("credentials").select("id,status").eq("issuer_id", issuer!.id),
        supabase.from("internships").select("id,verification_status").eq("issuer_id", issuer!.id),
        supabase.from("students").select("id", { count: "exact", head: true }),
      ]);
      const creds = credentials.data ?? [];
      return {
        totalCredentials: creds.length,
        valid: creds.filter((c) => c.status === "valid").length,
        pending: creds.filter((c) => c.status === "pending").length,
        revoked: creds.filter((c) => c.status === "revoked").length,
        pendingInternships: (internships.data ?? []).filter(
          (i) => i.verification_status === "pending",
        ).length,
        students: students.count ?? 0,
      };
    },
  });

  return (
    <>
      <PageHeader
        title={issuer?.organization_name || "Issuer workspace"}
        description="Confirm student records and manage the credentials your organisation issues."
        actions={
          <>
            <Button variant="outline" disabled>
              Verify Student
            </Button>
            <Button disabled>Create Credential</Button>
          </>
        }
      />

      <Card className="shadow-none">
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <p className="text-sm text-muted-foreground">Organisation verification status</p>
            <p className="mt-1 text-sm">
              {isLoading
                ? "Loading…"
                : "An administrator reviews every organisation before it can issue credentials."}
            </p>
          </div>
          <StatusBadge status={issuer?.verification_status ?? "pending"} />
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Credentials issued"
          value={stats.data?.totalCredentials ?? 0}
          icon={Award}
          loading={stats.isLoading}
        />
        <StatCard
          label="Valid credentials"
          value={stats.data?.valid ?? 0}
          icon={BadgeCheck}
          loading={stats.isLoading}
        />
        <StatCard
          label="Pending requests"
          value={(stats.data?.pending ?? 0) + (stats.data?.pendingInternships ?? 0)}
          icon={Clock}
          loading={stats.isLoading}
        />
        <StatCard
          label="Revoked"
          value={stats.data?.revoked ?? 0}
          icon={Ban}
          loading={stats.isLoading}
        />
      </div>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Quick actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="outline" disabled>
            View Credentials
          </Button>
          <Button variant="outline" disabled>
            Manage Internships
          </Button>
          <Button variant="outline" disabled>
            Issue on blockchain — coming in next phase
          </Button>
        </CardContent>
      </Card>

      <PhaseNotice>
        Blockchain issuance is not implemented. Credentials created in SkillChain are recorded in
        the platform database only, and no transaction ID is generated until a real smart contract
        is connected.
      </PhaseNotice>
    </>
  );
}
