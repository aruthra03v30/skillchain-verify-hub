import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PhaseNotice } from "@/components/common/PhaseNotice";

const FLOW = [
  {
    title: "1. The student builds a profile",
    body: "Education, skills, projects and internships are added by the student. Everything starts as self-declared.",
  },
  {
    title: "2. An issuer confirms the record",
    body: "An authorised organisation reviews the student's internship or achievement and marks it verified or rejected.",
  },
  {
    title: "3. A credential is created",
    body: "The issuer records a credential with a title, type, issue date, optional expiry and a document hash field.",
  },
  {
    title: "4. Anyone can verify it",
    body: "A credential ID can be looked up on the public verification page, which returns the credential, student, issuer, dates and current status.",
  },
  {
    title: "5. Recruiters act on evidence",
    body: "Recruiters review public profiles where verified items are clearly distinguished from self-declared ones.",
  },
];

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How SkillChain Works — Student to Recruiter Verification" },
      {
        name: "description",
        content:
          "Follow a credential from student profile to issuer confirmation, credential creation, public verification and recruiter review.",
      },
      { property: "og:title", content: "How SkillChain Works" },
      {
        property: "og:description",
        content: "Student → Issuer → Credential → Verification → Recruiter.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HowItWorksPage,
});

function HowItWorksPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="font-display text-4xl font-semibold">How it works</h1>
        <p className="mt-3 text-muted-foreground">
          Student → Issuer → Credential → Verification → Recruiter
        </p>
        <ol className="mt-10 space-y-6">
          {FLOW.map((step) => (
            <li key={step.title} className="surface-panel p-6">
              <h2 className="font-display text-lg font-semibold">{step.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10">
          <PhaseNotice title="Blockchain verification is a planned phase">
            The credential model already stores a document hash, transaction ID, network and wallet
            address so a smart contract can be attached later. Those fields stay empty until real
            blockchain issuance is implemented — SkillChain will never show a fabricated
            transaction.
          </PhaseNotice>
        </div>
      </div>
    </PublicLayout>
  );
}
