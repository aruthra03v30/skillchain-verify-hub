import { Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

/**
 * Used everywhere a blockchain-dependent capability is surfaced.
 * Blockchain issuance/verification is not implemented in this phase.
 */
export function PhaseNotice({
  title = "Coming in the next phase",
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <Alert className="border-info/30 bg-info/8">
      <Info className="h-4 w-4 text-info" />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription className="text-muted-foreground">{children}</AlertDescription>
    </Alert>
  );
}
