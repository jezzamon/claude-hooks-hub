import { EVENT_TYPE_CONFIG } from "@/constants/event-types";
import type { EventType } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Props {
  eventType: EventType;
  className?: string;
}

export function EventTypeBadge({ eventType, className }: Props) {
  const config = EVENT_TYPE_CONFIG[eventType];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
        config.color,
        className
      )}
    >
      {config.label}
    </span>
  );
}
