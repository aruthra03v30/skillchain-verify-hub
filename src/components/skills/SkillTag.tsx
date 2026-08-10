import { BadgeCheck, Circle, CircleDot, Sparkles, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type SkillTone = "verified" | "ai" | "self" | "gap" | "partial";

const TONE: Record<SkillTone, { label: string; className: string; Icon: typeof BadgeCheck }> = {
  verified: {
    label: "Blockchain Verified",
    className: "bg-success/12 text-success border-success/30",
    Icon: BadgeCheck,
  },
  ai: { label: "AI Extracted", className: "bg-info/12 text-info border-info/30", Icon: Sparkles },
  self: {
    label: "Self Declared",
    className: "bg-muted text-muted-foreground border-border",
    Icon: Circle,
  },
  partial: {
    label: "Partial Match",
    className: "bg-warning/15 text-warning-foreground border-warning/40",
    Icon: CircleDot,
  },
  gap: {
    label: "Skill Gap",
    className: "bg-warning/15 text-warning-foreground border-warning/40",
    Icon: TriangleAlert,
  },
};

export function SkillTag({
  tone,
  label,
  className,
}: {
  tone: SkillTone;
  label?: string;
  className?: string;
}) {
  const meta = TONE[tone];
  const Icon = meta.Icon;
  return (
    <Badge variant="outline" className={cn("gap-1 font-medium", meta.className, className)}>
      <Icon className="h-3.5 w-3.5" />
      {label ?? meta.label}
    </Badge>
  );
}

export function SkillChip({
  name,
  tone,
  onClick,
}: {
  name: string;
  tone: SkillTone;
  onClick?: () => void;
}) {
  const meta = TONE[tone];
  const Icon = meta.Icon;
  const content = (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm",
        meta.className,
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {name}
    </span>
  );
  return onClick ? (
    <button type="button" onClick={onClick} className="text-left">
      {content}
    </button>
  ) : (
    content
  );
}
