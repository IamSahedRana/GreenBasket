import type { Metadata } from "next";
import Link from "next/link";
import { Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found | GreenBasket" };

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="mx-auto flex max-w-md flex-col items-center text-center">
        <div className="rounded-full bg-accent p-5 text-primary">
          <Leaf className="size-10" aria-hidden="true" />
        </div>
        <p className="mt-6 text-sm font-semibold text-primary">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">Page not found</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button nativeButton={false} render={<Link href="/" />}>Go home</Button>
          <Button nativeButton={false} variant="outline" render={<Link href="/shop" />}>Browse shop</Button>
        </div>
      </div>
    </main>
  );
}
