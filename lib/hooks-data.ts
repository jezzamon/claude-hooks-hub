import hooksJson from "@/data/hooks.json";
import type { Hook, EventType, Category, SortOption, HookWithStats } from "@/lib/types";
import { getGitHubStats } from "@/lib/github";

const hooks: Hook[] = hooksJson as Hook[];

export function getHooks(): Hook[] {
  return hooks;
}

export function getHookBySlug(slug: string): Hook | undefined {
  return hooks.find((h) => h.slug === slug);
}

export function getFeaturedHooks(): Hook[] {
  return hooks.filter((h) => h.featured).slice(0, 3);
}

export function getAllSlugs(): string[] {
  return hooks.map((h) => h.slug);
}

export function filterHooks(
  allHooks: HookWithStats[],
  {
    eventTypes,
    categories,
    sort,
    query,
  }: {
    eventTypes: EventType[];
    categories: Category[];
    sort: SortOption;
    query: string;
  }
): HookWithStats[] {
  let filtered = allHooks;

  if (eventTypes.length > 0) {
    filtered = filtered.filter((h) =>
      h.event_types.some((e) => eventTypes.includes(e))
    );
  }

  if (categories.length > 0) {
    filtered = filtered.filter((h) =>
      h.categories.some((c) => categories.includes(c))
    );
  }

  if (query.trim()) {
    const q = query.toLowerCase();
    filtered = filtered.filter(
      (h) =>
        h.name.toLowerCase().includes(q) ||
        h.short_description.toLowerCase().includes(q) ||
        h.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  filtered = [...filtered].sort((a, b) => {
    if (sort === "stars") {
      return (b.github_stats?.stars ?? 0) - (a.github_stats?.stars ?? 0);
    }
    if (sort === "updated") {
      const aDate = a.github_stats?.last_pushed_at ?? a.added_at;
      const bDate = b.github_stats?.last_pushed_at ?? b.added_at;
      return new Date(bDate).getTime() - new Date(aDate).getTime();
    }
    // newest
    return new Date(b.added_at).getTime() - new Date(a.added_at).getTime();
  });

  return filtered;
}

export async function getHooksWithStats(): Promise<HookWithStats[]> {
  const results = await Promise.all(
    hooks.map(async (hook) => {
      const stats = await getGitHubStats(hook.github_url);
      return { ...hook, github_stats: stats };
    })
  );
  return results;
}

export async function getHookWithStats(slug: string): Promise<HookWithStats | null> {
  const hook = getHookBySlug(slug);
  if (!hook) return null;
  const stats = await getGitHubStats(hook.github_url);
  return { ...hook, github_stats: stats };
}
