"use client";

import "./globals.css";
import { AlertCircle } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <main className="flex min-h-screen items-center justify-center px-4 py-16">
          <div className="mx-auto flex max-w-md flex-col items-center text-center">
            <div className="rounded-full bg-destructive/10 p-5 text-destructive">
              <AlertCircle className="size-10" aria-hidden="true" />
            </div>
            <h1 className="mt-6 text-2xl font-bold tracking-tight">Something went wrong</h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              We could not load GreenBasket right now. Please try again.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => reset()}
                className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
              >
                Try again
              </button>
              <a
                href="/"
                className="inline-flex h-9 items-center justify-center rounded-lg border border-border px-4 text-sm font-medium hover:bg-muted"
              >
                Go home
              </a>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
