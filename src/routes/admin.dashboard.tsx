import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Award, Building2, ShieldCheck, Users } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState, LoadingRows } from "@/components/common/States";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/dashboard")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const overview = useQuery({
    queryKey: ["admin-overview"],
    queryFn: async () => {
      const [profiles, students, issuers, recruiters, credentials] = await Promise.all([
        supabase.from("profiles").select("id,full_name,email,role,created_at").order("created_at", {
          ascending: false,
        }),
        supabase.from("students").select("id", { count: "exact", head: true }),
        supabase.from("issuers").select("id, organization_name, verification_status, created_at"),
        supabase.from("recruiters").select("id", { count: "exact", head: true }),
        supabase.from("credentials").select("id,title,status,created_at").order("created_at", {
          ascending: false,
        }),
      ]);
      const creds = credentials.data ?? [];
      const orgs = issuers.data ?? [];
      return {
        users: profiles.data ?? [],
        studentCount: students.count ?? 0,
        recruiterCount: recruiters.count ?? 0,
        issuers: orgs,
        credentials: creds,
        validCredentials: creds.filter((c) => c.status === "valid").length,
        revokedCredentials: creds.filter((c) => c.status === "revoked").length,
        pendingOrgs: orgs.filter((o) => o.verification_status === "pending").length,
      };
    },
  });

  const d = overview.data;

  return (
    <>
      <PageHeader title="Platform overview" description="Users, organisations and credentials." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total users"
          value={d?.users.length ?? 0}
          icon={Users}
          loading={overview.isLoading}
        />
        <StatCard
          label="Students"
          value={d?.studentCount ?? 0}
          hint={`${d?.recruiterCount ?? 0} recruiters`}
          icon={Users}
          loading={overview.isLoading}
        />
        <StatCard
          label="Pending organisations"
          value={d?.pendingOrgs ?? 0}
          icon={Building2}
          loading={overview.isLoading}
        />
        <StatCard
          label="Credentials"
          value={d?.credentials.length ?? 0}
          hint={`${d?.validCredentials ?? 0} valid · ${d?.revokedCredentials ?? 0} revoked`}
          icon={Award}
          loading={overview.isLoading}
        />
      </div>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Recent users</CardTitle>
        </CardHeader>
        <CardContent>
          {overview.isLoading ? (
            <LoadingRows />
          ) : (d?.users ?? []).length === 0 ? (
            <EmptyState title="No users yet" />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(d?.users ?? []).slice(0, 8).map((u) => (
                    <TableRow key={u.id}>
                      <TableCell className="font-medium">{u.full_name || "—"}</TableCell>
                      <TableCell className="text-muted-foreground">{u.email}</TableCell>
                      <TableCell className="capitalize">{u.role}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Pending issuer approvals</CardTitle>
          </CardHeader>
          <CardContent>
            {overview.isLoading ? (
              <LoadingRows rows={2} />
            ) : (d?.issuers ?? []).filter((o) => o.verification_status === "pending").length ===
              0 ? (
              <EmptyState title="No organisations awaiting approval" />
            ) : (
              <ul className="divide-y divide-border">
                {(d?.issuers ?? [])
                  .filter((o) => o.verification_status === "pending")
                  .slice(0, 6)
                  .map((o) => (
                    <li key={o.id} className="flex items-center justify-between gap-3 py-3">
                      <p className="text-sm font-medium">{o.organization_name || "Unnamed"}</p>
                      <StatusBadge status={o.verification_status} />
                    </li>
                  ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Recent credentials</CardTitle>
          </CardHeader>
          <CardContent>
            {overview.isLoading ? (
              <LoadingRows rows={2} />
            ) : (d?.credentials ?? []).length === 0 ? (
              <EmptyState title="No credentials issued yet" icon={ShieldCheck} />
            ) : (
              <ul className="divide-y divide-border">
                {(d?.credentials ?? []).slice(0, 6).map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 py-3">
                    <p className="text-sm font-medium">{c.title}</p>
                    <StatusBadge status={c.status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
