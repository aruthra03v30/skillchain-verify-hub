import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState, ErrorState } from "@/components/common/States";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Card, CardContent } from "@/components/ui/card";
import { CredentialQr } from "@/components/blockchain/CredentialQr";
import { useStudentRecord, useStudentCredentials } from "@/hooks/useSkillChainData";

export const Route = createFileRoute("/student/credentials")({
  component: Page,
});

function Page() {
  const { data: student } = useStudentRecord();
  const credentials = useStudentCredentials(student?.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Credentials"
        description="Credentials issued to you and their blockchain status."
      />

      {credentials.isError ? <ErrorState message="Could not load your credentials." /> : null}

      {credentials.data && credentials.data.length === 0 ? (
        <EmptyState
          title="No credentials yet"
          description="Credentials issued to you by verified organisations will appear here."
        />
      ) : null}

      <div className="grid gap-4">
        {(credentials.data ?? []).map((c) => (
          <Card key={c.id} className="shadow-none">
            <CardContent className="grid gap-5 p-5 sm:grid-cols-[1fr_auto]">
              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <p className="font-medium">{c.title}</p>
                  <StatusBadge status={c.status} />
                </div>
                <p className="break-all font-mono text-xs text-muted-foreground">{c.id}</p>
                <p className="text-xs text-muted-foreground">
                  {c.on_chain_confirmed
                    ? `Blockchain verified on ${c.blockchain_network ?? "chain"} · tx ${
                        c.blockchain_transaction_id?.slice(0, 14) ?? ""
                      }…`
                    : "Not confirmed on-chain"}
                </p>
                {c.description ? (
                  <p className="text-sm text-muted-foreground">{c.description}</p>
                ) : null}
              </div>
              <CredentialQr credentialId={c.id} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
