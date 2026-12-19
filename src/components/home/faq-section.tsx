"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  {
    q: "How much is delivery and how long does it take?",
    a: "Delivery is a flat $3.00. Orders over $50.00 get free delivery. Delivery time depends on your store and area, and you'll see updates as your order moves along.",
  },
  {
    q: "What payment methods can I use?",
    a: "You can pay cash on delivery or pay securely online with a card through Stripe.",
  },
  {
    q: "Can I cancel my order?",
    a: "Yes. You can cancel your order while it is pending or confirmed. Once it moves further along, cancellation is no longer available.",
  },
  {
    q: "Can I order from two stores at once?",
    a: "No. Each basket holds items from one store at a time. If you add an item from a different store, you'll be asked to replace your current basket.",
  },
  {
    q: "What happens if a paid order is cancelled?",
    a: "If a paid order is cancelled, the refund is marked for processing. You'll see the order status and payment details in your order history.",
  },
];

export function FaqSection() {
  return (
    <section className="bg-muted/40">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">FAQ</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Questions, answered</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">A few things people usually want to know before ordering.</p>
        </div>
        <div className="mx-auto mt-8 max-w-3xl rounded-xl border bg-card px-5">
          <Accordion className="w-full">
            {faqs.map((faq, i) => (
              <AccordionItem key={faq.q} value={`faq-${i}`}>
                <AccordionTrigger>{faq.q}</AccordionTrigger>
                <AccordionContent className="pb-4 text-muted-foreground">{faq.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
