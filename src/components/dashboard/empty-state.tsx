import { Clock3 } from "lucide-react";
import type React from "react";

type EmptyStateProps = {
  title?: string;
  message?: string;
  action?: React.ReactNode;
};

export function EmptyState({
  title = "Coming soon",
  message = "This section is being prepared.",
  action,
}: EmptyStateProps) {
  return (
    <div className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed bg-card px-6 py-10 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Clock3 className="size-5" />
      </div>
      <h2 className="mt-4 text-base font-medium text-foreground">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{message}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
