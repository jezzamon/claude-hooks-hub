"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { FilterBar } from "@/components/FilterBar";
import { HookCardGrid } from "@/components/HookCardGrid";
import { filterHooks } from "@/lib/hooks-data";
import type { HookWithStats, EventType, Category, SortOption } from "@/lib/types";

interface Props {
  hooks: HookWithStats[];
}

export function BrowseSection({ hooks }: Props) {
  const searchParams = useSearchParams();

  const eventTypes = searchParams.getAll("event") as EventType[];
  const categories = searchParams.getAll("category") as Category[];
  const sort = (searchParams.get("sort") as SortOption) ?? "stars";
  const query = searchParams.get("q") ?? "";

  const filtered = useMemo(
    () => filterHooks(hooks, { eventTypes, categories, sort, query }),
    [hooks, eventTypes, categories, sort, query]
  );

  return (
    <>
      <FilterBar />
      <HookCardGrid hooks={filtered} />
    </>
  );
}
