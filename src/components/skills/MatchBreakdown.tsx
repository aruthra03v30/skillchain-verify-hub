import { Progress } from "@/components/ui/progress";
import { SkillTag } from "@/components/skills/SkillTag";
import type { MatchResult, SkillMatch } from "@/lib/skills/matching";

function group(matches: SkillMatch[], kinds: SkillMatch["kind"][]) {
  return matches.filter((m) => kinds.includes(m.kind));
}

export function MatchBreakdown({
  result,
  compact = false,
}: {
  result: MatchResult;
  compact?: boolean;
}) {
  const matched = group(result.requiredMatches, ["verified", "self_declared"]);
  const partial = group(result.requiredMatches, ["partial"]);
  const missing = group(result.requiredMatches, ["missing"]);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-sm text-muted-foreground">Match score</p>
          <p className="font-display text-2xl font-semibold">{result.score}%</p>
        </div>
        <Progress value={result.score} />
        <p className="text-xs text-muted-foreground">{result.explanation}</p>
      </div>

      {matched.length ? (
        <div>
          <p className="mb-2 text-sm font-medium">Matched skills</p>
          <div className="flex flex-wrap gap-2">
            {matched.map((m) => (
              <SkillTag
                key={m.required}
                tone={m.kind === "verified" ? "verified" : "self"}
                label={m.required}
              />
            ))}
          </div>
        </div>
      ) : null}

      {partial.length ? (
        <div>
          <p className="mb-2 text-sm font-medium">Partially matched</p>
          <div className="flex flex-wrap gap-2">
            {partial.map((m) => (
              <SkillTag
                key={m.required}
                tone="partial"
                label={`${m.required} (via ${m.matchedWith})`}
              />
            ))}
          </div>
        </div>
      ) : null}

      {missing.length ? (
        <div>
          <p className="mb-2 text-sm font-medium">Missing skills</p>
          <div className="flex flex-wrap gap-2">
            {missing.map((m) => (
              <SkillTag key={m.required} tone="gap" label={m.required} />
            ))}
          </div>
        </div>
      ) : null}

      {!compact && result.preferredMatches.length ? (
        <div>
          <p className="mb-2 text-sm font-medium">Preferred skills</p>
          <div className="flex flex-wrap gap-2">
            {result.preferredMatches.map((m) => (
              <SkillTag
                key={m.required}
                tone={m.kind === "verified" ? "verified" : m.kind === "self_declared" ? "self" : "gap"}
                label={m.required}
              />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
