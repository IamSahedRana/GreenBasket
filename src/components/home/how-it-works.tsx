const steps = [
  { title: "Choose a store", text: "Browse nearby stores and pick the one you want to shop from." },
  { title: "Add items to your basket", text: "Fill your basket with fresh groceries and everyday essentials." },
  { title: "Pay online or on delivery", text: "Check out with a card through Stripe or pay cash when it arrives." },
  { title: "Get it at your door", text: "Your order is prepared and delivered to your address." },
];

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-8 max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">How it works</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">From store to door in four steps</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Ordering groceries is simple and takes just a few minutes.</p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, i) => (
          <div key={step.title} className="relative">
            <div className="flex size-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
              {i + 1}
            </div>
            <h3 className="mt-4 font-semibold text-foreground">{step.title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
