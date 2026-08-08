import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, Eye, Search, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState, LoadingRows } from "@/components/common/States";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/recruiter/dashboard")({
  component: RecruiterDashboard,
});

function RecruiterDashboard() {
  const { user } = useAuth();

  const candidates = useQuery({
    queryKey: ["public-candidates"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("students")
        .select("id, institution, degree, graduation_year, profiles(full_name, location)")
        .eq("public_profile_enabled", true)
        .limit(10);
      if (error) throw error;
      return data ?? [];
    },
  });

  const logs = useQuery({
    queryKey: ["verification-logs", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("verification_logs")
        .select("*")
        .eq("verifier_id", user!.id)
        .order("verified_at", { ascending: false })
        .limit(5);
      if (error) throw error;
      return data ?? [];
    },
  });

  return (
    <>
      <PageHeader
        title="Recruiter workspace"
        description="Search candidates and check what an organisation has actually verified."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Public candidates"
          value={candidates.data?.length ?? 0}
          icon={Search}
          loading={candidates.isLoading}
        />
        <StatCard
          label="Credentials verified"
          value={logs.data?.length ?? 0}
          icon={ShieldCheck}
          loading={logs.isLoading}
        />
        <StatCard label="Candidates viewed" value={0} icon={Eye} />
        <StatCard label="Verification requests" value={0} icon={BadgeCheck} />
      </div>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Candidates with public profiles</CardTitle>
        </CardHeader>
        <CardContent>
          {candidates.isLoading ? (
            <LoadingRows />
          ) : (candidates.data ?? []).length === 0 ? (
            <EmptyState
              title="No public candidate profiles yet"
              description="Students appear here once they enable public profile visibility."
            />
          ) : (
            <ul className="divide-y divide-border">
              {(candidates.data ?? []).map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-medium">{c.profiles?.full_name ?? "Student"}</p>
                    <p className="text-xs text-muted-foreground">
                      {[c.degree, c.institution, c.graduation_year].filter(Boolean).join(" · ") ||
                        "Profile in progress"}
                    </p>
                  </div>
                  <StatusBadge status="pending" />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Recent verifications</CardTitle>
        </CardHeader>
        <CardContent>
          {logs.isLoading ? (
            <LoadingRows rows={2} />
          ) : (logs.data ?? []).length === 0 ? (
            <EmptyState
              title="No verifications yet"
              description="Look up a credential ID to record a verification."
            />
          ) : (
            <ul className="divide-y divide-border">
              {(logs.data ?? []).map((log) => (
                <li key={log.id} className="flex items-center justify-between gap-3 py-3">
                  <p className="font-mono text-xs">{log.credential_id}</p>
                  <StatusBadge status={log.verification_result} />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        Legend: <span className="text-success">Verified</span> ·{" "}
        <span className="text-warning-foreground">Self declared</span> ·{" "}
        <span className="text-info">Pending</span> ·{" "}
        <span className="text-destructive">Rejected</span>
      </p>
    </>
  );
}
