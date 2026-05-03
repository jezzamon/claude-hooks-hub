import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Star, GitFork, ExternalLink, ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { EventTypeBadge } from "@/components/EventTypeBadge";
import { CategoryBadge } from "@/components/CategoryBadge";
import { InstallSnippet } from "@/components/InstallSnippet";
import { HookCard } from "@/components/HookCard";
import {
  getAllSlugs,
  getHookWithStats,
  getHooksWithStats,
} from "@/lib/hooks-data";
import { formatStars } from "@/lib/github";
import { formatDistanceToNow } from "date-fns";
import type { EventType } from "@/lib/types";

export const revalidate = 21600;

export async function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function HookDetailPage({ params }: Props) {
  const { slug } = await params;
  const hook = await getHookWithStats(slug);
  if (!hook) notFound();

  const allHooks = await getHooksWithStats();
  const related = allHooks
    .filter(
      (h) =>
        h.slug !== slug &&
        h.event_types.some((et) => hook.event_types.includes(et as EventType))
    )
    .slice(0, 4);

  const stats = hook.github_stats;

  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-6 py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> All hooks
        </Link>

        <div className="flex items-start gap-4 mb-4">
          {stats?.avatar_url && (
            <Image
              src={stats.avatar_url}
              alt="repo owner"
              width={40}
              height={40}
              className="rounded-full flex-shrink-0 mt-1"
            />
          )}
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight">{hook.name}</h1>
            <p className="text-muted-foreground mt-1">{hook.short_description}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {hook.event_types.map((et) => (
            <EventTypeBadge key={et} eventType={et} />
          ))}
          {hook.categories.map((c) => (
            <CategoryBadge key={c} category={c} />
          ))}
        </div>

        {stats && (
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground border rounded-lg px-4 py-3 mb-6 bg-muted/30">
            <span className="flex items-center gap-1">
              <Star className="h-4 w-4" /> {formatStars(stats.stars)} stars
            </span>
            <span className="flex items-center gap-1">
              <GitFork className="h-4 w-4" /> {stats.forks} forks
            </span>
            {stats.language && (
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-blue-500 inline-block" />
                {stats.language}
              </span>
            )}
            {stats.license && <span>{stats.license}</span>}
            {stats.last_pushed_at && (
              <span>
                Updated{" "}
                {formatDistanceToNow(new Date(stats.last_pushed_at), {
                  addSuffix: true,
                })}
              </span>
            )}
          </div>
        )}

        <a
          href={hook.github_url}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ size: "lg" }) + " mb-8 w-full sm:w-auto"}
        >
          <ExternalLink className="h-4 w-4 mr-2" /> View on GitHub
        </a>

        {hook.long_description && (
          <section className="mb-8 prose prose-sm max-w-none">
            <div
              dangerouslySetInnerHTML={{
                __html: hook.long_description
                  .replace(/\n/g, "<br />")
                  .replace(/## (.+)/g, "<h2>$1</h2>")
                  .replace(/```(\w*)\n([\s\S]*?)```/g, "<pre><code>$2</code></pre>"),
              }}
            />
          </section>
        )}

        {hook.install_snippet && (
          <section className="mb-8">
            <h2 className="text-base font-semibold mb-3">Install Snippet</h2>
            <InstallSnippet snippet={hook.install_snippet} />
          </section>
        )}

        {hook.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {hook.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground border"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {related.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">
              Related Hooks
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {related.map((h) => (
                <HookCard key={h.id} hook={h} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
