import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { EventTypeBadge } from "@/components/EventTypeBadge";
import { CategoryBadge } from "@/components/CategoryBadge";
import { formatStars } from "@/lib/github";
import { formatDistanceToNow } from "date-fns";
import type { HookWithStats } from "@/lib/types";

interface Props {
  hook: HookWithStats;
}

export function HookCard({ hook }: Props) {
  const stats = hook.github_stats;
  const updatedDate = stats?.last_pushed_at
    ? formatDistanceToNow(new Date(stats.last_pushed_at), { addSuffix: true })
    : null;

  return (
    <Link href={`/hooks/${hook.slug}`} className="group block h-full">
      <Card className="h-full transition-shadow duration-200 group-hover:shadow-md">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {stats?.avatar_url && (
                <Image
                  src={stats.avatar_url}
                  alt="repo owner"
                  width={24}
                  height={24}
                  className="rounded-full flex-shrink-0"
                />
              )}
              <span className="font-semibold text-sm truncate group-hover:text-blue-600 transition-colors">
                {hook.name}
              </span>
            </div>
            {stats && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground flex-shrink-0">
                <Star className="h-3 w-3" />
                <span>{formatStars(stats.stars)}</span>
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-1 mt-1">
            {hook.event_types.map((et) => (
              <EventTypeBadge key={et} eventType={et} />
            ))}
          </div>
        </CardHeader>
        <CardContent className="pt-0 flex flex-col gap-3">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {hook.short_description}
          </p>
          <div className="flex items-center justify-between mt-auto">
            <div className="flex flex-wrap gap-1">
              {hook.categories.slice(0, 2).map((c) => (
                <CategoryBadge key={c} category={c} />
              ))}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              {stats?.language && (
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-blue-500 inline-block" />
                  {stats.language}
                </span>
              )}
            </div>
          </div>
          {updatedDate && (
            <p className="text-xs text-muted-foreground">
              Updated {updatedDate}
            </p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
