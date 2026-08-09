import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { FilePlus2 } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState, ErrorState } from "@/components/common/States";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useIssuerRecord } from "@/hooks/useSkillChainData";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/issuer/credentials")({
  component: Page,
});

function Page() {
  const { data: issuer } = useIssuerRecord();
  const credentials = useQuery({
    queryKey: ["issuer-credentials", issuer?.id],
    enabled: !!issuer?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("credentials")
        .select("*")
        .eq("issuer_id", issuer!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Credentials"
        description="Credentials your organisation has issued on-chain."
      />
      <Button asChild>
        <Link to="/issuer/issue">
          <FilePlus2 className="mr-1 h-4 w-4" /> Issue credential
        </Link>
      </Button>

      {credentials.isError ? <ErrorState message="Could not load credentials." /> : null}

      {credentials.data && credentials.data.length === 0 ? (
        <EmptyState
          title="No credentials yet"
          description="Issue your first credential to register it on the blockchain."
        />
      ) : null}

      <div className="grid gap-3">
        {(credentials.data ?? []).map((c) => (
          <Card key={c.id} className="shadow-none">
            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
              <div className="min-w-0">
                <p className="font-medium">{c.title}</p>
                <p className="mt-1 break-all font-mono text-xs text-muted-foreground">{c.id}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {c.on_chain_confirmed
                    ? `Confirmed on ${c.blockchain_network ?? "chain"} · block ${c.block_number ?? "—"}`
                    : "Not confirmed on-chain"}
                </p>
              </div>
              <StatusBadge status={c.status} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
