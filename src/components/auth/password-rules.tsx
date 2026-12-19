import { Check, X } from "lucide-react";
import { passwordRules } from "@/lib/password";

export function PasswordRules({ password }: { password: string }) {
  return (
    <ul className="mt-2 space-y-1 text-xs">
      {passwordRules.map((rule) => {
        const ok = password.length > 0 && rule.test(password);
        return (
          <li
            key={rule.label}
            className={ok ? "flex items-center gap-2 text-primary" : "flex items-center gap-2 text-muted-foreground"}
          >
            {ok ? <Check className="size-3.5" /> : <X className="size-3.5" />}
            <span>{rule.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
