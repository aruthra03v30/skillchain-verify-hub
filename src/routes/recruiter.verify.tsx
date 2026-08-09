import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { VerifyPanel } from "@/components/blockchain/VerifyPanel";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/recruiter/verify")({
  component: Page,
});

function Page() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Verify credential"
        description="Check a candidate's credential by ID or by uploading their certificate."
      />
      <Alert>
        <ShieldCheck className="h-4 w-4" />
        <AlertTitle>Read-only verification</AlertTitle>
        <AlertDescription className="text-muted-foreground">
          Recruiters can verify credentials but can never issue, edit or revoke them — those actions
          are restricted to the issuing organisation's authorized wallet.
        </AlertDescription>
      </Alert>
      <VerifyPanel />
    </div>
  );
}
