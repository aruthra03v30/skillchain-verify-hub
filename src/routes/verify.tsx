import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Search, ShieldQuestion, QrCode } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/common/StatusBadge";
import { PhaseNotice } from "@/components/common/PhaseNotice";
import { ErrorState } from "@/components/common/States";
import { supabase } from "@/integrations/supabase/client";
import { BLOCKCHAIN_ENABLED } from "@/lib/types";

export const Route = createFileRoute("/verify")({
  head: () => ({
    meta: [
      { title: "Verify a Credential — SkillChain" },
      {
        name: "description",
        content:
          "Enter a SkillChain credential ID to see the credential, student, issuing organisation, issue date, expiry date and current status.",
      },
      { property: "og:title", content: "Verify a Credential — SkillChain" },
      {
        property: "og:description",
        content: "Public credential lookup for recruiters and organisations.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VerifyPage,
});

type VerifyResult = {
  id: string;
  title: string;
  credential_type: string;
  description: string | null;
  issue_date: string | null;
  expiry_date: string | null;
  status: string;
  document_hash: string | null;
  student_name: string;
  issuer_name: string;
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function VerifyPage() {
  const [credentialId, setCredentialId] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const lookup = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase.rpc("verify_credential", { _credential_id: id });
      if (error) throw error;
      return (data?.[0] ?? null) as VerifyResult | null;
    },
  });

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = credentialId.trim();
    if (!value) {
      setFormError("Enter a credential ID.");
      return;
    }
    if (!UUID_RE.test(value)) {
      setFormError("A SkillChain credential ID looks like 8-4-4-4-12 hexadecimal characters.");
      return;
    }
    setFormError(null);
    lookup.mutate(value);
  }

  const result = lookup.data;

  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="font-display text-4xl font-semibold">Verify a credential</h1>
        <p className="mt-3 text-muted-foreground">
          Enter the credential ID printed on the certificate or shared by the candidate.
        </p>

        <Card className="mt-8 shadow-none">
          <CardContent className="p-6">
            <form onSubmit={onSubmit} className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="flex-1">
                <Label htmlFor="credential-id">Credential ID</Label>
                <Input
                  id="credential-id"
                  value={credentialId}
                  onChange={(e) => setCredentialId(e.target.value)}
                  placeholder="00000000-0000-0000-0000-000000000000"
                  className="mt-2 font-mono"
                  aria-invalid={!!formError}
                />
              </div>
              <Button type="submit" disabled={lookup.isPending} className="sm:w-40">
                <Search className="mr-1 h-4 w-4" />
                {lookup.isPending ? "Checking…" : "Verify"}
              </Button>
            </form>
            {formError ? <p className="mt-3 text-sm text-destructive">{formError}</p> : null}
            <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <QrCode className="h-4 w-4" /> QR scanning will be added in a later phase.
            </div>
          </CardContent>
        </Card>

        {lookup.isError ? (
          <div className="mt-6">
            <ErrorState message="The credential lookup failed. Please try again." />
          </div>
        ) : null}

        {lookup.isSuccess && !result ? (
          <Card className="mt-6 border-destructive/30 shadow-none">
            <CardContent className="flex items-start gap-3 p-6">
              <ShieldQuestion className="h-5 w-5 text-destructive" />
              <div>
                <p className="font-semibold">No credential found</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  No credential with that ID exists on SkillChain. Check the ID and try again.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {result ? (
          <Card className="mt-6 shadow-none">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CardTitle className="font-display text-xl">{result.title}</CardTitle>
                <StatusBadge status={result.status} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4 p-6 pt-0">
              <dl className="grid gap-4 sm:grid-cols-2">
                <Field label="Credential ID" value={result.id} mono />
                <Field label="Type" value={result.credential_type} />
                <Field label="Student" value={result.student_name} />
                <Field label="Issuer" value={result.issuer_name} />
                <Field label="Issue date" value={result.issue_date ?? "—"} />
                <Field label="Expiry date" value={result.expiry_date ?? "No expiry"} />
                <Field label="Document hash" value={result.document_hash ?? "Not recorded"} mono />
                <Field
                  label="Verification result"
                  value={
                    result.status === "valid"
                      ? "Recorded as valid by the issuing organisation"
                      : `Recorded as ${result.status.replace(/_/g, " ")}`
                  }
                />
              </dl>
              {result.description ? (
                <p className="text-sm text-muted-foreground">{result.description}</p>
              ) : null}
              {!BLOCKCHAIN_ENABLED ? (
                <PhaseNotice title="This result is not blockchain verified">
                  The status above comes from the SkillChain database as recorded by the issuing
                  organisation. On-chain verification and document hash comparison will be added
                  when the credential smart contract is connected.
                </PhaseNotice>
              ) : null}
            </CardContent>
          </Card>
        ) : null}
      </div>
    </PublicLayout>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className={`mt-1 break-all text-sm ${mono ? "font-mono" : ""}`}>{value}</dd>
    </div>
  );
}
