"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EVENT_TYPES, EVENT_TYPE_CONFIG } from "@/constants/event-types";
import { CATEGORIES, CATEGORY_CONFIG } from "@/constants/categories";
import type { EventType, Category } from "@/lib/types";
import { cn } from "@/lib/utils";

const schema = z.object({
  github_url: z.string().url("Must be a valid URL").includes("github.com", {
    message: "Must be a GitHub URL",
  }),
  name: z.string().min(1, "Required").max(60, "Max 60 characters"),
  short_description: z
    .string()
    .min(1, "Required")
    .max(160, "Max 160 characters"),
  event_types: z.array(z.string()).min(1, "Select at least one event type"),
  categories: z.array(z.string()).min(1, "Select at least one category"),
  install_snippet: z.string().optional(),
  submitter_github: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function SubmitForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [validatingUrl, setValidatingUrl] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { event_types: [], categories: [] },
  });

  const selectedEvents = watch("event_types") as EventType[];
  const selectedCategories = watch("categories") as Category[];
  const githubUrl = watch("github_url");

  function toggleEvent(et: EventType) {
    const curr = selectedEvents;
    setValue(
      "event_types",
      curr.includes(et) ? curr.filter((e) => e !== et) : [...curr, et],
      { shouldValidate: true }
    );
  }

  function toggleCategory(cat: Category) {
    const curr = selectedCategories;
    setValue(
      "categories",
      curr.includes(cat) ? curr.filter((c) => c !== cat) : [...curr, cat],
      { shouldValidate: true }
    );
  }

  async function handleUrlBlur() {
    if (!githubUrl?.includes("github.com")) return;
    setValidatingUrl(true);
    try {
      const res = await fetch(
        `/api/validate-repo?url=${encodeURIComponent(githubUrl)}`
      );
      const data = await res.json();
      if (data.valid) {
        if (data.name) setValue("name", data.name);
        if (data.description) setValue("short_description", data.description.slice(0, 160));
      }
    } catch {
      // validation is best-effort
    } finally {
      setValidatingUrl(false);
    }
  }

  async function onSubmit(values: FormValues) {
    setStatus("loading");
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error("Submission failed");
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-6 text-center">
        <p className="font-semibold text-green-800 text-lg mb-1">
          Hook submitted!
        </p>
        <p className="text-green-700 text-sm">
          We&apos;ll review and add it within 48 hours. Thank you for contributing!
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-1">
        <label className="text-sm font-medium">GitHub Repository URL *</label>
        <Input
          {...register("github_url")}
          placeholder="https://github.com/you/your-hook"
          onBlur={handleUrlBlur}
        />
        {validatingUrl && (
          <p className="text-xs text-muted-foreground">Checking repo…</p>
        )}
        {errors.github_url && (
          <p className="text-xs text-red-500">{errors.github_url.message}</p>
        )}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">Hook Name *</label>
        <Input
          {...register("name")}
          placeholder="Auto Lint on Save"
          maxLength={60}
        />
        {errors.name && (
          <p className="text-xs text-red-500">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">Short Description *</label>
        <Input
          {...register("short_description")}
          placeholder="One sentence describing what this hook does (max 160 chars)"
          maxLength={160}
        />
        {errors.short_description && (
          <p className="text-xs text-red-500">
            {errors.short_description.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Event Types *</label>
        <div className="flex flex-wrap gap-2">
          {EVENT_TYPES.map((et) => (
            <button
              key={et}
              type="button"
              onClick={() => toggleEvent(et)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                selectedEvents.includes(et)
                  ? EVENT_TYPE_CONFIG[et].color
                  : "border-border bg-background text-muted-foreground hover:bg-muted"
              )}
            >
              {EVENT_TYPE_CONFIG[et].label}
            </button>
          ))}
        </div>
        {errors.event_types && (
          <p className="text-xs text-red-500">{errors.event_types.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Categories *</label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => toggleCategory(cat)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                selectedCategories.includes(cat)
                  ? CATEGORY_CONFIG[cat].color
                  : "border-border bg-background text-muted-foreground hover:bg-muted"
              )}
            >
              {CATEGORY_CONFIG[cat].label}
            </button>
          ))}
        </div>
        {errors.categories && (
          <p className="text-xs text-red-500">{errors.categories.message}</p>
        )}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">
          Install Snippet{" "}
          <span className="text-muted-foreground font-normal">(optional)</span>
        </label>
        <textarea
          {...register("install_snippet")}
          rows={6}
          placeholder={'{\n  "hooks": {\n    "PostToolUse": [...]\n  }\n}'}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">
          Your GitHub Username{" "}
          <span className="text-muted-foreground font-normal">(optional)</span>
        </label>
        <Input {...register("submitter_github")} placeholder="octocat" />
      </div>

      {status === "error" && (
        <p className="text-sm text-red-500">
          Something went wrong. Please try again.
        </p>
      )}

      <Button type="submit" disabled={status === "loading"} className="w-full">
        {status === "loading" ? "Submitting…" : "Submit Hook"}
      </Button>
    </form>
  );
}
