import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/States";

export const Route = createFileRoute("/issuer/profile")({
  component: Page,
});

function Page() {
  return (
    <>
      <PageHeader title="Organisation profile" description="Your organisation details and approval status." />
      <EmptyState
        title="Module ready for content"
        description="This issuer module is wired into the SkillChain routing, layout and access-control foundation. Its data screens are built out in the next iteration."
      />
    </>
  );
}
