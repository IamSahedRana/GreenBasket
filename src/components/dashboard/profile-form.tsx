"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { api, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ImageUpload } from "@/components/dashboard/image-upload";

const schema = z.object({
  name: z.string().trim().min(2, "Name is too short.").max(60),
  image: z.string().url("Enter a valid URL.").or(z.literal("")),
  phone: z.string().trim().regex(/^\+?[0-9][0-9\s-]{6,17}$/, "Enter a valid phone number.").or(z.literal("")),
  address: z.string().trim().max(250).optional(),
});

type FormValues = z.infer<typeof schema>;
type ProfileData = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  phone?: string | null;
  address?: string | null;
};

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs text-destructive">{message}</p> : null;
}

export function ProfileForm({ initial }: { initial?: ProfileData | null }) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", image: "", phone: "", address: "" },
  });

  useEffect(() => {
    if (!initial) return;
    form.reset({
      name: initial.name ?? "",
      image: initial.image ?? "",
      phone: initial.phone ?? "",
      address: initial.address ?? "",
    });
  }, [form, initial]);

  const onSubmit = async (values: FormValues) => {
    try {
      await api("/profile", {
        method: "PATCH",
        body: { name: values.name, image: values.image || null, phone: values.phone || null, address: values.address || null },
      });
      await authClient.getSession();
      toast.success("Profile updated.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not update profile.");
    }
  };

  const { errors, isSubmitting } = form.formState;

  return (
    <Card className="max-w-2xl">
      <CardHeader><CardTitle>Personal information</CardTitle></CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="profile-email">Email</Label>
            <Input id="profile-email" value={initial?.email ?? ""} readOnly disabled />
            <p className="text-xs text-muted-foreground">Email cannot be changed.</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-name">Name</Label>
            <Input id="profile-name" {...form.register("name")} />
            <FieldError message={errors.name?.message} />
          </div>
          <ImageUpload label="Photo" value={form.watch("image")} onChange={(url) => form.setValue("image", url)} />
          <div className="space-y-2">
            <Label htmlFor="profile-phone">Phone</Label>
            <Input id="profile-phone" {...form.register("phone")} />
            <FieldError message={errors.phone?.message} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-address">Address</Label>
            <Input id="profile-address" {...form.register("address")} />
            <FieldError message={errors.address?.message} />
          </div>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
            Save changes
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
