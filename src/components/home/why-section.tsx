import { BadgeDollarSign, Leaf, ShieldCheck, Truck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const items = [
  { icon: Leaf, title: "Fresh quality", text: "We work with local stores that care about what they sell." },
  { icon: BadgeDollarSign, title: "Affordable prices", text: "Everyday groceries at fair prices, with real deals when they count." },
  { icon: Truck, title: "Fast delivery", text: "Your order is prepared and delivered without the long wait." },
  { icon: ShieldCheck, title: "Secure payment", text: "Pay by card through Stripe or choose cash on delivery." },
];

export function WhySection() {
  return (
    <section className="bg-muted/40">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mb-8 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">Why GreenBasket</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Grocery shopping, made simple</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">A better way to get fresh food and daily essentials from nearby stores.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <Card key={item.title} className="h-full">
              <CardContent className="p-5">
                <div className="flex size-11 items-center justify-center rounded-xl bg-accent text-primary">
                  <item.icon className="size-5" />
                </div>
                <h3 className="mt-4 font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.text}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
