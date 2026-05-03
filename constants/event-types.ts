import type { EventType } from "@/lib/types";

export const EVENT_TYPE_CONFIG: Record<
  EventType,
  { label: string; color: string; description: string }
> = {
  PreToolUse: {
    label: "PreToolUse",
    color: "bg-amber-100 text-amber-800 border-amber-200",
    description: "Fires before Claude executes a tool",
  },
  PostToolUse: {
    label: "PostToolUse",
    color: "bg-blue-100 text-blue-800 border-blue-200",
    description: "Fires after a tool successfully executes",
  },
  Stop: {
    label: "Stop",
    color: "bg-red-100 text-red-800 border-red-200",
    description: "Fires when Claude finishes a session",
  },
  Notification: {
    label: "Notification",
    color: "bg-purple-100 text-purple-800 border-purple-200",
    description: "Fires when Claude sends a notification",
  },
  SubagentStop: {
    label: "SubagentStop",
    color: "bg-orange-100 text-orange-800 border-orange-200",
    description: "Fires when a subagent completes",
  },
};

export const EVENT_TYPES = Object.keys(EVENT_TYPE_CONFIG) as EventType[];
