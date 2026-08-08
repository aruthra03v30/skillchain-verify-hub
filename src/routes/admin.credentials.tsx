import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/States";

export const Route = createFileRoute("/admin/credentials")({
  component: Page,
});

function Page() {
  return (
    <>
      <PageHeader title="Credentials" description="All credentials on the platform." />
      <EmptyState
        title="Module ready for content"
        description="This admin module is wired into the SkillChain routing, layout and access-control foundation. Its data screens are built out in the next iteration."
      />
    </>
  );
}
