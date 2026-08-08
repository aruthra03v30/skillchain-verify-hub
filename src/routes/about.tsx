import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/layout/PublicLayout";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About SkillChain — Credential Verification for Students" },
      {
        name: "description",
        content:
          "SkillChain is a student credential and internship verification platform connecting students, issuing organisations and recruiters.",
      },
      { property: "og:title", content: "About SkillChain" },
      {
        property: "og:description",
        content: "Why SkillChain exists and how verified student credentials work.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="font-display text-4xl font-semibold">About SkillChain</h1>
        <div className="mt-6 space-y-5 text-muted-foreground">
          <p>
            Hiring decisions still rely heavily on claims that nobody checks. A résumé lists skills,
            internships and certificates, but the recruiter has no reliable way to confirm which of
            them an organisation actually stands behind.
          </p>
          <p>
            SkillChain gives students one structured profile and gives authorised organisations —
            colleges, universities, training institutes and companies — a way to confirm the parts
            of that profile they can vouch for. Recruiters then see a clear separation between
            verified evidence and self-declared claims.
          </p>
          <h2 className="pt-4 font-display text-2xl font-semibold text-foreground">
            Current status
          </h2>
          <p>
            This release is the platform foundation: authentication, role-based access, the student,
            issuer, recruiter and admin workspaces, the credential data model and the public
            credential lookup page.
          </p>
          <p>
            Blockchain anchoring, SHA-256 document hashing, QR generation and AI skill matching are
            planned phases. SkillChain does not display a credential as blockchain verified until a
            real smart contract is connected.
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}
