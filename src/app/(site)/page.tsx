export default function HomePage() {
  return (
    <main className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-6">
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">
          GreenBasket
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
          Fresh groceries, coming soon
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          We are getting your local stores ready.
        </p>
      </div>
    </main>
  );
}
