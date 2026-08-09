import { CheckCircle2, CircleSlash, Clock, FileWarning, HelpCircle, XCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CredentialQr } from "@/components/blockchain/CredentialQr";
import { networkName } from "@/lib/blockchain/config";
import type { VerificationResultData, VerificationOutcome } from "@/lib/blockchain/verify";

const PRESENTATION: Record<
  VerificationOutcome,
  { icon: LucideIcon; label: string; tone: string; blurb: string }
> = {
  valid: {
    icon: CheckCircle2,
    label: "✅ Credential Authentic",
    tone: "border-success/40 bg-success/8 text-success",
    blurb: "The credential is registered on the blockchain and has not been revoked or expired.",
  },
  tampered: {
    icon: FileWarning,
    label: "❌ Document Integrity Check Failed",
    tone: "border-destructive/40 bg-destructive/8 text-destructive",
    blurb:
      "The SHA-256 hash of the uploaded document does not match the hash recorded on the blockchain. The document has been altered or belongs to a different credential.",
  },
  revoked: {
    icon: CircleSlash,
    label: "🔴 Credential Revoked",
    tone: "border-destructive/40 bg-destructive/8 text-destructive",
    blurb: "The issuing organisation revoked this credential. The blockchain record is kept for audit.",
  },
  expired: {
    icon: Clock,
    label: "🟡 Credential Expired",
    tone: "border-warning/50 bg-warning/10 text-warning-foreground",
    blurb: "The credential was genuine but its expiry date has passed.",
  },
  pending: {
    icon: HelpCircle,
    label: "🟡 Not Blockchain Verified",
    tone: "border-warning/50 bg-warning/10 text-warning-foreground",
    blurb:
      "This credential exists in the SkillChain database but no confirmed blockchain record could be read. It is not blockchain verified.",
  },
  not_found: {
    icon: XCircle,
    label: "❌ Credential Not Found",
    tone: "border-border bg-muted text-muted-foreground",
    blurb: "No credential with that identifier or document hash exists.",
  },
};

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className={`mt-1 break-all text-sm ${mono ? "font-mono" : ""}`}>{value}</dd>
    </div>
  );
}

export function VerificationResult({ result }: { result: VerificationResultData }) {
  const p = PRESENTATION[result.outcome];
  const Icon = p.icon;
  const { db, chain } = result;

  return (
    <div className="space-y-4">
      <div className={`flex items-start gap-3 rounded-lg border p-5 ${p.tone}`}>
        <Icon className="mt-0.5 h-6 w-6 shrink-0" />
        <div>
          <p className="font-display text-lg font-semibold">{p.label}</p>
          <p className="mt-1 text-sm opacity-90">{p.blurb}</p>
        </div>
      </div>

      {result.outcome !== "not_found" && (db || chain) ? (
        <Card className="shadow-none">
          <CardContent className="space-y-5 p-6">
            <dl className="grid gap-4 sm:grid-cols-2">
              <Field label="Credential ID" value={db?.id ?? "—"} mono />
              <Field label="Credential type" value={db?.credential_type ?? chain?.credentialType ?? "—"} />
              <Field label="Title" value={db?.title ?? "—"} />
              <Field label="Student reference" value={db?.student_name ?? "Hidden (on-chain reference only)"} />
              <Field label="Issuer" value={db?.issuer_name ?? "—"} />
              <Field
                label="Issuer wallet address"
                value={chain?.issuer ?? db?.wallet_address ?? "Not recorded"}
                mono
              />
              <Field label="Issue date" value={db?.issue_date ?? "—"} />
              <Field label="Expiry date" value={db?.expiry_date ?? "No expiry"} />
              <Field label="Credential status" value={result.outcome.replace(/_/g, " ")} />
              <Field
                label="Blockchain network"
                value={db?.blockchain_network ?? networkName(db?.chain_id ?? null)}
              />
              <Field
                label="Blockchain transaction hash"
                value={db?.blockchain_transaction_id ?? "Not recorded"}
                mono
              />
              <Field label="Contract address" value={db?.contract_address ?? "—"} mono />
              <Field
                label="Document hash (on-chain)"
                value={chain?.storedDocumentHash ?? db?.document_hash ?? "—"}
                mono
              />
              {result.uploadedHash ? (
                <Field label="Uploaded document hash" value={result.uploadedHash} mono />
              ) : null}
            </dl>

            {db?.description ? (
              <p className="text-sm text-muted-foreground">{db.description}</p>
            ) : null}

            {db ? (
              <div className="flex flex-wrap items-center gap-6 border-t border-border pt-5">
                <CredentialQr credentialId={db.id} size={140} />
                <p className="max-w-sm text-xs text-muted-foreground">
                  Scan or share this QR code to open the public verification page for this
                  credential. It contains only the verification URL.
                </p>
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      {result.chainError ? (
        <Alert>
          <HelpCircle className="h-4 w-4" />
          <AlertTitle>Blockchain not reachable</AlertTitle>
          <AlertDescription className="text-muted-foreground">
            {result.chainError} Results above come from the SkillChain database only and are not
            blockchain verified.
          </AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
