"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback, useTransition } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { EVENT_TYPES, EVENT_TYPE_CONFIG } from "@/constants/event-types";
import { CATEGORIES, CATEGORY_CONFIG } from "@/constants/categories";
import type { EventType, Category, SortOption } from "@/lib/types";
import { cn } from "@/lib/utils";

function useFilters() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const eventTypes = (searchParams.getAll("event") as EventType[]) ?? [];
  const categories = (searchParams.getAll("category") as Category[]) ?? [];
  const sort = (searchParams.get("sort") as SortOption) ?? "stars";
  const query = searchParams.get("q") ?? "";

  const hasActiveFilters =
    eventTypes.length > 0 || categories.length > 0 || query !== "";

  function updateParams(updates: Record<string, string | string[]>) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(updates)) {
      if (Array.isArray(value)) {
        value.forEach((v) => params.append(key, v));
      } else if (value) {
        params.set(key, value);
      }
    }
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    });
  }

  function toggleEventType(et: EventType) {
    const next = eventTypes.includes(et)
      ? eventTypes.filter((e) => e !== et)
      : [...eventTypes, et];
    updateParams({ event: next, category: categories, sort, q: query });
  }

  function toggleCategory(cat: Category) {
    const next = categories.includes(cat)
      ? categories.filter((c) => c !== cat)
      : [...categories, cat];
    updateParams({ event: eventTypes, category: next, sort, q: query });
  }

  function setSort(s: SortOption) {
    updateParams({ event: eventTypes, category: categories, sort: s, q: query });
  }

  function setQuery(q: string) {
    updateParams({ event: eventTypes, category: categories, sort, q });
  }

  function clearAll() {
    updateParams({ sort });
  }

  return {
    eventTypes,
    categories,
    sort,
    query,
    hasActiveFilters,
    isPending,
    toggleEventType,
    toggleCategory,
    setSort,
    setQuery,
    clearAll,
  };
}

function FilterChips() {
  const { eventTypes, categories, toggleEventType, toggleCategory } =
    useFilters();

  return (
    <div className="space-y-3">
      <div>
        <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">
          Event Type
        </p>
        <div className="flex flex-wrap gap-2">
          {EVENT_TYPES.map((et) => (
            <button
              key={et}
              onClick={() => toggleEventType(et)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                eventTypes.includes(et)
                  ? EVENT_TYPE_CONFIG[et].color
                  : "border-border bg-background text-muted-foreground hover:bg-muted"
              )}
            >
              {EVENT_TYPE_CONFIG[et].label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">
          Category
        </p>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => toggleCategory(cat)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                categories.includes(cat)
                  ? CATEGORY_CONFIG[cat].color
                  : "border-border bg-background text-muted-foreground hover:bg-muted"
              )}
            >
              {CATEGORY_CONFIG[cat].label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function FilterBar() {
  const { sort, query, hasActiveFilters, setSort, setQuery, clearAll } =
    useFilters();

  return (
    <div className="flex flex-col gap-3 mb-6">
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search hooks..."
            className="pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Select value={sort} onValueChange={(v) => setSort(v as SortOption)}>
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="stars">Most Stars</SelectItem>
            <SelectItem value="updated">Recently Updated</SelectItem>
            <SelectItem value="newest">Newest</SelectItem>
          </SelectContent>
        </Select>
        {/* Mobile filter sheet */}
        <Sheet>
          <SheetTrigger
            render={
              <Button variant="outline" size="icon" className="md:hidden" />
            }
          >
            <SlidersHorizontal className="h-4 w-4" />
          </SheetTrigger>
          <SheetContent side="bottom" className="h-auto pb-8">
            <SheetHeader className="mb-4">
              <SheetTitle>Filters</SheetTitle>
            </SheetHeader>
            <FilterChips />
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop filter chips */}
      <div className="hidden md:block">
        <FilterChips />
      </div>

      {hasActiveFilters && (
        <button
          onClick={clearAll}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors w-fit"
        >
          <X className="h-3 w-3" /> Clear filters
        </button>
      )}
    </div>
  );
}
