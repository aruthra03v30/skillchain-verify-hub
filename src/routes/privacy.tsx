import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/layout/PublicLayout";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — SkillChain" },
      {
        name: "description",
        content: "How SkillChain handles student, issuer and recruiter data and profile visibility.",
      },
      { property: "og:title", content: "Privacy Policy — SkillChain" },
      { property: "og:description", content: "How SkillChain handles your data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="font-display text-4xl font-semibold">Privacy</h1>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            SkillChain stores the information you enter: profile details, education, skills,
            projects, internships and credentials issued to you.
          </p>
          <p>
            A student profile is private by default. Recruiters can only see a student's profile,
            skills, education, projects, internships and credentials after the student turns on
            public profile visibility in settings.
          </p>
          <p>
            Contact details such as phone number are never shown on the public credential
            verification page. That page returns only the credential, the student's name, the
            issuing organisation, the dates and the current status.
          </p>
          <p>
            Access rules are enforced in the database, not just in the interface. Issuers can only
            manage credentials they issued, and administrators have oversight access for platform
            moderation.
          </p>
          <p>This is an academic project and the policy text above is illustrative.</p>
        </div>
      </div>
    </PublicLayout>
  );
}
