import { Banknote, Leaf, ShieldCheck, Truck } from "lucide-react";

const items = [
  { icon: Leaf, title: "Fresh quality", text: "Picked from trusted local stores." },
  { icon: Truck, title: "Fast delivery", text: "Right to your door, on time." },
  { icon: Banknote, title: "Cash on delivery", text: "Pay when your order arrives." },
  { icon: ShieldCheck, title: "Secure payment", text: "Card payments handled by Stripe." },
];

export function TrustStrip() {
  return (
    <section className="border-y bg-muted/40">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:px-8">
        {items.map((item) => (
          <div key={item.title} className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
              <item.icon className="size-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{item.title}</p>
              <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{item.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
