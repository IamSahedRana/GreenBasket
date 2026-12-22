import { Inbox } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type React from "react";

type EmptyStateProps = {
  icon?: LucideIcon;
  title: string;
  hint?: string;
  message?: string;
  action?: React.ReactNode;
};

export function EmptyState({ icon: Icon = Inbox, title, hint, message, action }: EmptyStateProps) {
  const text = hint ?? message;
  return (
    <div className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed bg-card px-6 py-10 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="size-5" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-base font-medium text-foreground">{title}</h2>
      {text ? <p className="mt-1 max-w-sm text-sm text-muted-foreground">{text}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
