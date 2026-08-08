import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/States";

export const Route = createFileRoute("/recruiter/search")({
  component: Page,
});

function Page() {
  return (
    <>
      <PageHeader title="Search candidates" description="Find students with public profiles." />
      <EmptyState
        title="Module ready for content"
        description="This recruiter module is wired into the SkillChain routing, layout and access-control foundation. Its data screens are built out in the next iteration."
      />
    </>
  );
}
