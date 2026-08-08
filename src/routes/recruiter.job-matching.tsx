import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/States";

export const Route = createFileRoute("/recruiter/job-matching")({
  component: Page,
});

function Page() {
  return (
    <>
      <PageHeader title="Job matching" description="Match a job description against verified skills." />
      <EmptyState
        title="Module ready for content"
        description="This recruiter module is wired into the SkillChain routing, layout and access-control foundation. Its data screens are built out in the next iteration."
      />
    </>
  );
}
