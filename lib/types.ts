export type EventType =
  | "PreToolUse"
  | "PostToolUse"
  | "Stop"
  | "Notification"
  | "SubagentStop";

export type Category =
  | "security"
  | "formatting"
  | "git"
  | "logging"
  | "notifications"
  | "testing"
  | "ai-behavior"
  | "devex";

export type SortOption = "stars" | "updated" | "newest";

export interface Hook {
  id: string;
  slug: string;
  name: string;
  short_description: string;
  long_description?: string;
  github_url: string;
  event_types: EventType[];
  categories: Category[];
  install_snippet?: string;
  tags: string[];
  featured: boolean;
  added_at: string;
}

export interface GitHubStats {
  stars: number;
  forks: number;
  language: string | null;
  license: string | null;
  last_pushed_at: string;
  avatar_url: string;
  topics: string[];
  open_issues: number;
}

export type HookWithStats = Hook & { github_stats: GitHubStats | null };
