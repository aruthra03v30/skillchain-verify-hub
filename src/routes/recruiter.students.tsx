import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/States";

export const Route = createFileRoute("/recruiter/students")({
  component: Page,
});

function Page() {
  return (
    <>
      <PageHeader title="Candidates" description="Public student profiles you can review." />
      <EmptyState
        title="Module ready for content"
        description="This recruiter module is wired into the SkillChain routing, layout and access-control foundation. Its data screens are built out in the next iteration."
      />
    </>
  );
}
