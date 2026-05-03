import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SubmitForm } from "@/components/SubmitForm";

export default function SubmitPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-xl mx-auto px-6 py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>

        <h1 className="text-2xl font-bold tracking-tight mb-1">
          Submit a Hook
        </h1>
        <p className="text-muted-foreground text-sm mb-8">
          Share your Claude Code hook with the community. We&apos;ll review and
          add it within 48 hours.
        </p>

        <SubmitForm />
      </div>
    </main>
  );
}
