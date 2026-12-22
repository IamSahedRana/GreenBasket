import { Leaf } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-16" role="status" aria-live="polite" aria-label="Loading">
      <div className="flex flex-col items-center gap-4">
        <div className="motion-safe:animate-pulse rounded-full bg-primary/10 p-5 text-primary">
          <Leaf className="size-10" aria-hidden="true" />
        </div>
        <p className="text-sm font-medium text-muted-foreground">Loading GreenBasket...</p>
      </div>
    </div>
  );
}
