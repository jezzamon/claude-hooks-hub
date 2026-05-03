import { HookCard } from "@/components/HookCard";
import type { HookWithStats } from "@/lib/types";

interface Props {
  hooks: HookWithStats[];
}

export function HookCardGrid({ hooks }: Props) {
  if (hooks.length === 0) {
    return (
      <div className="col-span-full py-16 text-center text-muted-foreground">
        No hooks match your filters. Try adjusting or clearing them.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {hooks.map((hook) => (
        <HookCard key={hook.id} hook={hook} />
      ))}
    </div>
  );
}
