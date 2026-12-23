"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { roleHome, type Role } from "@/lib/roles";
import { passwordSchema } from "@/lib/password";
import { PasswordRules } from "@/components/auth/password-rules";
import { ImageUpload } from "@/components/dashboard/image-upload";
import { GoogleIcon } from "@/components/auth/google-icon";
import { GoogleRoleDialog } from "@/components/auth/google-role-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Enter a valid email"),
  photo: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || z.string().url().safeParse(v).success, {
      message: "Please upload a valid image.",
    }),
  password: passwordSchema,
  role: z.enum(["customer", "manager"]),
});

type Values = z.infer<typeof schema>;

function authErrorMessage(code: string | null) {
  if (!code) return null;
  if (code === "account_not_linked") return "This email is already registered. Please log in, then connect Google from your account.";
  if (code === "google" || code === "oauth_callback_error") return "Google sign-in failed. Please try again.";
  return "Sign-in failed. Please try again.";
}

export default function RegisterPage() {
  const router = useRouter();
  useEffect(() => { document.title = "Create account | GreenBasket"; }, []);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleOpen, setGoogleOpen] = useState(false);
  const [oauthError, setOauthError] = useState<string | null>(null);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const codes = params.getAll("error");
    setOauthError(authErrorMessage(codes.includes("account_not_linked") ? "account_not_linked" : codes[0] ?? null));
  }, []);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", photo: "", password: "", role: "customer" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    const { data, error } = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      image: values.photo || undefined,
      role: values.role,
    } as { name: string; email: string; password: string; image?: string; role: string });
    if (error) {
      const message = error.message ?? "Could not create account.";
      setFormError(message);
      toast.error(message);
      return;
    }
    if (!data?.token) {
      const { error: signInError } = await authClient.signIn.email({
        email: values.email,
        password: values.password,
      });
      if (signInError) {
        toast.success("Account created. Please log in.");
        router.push("/login");
        return;
      }
    }
    const role = ((data?.user as { role?: Role } | undefined)?.role ?? values.role) as Role;
    toast.success("Account created!");
    router.replace(roleHome(role));
    router.refresh();
  });

  const startGoogle = async (role: "customer" | "manager") => {
    setGoogleLoading(true);
    form.setValue("role", role);
    localStorage.setItem("pending-oauth-role", role);
    const origin = window.location.origin;
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: `${origin}/auth/complete?role=${encodeURIComponent(role)}`,
      errorCallbackURL: `${origin}/register`,
      newUserCallbackURL: `${origin}/auth/complete?role=${encodeURIComponent(role)}`,
    });
    if (error) {
      toast.error(error.message ?? "Google sign-in failed.");
      setGoogleLoading(false);
    }
  };

  const busy = form.formState.isSubmitting;
  const password = form.watch("password");

  return (
    <main className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-10">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create your account</CardTitle>
          <CardDescription>Join GreenBasket to shop fresh groceries.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={onSubmit} className="space-y-4">
            {(formError || oauthError) && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{formError ?? oauthError}</p>}
            <div className="space-y-2">
              <Label>Account type</Label>
              <Controller
                control={form.control}
                name="role"
                render={({ field }) => (
                  <RadioGroup value={field.value} onValueChange={field.onChange} className="grid gap-3">
                    <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                      <RadioGroupItem value="customer" className="mt-0.5" />
                      <span className="space-y-0.5">
                        <span className="block text-sm font-medium">Customer</span>
                        <span className="block text-xs text-muted-foreground">Shop fresh groceries, manage your cart, and track orders.</span>
                      </span>
                    </label>
                    <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                      <RadioGroupItem value="manager" className="mt-0.5" />
                      <span className="space-y-0.5">
                        <span className="block text-sm font-medium">Store Manager</span>
                        <span className="block text-xs text-muted-foreground">Set up your store, manage products, and handle customer orders.</span>
                      </span>
                    </label>
                  </RadioGroup>
                )}
              />
              {form.formState.errors.role && <p className="text-sm text-destructive">{form.formState.errors.role.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" autoComplete="name" {...form.register("name")} />
              {form.formState.errors.name && <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
              {form.formState.errors.email && <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <ImageUpload
                label="Profile photo (optional)"
                value={form.watch("photo") ?? ""}
                onChange={(url) => form.setValue("photo", url, { shouldDirty: true, shouldValidate: true })}
                showUrlInput={false}
              />
              {form.formState.errors.photo && <p className="text-sm text-destructive">{form.formState.errors.photo.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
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
              <PasswordRules password={password} />
            </div>
            <Button type="submit" className="w-full" disabled={busy || googleLoading}>
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              {busy ? "Creating account..." : "Create account"}
            </Button>
          </form>
          <div className="relative">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-muted-foreground">Or</span></div>
          </div>
          <Button type="button" variant="outline" className="w-full" onClick={() => setGoogleOpen(true)} disabled={busy || googleLoading}>
            {googleLoading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <GoogleIcon className="size-4" />}
            {googleLoading ? "Connecting..." : "Continue with Google"}
          </Button>
          <GoogleRoleDialog open={googleOpen} onOpenChange={setGoogleOpen} onPick={(role) => void startGoogle(role)} loading={googleLoading} defaultRole={form.watch("role")} />
          <p className="text-center text-sm text-muted-foreground">
            Already have an account? <Link href="/login" className="text-primary hover:underline">Log in</Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
