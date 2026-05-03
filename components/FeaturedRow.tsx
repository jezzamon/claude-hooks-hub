import { HookCard } from "@/components/HookCard";
import type { HookWithStats } from "@/lib/types";

interface Props {
  hooks: HookWithStats[];
}

export function FeaturedRow({ hooks }: Props) {
  if (hooks.length === 0) return null;
  return (
    <section className="mb-8">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">
        Featured
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {hooks.map((hook) => (
          <HookCard key={hook.id} hook={hook} />
        ))}
      </div>
    </section>
  );
}
