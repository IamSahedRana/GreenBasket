"use client";

import { useEffect, useState } from "react";
import { Store, ShoppingBag, Loader2 } from "lucide-react";
import { GoogleIcon } from "@/components/auth/google-icon";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Role = "customer" | "manager";

export function GoogleRoleDialog({
  open,
  onOpenChange,
  onPick,
  loading,
  defaultRole = "customer",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (role: Role) => void;
  loading: boolean;
  defaultRole?: Role;
}) {
  const [selected, setSelected] = useState<Role>(defaultRole);
  useEffect(() => {
    if (open) setSelected(defaultRole);
  }, [open, defaultRole]);

  return (
    <Dialog open={open} onOpenChange={(v) => !loading && onOpenChange(v)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GoogleIcon className="size-5" />
            Continue with Google
          </DialogTitle>
          <DialogDescription>
            Choose how you want to join GreenBasket. This is used when creating a new account.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <button
            type="button"
            onClick={() => setSelected("customer")}
            className={`flex items-start gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-muted/50 ${selected === "customer" ? "border-primary bg-primary/5" : ""}`}
          >
            <ShoppingBag className="mt-0.5 size-5 text-primary" />
            <span>
              <span className="block text-sm font-medium">Customer</span>
              <span className="block text-xs text-muted-foreground">Shop groceries and track your orders.</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => setSelected("manager")}
            className={`flex items-start gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-muted/50 ${selected === "manager" ? "border-primary bg-primary/5" : ""}`}
          >
            <Store className="mt-0.5 size-5 text-primary" />
            <span>
              <span className="block text-sm font-medium">Store Manager</span>
              <span className="block text-xs text-muted-foreground">Manage your store, products, and orders.</span>
            </span>
          </button>
        </div>
        <Button type="button" className="w-full" disabled={loading} onClick={() => onPick(selected)}>
          {loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <GoogleIcon className="size-4" />}
          {loading ? "Connecting..." : "Continue with Google"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
