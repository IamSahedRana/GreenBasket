"use client";

import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="mx-auto flex max-w-md flex-col items-center text-center">
        <div className="rounded-full bg-destructive/10 p-5 text-destructive">
          <AlertCircle className="size-10" aria-hidden="true" />
        </div>
        <h1 className="mt-6 text-2xl font-bold tracking-tight text-foreground">Something went wrong</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          We could not load this page right now. Please try again.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button onClick={() => reset()}>Try again</Button>
          <Button nativeButton={false} variant="outline" render={<Link href="/" />}>Go home</Button>
        </div>
      </div>
    </main>
  );
}
