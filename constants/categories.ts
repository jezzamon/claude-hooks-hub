import type { Category } from "@/lib/types";

export const CATEGORY_CONFIG: Record<
  Category,
  { label: string; color: string }
> = {
  security: {
    label: "Security",
    color: "bg-rose-100 text-rose-800 border-rose-200",
  },
  formatting: {
    label: "Formatting",
    color: "bg-teal-100 text-teal-800 border-teal-200",
  },
  git: {
    label: "Git",
    color: "bg-gray-100 text-gray-800 border-gray-200",
  },
  logging: {
    label: "Logging",
    color: "bg-cyan-100 text-cyan-800 border-cyan-200",
  },
  notifications: {
    label: "Notifications",
    color: "bg-violet-100 text-violet-800 border-violet-200",
  },
  testing: {
    label: "Testing",
    color: "bg-green-100 text-green-800 border-green-200",
  },
  "ai-behavior": {
    label: "AI Behavior",
    color: "bg-pink-100 text-pink-800 border-pink-200",
  },
  devex: {
    label: "DevEx",
    color: "bg-indigo-100 text-indigo-800 border-indigo-200",
  },
};

export const CATEGORIES = Object.keys(CATEGORY_CONFIG) as Category[];
