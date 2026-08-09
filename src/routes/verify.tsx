import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { VerifyPanel } from "@/components/blockchain/VerifyPanel";

type Search = { credentialId?: string | undefined };

export const Route = createFileRoute("/verify")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    credentialId: typeof search["credentialId"] === "string" ? search["credentialId"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Verify a Credential — SkillChain" },
      {
        name: "description",
        content:
          "Verify a SkillChain credential by ID or by uploading the certificate. Document hashes are checked against the blockchain record.",
      },
      { property: "og:title", content: "Verify a Credential — SkillChain" },
      {
        property: "og:description",
        content: "Blockchain-backed credential verification for recruiters and organisations.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VerifyPage,
});

function VerifyPage() {
  const { credentialId } = Route.useSearch();
  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="font-display text-4xl font-semibold">Verify a credential</h1>
        <p className="mt-3 text-muted-foreground">
          Enter the credential ID from the certificate or QR code, or upload the document itself to
          check its SHA-256 fingerprint against the blockchain record.
        </p>
        <div className="mt-8">
          <VerifyPanel initialCredentialId={credentialId ?? ""} />
        </div>
      </div>
    </PublicLayout>
  );
}
