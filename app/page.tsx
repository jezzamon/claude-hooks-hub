import { Suspense } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { FeaturedRow } from "@/components/FeaturedRow";
import { BrowseSection } from "@/components/BrowseSection";
import { getHooksWithStats, getFeaturedHooks } from "@/lib/hooks-data";
import { getGitHubStats } from "@/lib/github";

export const revalidate = 3600;

export default async function HomePage() {
  const [allHooks, featuredRaw] = await Promise.all([
    getHooksWithStats(),
    Promise.resolve(getFeaturedHooks()),
  ]);

  const featured = await Promise.all(
    featuredRaw.map(async (h) => ({
      ...h,
      github_stats: await getGitHubStats(h.github_url),
    }))
  );

  return (
    <main className="min-h-screen bg-background">
      <section className="border-b bg-gradient-to-b from-muted/40 to-background px-6 py-16 text-center">
        <h1 className="text-4xl font-bold tracking-tight mb-3">
          Claude Hooks Hub
        </h1>
        <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-6">
          Discover and share lifecycle hooks for{" "}
          <a
            href="https://claude.ai/code"
            className="underline underline-offset-2"
            target="_blank"
            rel="noopener noreferrer"
          >
            Claude Code
          </a>
          . Automate your developer workflow with community-built hooks.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link href="/submit" className={buttonVariants()}>
            Submit a Hook
          </Link>
          <Link href="/about" className={buttonVariants({ variant: "outline" })}>
            What are hooks?
          </Link>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-6 py-10">
        {featured.length > 0 && <FeaturedRow hooks={featured} />}

        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-4">
          All Hooks
        </h2>

        <Suspense
          fallback={
            <div className="text-muted-foreground text-sm">Loading…</div>
          }
        >
          <BrowseSection hooks={allHooks} />
        </Suspense>
      </div>
    </main>
  );
}
