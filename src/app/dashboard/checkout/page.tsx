"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/hooks/use-cart";
import { api, ApiError } from "@/lib/api";
import { formatUSD } from "@/lib/format";

const schema = z.object({
  name: z.string().trim().min(2, "Name is too short.").max(60),
  phone: z.string().trim().regex(/^\+?[0-9][0-9\s-]{6,17}$/, "Enter a valid phone number."),
  address: z.string().trim().min(10, "Address is too short.").max(250),
  paymentMethod: z.enum(["cod", "stripe"]),
});

type FormValues = z.infer<typeof schema>;

export default function CheckoutPage() {
  useEffect(() => { document.title = "Checkout | GreenBasket"; }, []);
  const router = useRouter();
  const qc = useQueryClient();
  const { cartQuery } = useCart();
  const cart = cartQuery.data?.data;

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", phone: "", address: "", paymentMethod: "cod" },
  });

  useEffect(() => {
    api<{ name?: string; phone?: string; address?: string }>("/profile/me")
      .then((res) => {
        const p = res.data;
        if (p?.name) form.setValue("name", p.name);
        if (p?.phone) form.setValue("phone", p.phone);
        if (p?.address) form.setValue("address", p.address);
      })
      .catch(() => {});
  }, [form]);

  useEffect(() => {
    if (!cartQuery.isLoading && cart && cart.items.length === 0) {
      router.replace("/dashboard/cart");
    }
  }, [cart, cartQuery.isLoading, router]);

  const onSubmit = async (values: FormValues) => {
    try {
      const res = await api<{ orderId: string; orderNumber: string; paymentUrl?: string }>("/orders", {
        method: "POST",
        body: values,
      });
      if (res.data.paymentUrl) {
        window.location.href = res.data.paymentUrl;
        await new Promise(() => {});
        return;
      }
      await qc.invalidateQueries({ queryKey: ["cart"] });
      router.push(`/dashboard/orders/${res.data.orderId}?placed=1`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        toast.error(err.message, { action: { label: "Back to cart", onClick: () => router.push("/dashboard/cart") } });
        return;
      }
      toast.error(err instanceof Error ? err.message : "Could not place order.");
    }
  };

  if (cartQuery.isLoading) {
    return <div className="space-y-6"><PageHeader title="Checkout" description="Confirm delivery details and place your order." /><Skeleton className="h-64 w-full rounded-xl" /></div>;
  }

  if (!cart || cart.items.length === 0) return null;

  const busy = form.formState.isSubmitting;

  return (
    <div className="space-y-6">
      <PageHeader title="Checkout" description="Confirm delivery details and place your order." />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader><CardTitle>Delivery details</CardTitle></CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
              <div className="space-y-1.5">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" {...form.register("name")} placeholder="Your name" />
                {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone number</Label>
                <Input id="phone" {...form.register("phone")} placeholder="+1 555 000 0000" />
                {form.formState.errors.phone && <p className="text-xs text-destructive">{form.formState.errors.phone.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="address">Delivery address</Label>
                <Textarea id="address" {...form.register("address")} placeholder="Street, city, notes..." rows={3} />
                {form.formState.errors.address && <p className="text-xs text-destructive">{form.formState.errors.address.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>Payment method</Label>
                <RadioGroup value={form.watch("paymentMethod")} onValueChange={(v) => form.setValue("paymentMethod", v as "cod" | "stripe")}>
                  <label className="flex items-center gap-3 rounded-lg border p-3 text-sm">
                    <RadioGroupItem value="cod" />
                    <span>Cash on Delivery</span>
                  </label>
                  <label className="flex items-start gap-3 rounded-lg border p-3 text-sm">
                    <RadioGroupItem value="stripe" className="mt-0.5" />
                    <span>
                      <span className="block">Pay online with card (Stripe)</span>
                      <span className="text-xs text-muted-foreground">You will pay securely on Stripe&apos;s page. We never see your card details.</span>
                    </span>
                  </label>
                </RadioGroup>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button type="submit" disabled={busy}>
                  {busy ? <Loader2 className="size-4 animate-spin" data-icon="inline-start" /> : null}
                  Place Order
                </Button>
                <Button type="button" variant="outline" nativeButton={false} render={<Link href="/dashboard/cart" />}>Back to cart</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader><CardTitle>Order summary</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            {cart.items.filter((i) => !i.unavailable).map((item) => (
              <div key={item.product._id} className="flex justify-between gap-3">
                <span className="truncate text-muted-foreground">{item.product.name} × {item.quantity}</span>
                <span className="shrink-0">{formatUSD(item.lineTotal)}</span>
              </div>
            ))}
            <div className="border-t pt-3 space-y-2">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatUSD(cart.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Savings</span><span className="text-primary">-{formatUSD(cart.discount)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span>{cart.deliveryCharge === 0 ? "Free" : formatUSD(cart.deliveryCharge)}</span></div>
              <div className="flex justify-between font-semibold text-foreground pt-1"><span>Total</span><span>{formatUSD(cart.total)}</span></div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
