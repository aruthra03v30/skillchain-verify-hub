import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { ChainConfigCard } from "@/components/blockchain/ChainConfigCard";
import { WalletConnect } from "@/components/blockchain/WalletConnect";

export const Route = createFileRoute("/issuer/settings")({
  component: Page,
});

function Page() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Organisation account and blockchain configuration."
      />
      <WalletConnect />
      <ChainConfigCard />
    </div>
  );
}
