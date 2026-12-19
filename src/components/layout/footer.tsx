import Link from "next/link";
import { Leaf, Mail } from "lucide-react";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/login", label: "Login" },
  { href: "/register", label: "Register" },
];

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46H15.2c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M7 2C4.24 2 2 4.24 2 7v10c0 2.76 2.24 5 5 5h10c2.76 0 5-2.24 5-5V7c0-2.76-2.24-5-5-5H7Zm0 2h10c1.66 0 3 1.34 3 3v10c0 1.66-1.34 3-3 3H7c-1.66 0-3-1.34-3-3V7c0-1.66 1.34-3 3-3Zm11 1.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2ZM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t bg-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <Link href="/" className="flex items-center gap-2 font-semibold text-foreground">
            <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Leaf className="size-5" />
            </span>
            <span>GreenBasket</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">
            Fresh groceries from local stores, delivered to your door.
          </p>
          <div className="mt-4 flex items-center gap-3">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className="inline-flex size-9 items-center justify-center rounded-full border text-muted-foreground hover:text-primary">
              <FacebookIcon className="size-4" />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" className="inline-flex size-9 items-center justify-center rounded-full border text-muted-foreground hover:text-primary">
              <InstagramIcon className="size-4" />
            </a>
            <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X" className="inline-flex size-9 items-center justify-center rounded-full border text-muted-foreground hover:text-primary">
              <XIcon className="size-4" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-foreground">Quick links</h3>
          <ul className="mt-4 space-y-2">
            {quickLinks.map((link) => (
              <li key={link.href + link.label}>
                <Link href={link.href} className="text-sm text-muted-foreground hover:text-primary">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-foreground">Support</h3>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Need help with an order? We are here for you.
          </p>
          <a href="mailto:support@greenbasket.com" className="mt-3 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
            <Mail className="size-4" />
            support@greenbasket.com
          </a>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-foreground">Accepted payments</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full border bg-muted px-3 py-1 text-xs font-medium text-foreground">Cash on delivery</span>
            <span className="rounded-full border bg-muted px-3 py-1 text-xs font-medium text-foreground">Card via Stripe</span>
          </div>
          <p className="mt-4 text-xs leading-5 text-muted-foreground">Card payments are processed securely by Stripe.</p>
        </div>
      </div>

      <div className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-sm text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <p>© {year} GreenBasket. All rights reserved.</p>
          <p>Fresh groceries, delivered with care.</p>
        </div>
      </div>
    </footer>
  );
}
