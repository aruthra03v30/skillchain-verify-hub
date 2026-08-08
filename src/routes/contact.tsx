import { createFileRoute } from "@tanstack/react-router";
import { Mail, MessageSquare } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card, CardContent } from "@/components/ui/card";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact SkillChain" },
      {
        name: "description",
        content: "Get in touch with the SkillChain team about credentials, verification or partnerships.",
      },
      { property: "og:title", content: "Contact SkillChain" },
      { property: "og:description", content: "Get in touch with the SkillChain team." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="font-display text-4xl font-semibold">Contact</h1>
        <p className="mt-3 text-muted-foreground">
          Questions about verification, issuing credentials, or partnering with SkillChain?
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <Card className="shadow-none">
            <CardContent className="p-6">
              <Mail className="h-5 w-5 text-primary" />
              <p className="mt-3 font-semibold">General enquiries</p>
              <p className="mt-1 text-sm text-muted-foreground">hello@skillchain.example</p>
            </CardContent>
          </Card>
          <Card className="shadow-none">
            <CardContent className="p-6">
              <MessageSquare className="h-5 w-5 text-primary" />
              <p className="mt-3 font-semibold">Organisation onboarding</p>
              <p className="mt-1 text-sm text-muted-foreground">issuers@skillchain.example</p>
            </CardContent>
          </Card>
        </div>
        <p className="mt-6 text-xs text-muted-foreground">
          Sample contact details — this is an academic project.
        </p>
      </div>
    </PublicLayout>
  );
}
