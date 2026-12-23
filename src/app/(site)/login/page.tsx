"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { roleHome, safeRedirect, type Role } from "@/lib/roles";
import { GoogleIcon } from "@/components/auth/google-icon";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type Values = z.infer<typeof schema>;

function LoginForm() {
  const router = useRouter();
  useEffect(() => { document.title = "Log in | GreenBasket"; }, []);
  const searchParams = useSearchParams();
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const redirect = safeRedirect(searchParams.get("redirect"));

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    const { data, error } = await authClient.signIn.email({
      email: values.email,
      password: values.password,
    });
    if (error) {
      const message = error.message ?? "Could not log in.";
      setFormError(message);
      toast.error(message);
      return;
    }
    const role = ((data?.user as { role?: Role } | undefined)?.role ?? "customer") as Role;
    toast.success("Welcome back!");
    router.replace(redirect ?? roleHome(role));
    router.refresh();
  });

  const handleGoogle = async () => {
    setGoogleLoading(true);
    const origin = window.location.origin;
    const next = redirect ?? "";
    const complete = `${origin}/auth/complete${next ? `?next=${encodeURIComponent(next)}` : ""}`;
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: complete,
      errorCallbackURL: `${origin}/login?error=google`,
      newUserCallbackURL: complete,
    });
    if (error) {
      toast.error(error.message ?? "Google sign-in failed.");
      setGoogleLoading(false);
    }
  };

  const busy = form.formState.isSubmitting;

  return (
    <main className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-10">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Welcome back</CardTitle>
          <CardDescription>Log in to your GreenBasket account.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={onSubmit} className="space-y-4">
            {formError && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{formError}</p>}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
              {form.formState.errors.email && <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="/forgot-password" className="text-sm text-primary hover:underline">Forgot password?</Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  className="pr-10"
                  {...form.register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {form.formState.errors.password && <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>}
            </div>
            <Button type="submit" className="w-full" disabled={busy || googleLoading}>
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              {busy ? "Logging in..." : "Log in"}
            </Button>
          </form>
          <div className="relative">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-muted-foreground">Or</span></div>
          </div>
          <Button type="button" variant="outline" className="w-full" onClick={handleGoogle} disabled={busy || googleLoading}>
            {googleLoading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <GoogleIcon className="size-4" />}
            {googleLoading ? "Connecting..." : "Continue with Google"}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            New here? <Link href="/register" className="text-primary hover:underline">Create an account</Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
