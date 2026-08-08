import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/States";

export const Route = createFileRoute("/admin/verification")({
  component: Page,
});

function Page() {
  return (
    <>
      <PageHeader title="Verification activity" description="Recent verification lookups." />
      <EmptyState
        title="Module ready for content"
        description="This admin module is wired into the SkillChain routing, layout and access-control foundation. Its data screens are built out in the next iteration."
      />
    </>
  );
}
