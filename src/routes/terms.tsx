import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/layout/PublicLayout";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Use — SkillChain" },
      {
        name: "description",
        content: "Terms governing use of the SkillChain credential verification platform.",
      },
      { property: "og:title", content: "Terms of Use — SkillChain" },
      { property: "og:description", content: "Terms governing use of SkillChain." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="font-display text-4xl font-semibold">Terms of use</h1>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            Students are responsible for the accuracy of the information they enter. Issuing
            organisations are responsible for the credentials and verifications they record.
          </p>
          <p>
            A verification result reflects the current state recorded by the issuing organisation.
            A credential may later be marked expired or revoked by its issuer.
          </p>
          <p>
            Misrepresenting an organisation, issuing credentials you are not authorised to issue, or
            scraping student data is prohibited and may result in account removal.
          </p>
          <p>This is an academic project and the terms above are illustrative.</p>
        </div>
      </div>
    </PublicLayout>
  );
}
