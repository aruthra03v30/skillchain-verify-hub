import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { STATUS_LABEL } from "@/lib/types";

type Tone = "success" | "warning" | "danger" | "info" | "neutral";

const TONE_BY_STATUS: Record<string, Tone> = {
  verified: "success",
  valid: "success",
  approved: "success",
  pending: "info",
  self_declared: "warning",
  expired: "warning",
  rejected: "danger",
  revoked: "danger",
  tampered: "danger",
};

const TONE_CLASS: Record<Tone, string> = {
  success: "bg-success/12 text-success border-success/30",
  warning: "bg-warning/15 text-warning-foreground border-warning/40",
  danger: "bg-destructive/12 text-destructive border-destructive/30",
  info: "bg-info/12 text-info border-info/30",
  neutral: "bg-muted text-muted-foreground border-border",
};

export function StatusBadge({
  status,
  className,
}: {
  status: string | null | undefined;
  className?: string;
}) {
  const key = (status ?? "unknown").toLowerCase();
  const tone = TONE_BY_STATUS[key] ?? "neutral";
  const label = STATUS_LABEL[key] ?? key.replace(/_/g, " ");
  return (
    <Badge variant="outline" className={cn("font-medium capitalize", TONE_CLASS[tone], className)}>
      {label}
    </Badge>
  );
}
