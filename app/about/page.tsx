import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-6 py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>

        <h1 className="text-2xl font-bold tracking-tight mb-6">
          About Claude Hooks Hub
        </h1>

        <div className="space-y-6 text-sm leading-7 text-foreground">
          <section>
            <h2 className="text-base font-semibold mb-2">
              What are Claude Code hooks?
            </h2>
            <p className="text-muted-foreground">
              Hooks are shell scripts or commands that fire at specific points in
              a Claude Code session. They let you automate actions — like running
              a linter, sending a notification, or blocking a dangerous command —
              without relying on Claude to remember to do it each time.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold mb-2">Lifecycle events</h2>
            <ul className="space-y-2 text-muted-foreground">
              {[
                ["PreToolUse", "Fires before Claude executes a tool. Exit code 2 blocks it."],
                ["PostToolUse", "Fires after a tool completes successfully."],
                ["Stop", "Fires when Claude finishes a session."],
                ["Notification", "Fires when Claude sends a notification."],
                ["SubagentStop", "Fires when a subagent completes."],
              ].map(([name, desc]) => (
                <li key={name} className="flex gap-2">
                  <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono self-start mt-0.5">
                    {name}
                  </code>
                  <span>{desc}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-base font-semibold mb-2">
              How to install a hook
            </h2>
            <p className="text-muted-foreground">
              Add the hook&apos;s JSON snippet to your{" "}
              <code className="text-xs bg-muted px-1 py-0.5 rounded">.claude/settings.json</code>{" "}
              file (or{" "}
              <code className="text-xs bg-muted px-1 py-0.5 rounded">settings.local.json</code>{" "}
              to keep it out of version control). Each hook card on this site
              includes a ready-to-paste install snippet.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold mb-2">
              How to submit your hook
            </h2>
            <p className="text-muted-foreground mb-3">
              Put your hook in a public GitHub repo, then use the submit form.
              We review submissions manually and add approved hooks within 48
              hours.
            </p>
            <Link href="/submit" className={buttonVariants()}>
              Submit a Hook
            </Link>
          </section>

          <section>
            <h2 className="text-base font-semibold mb-2">
              Official documentation
            </h2>
            <p className="text-muted-foreground">
              For the full hooks reference, see the{" "}
              <a
                href="https://docs.anthropic.com/en/docs/claude-code/hooks"
                className="underline underline-offset-2 hover:text-foreground transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                Claude Code hooks documentation
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
