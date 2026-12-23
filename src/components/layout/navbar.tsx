"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, Leaf, LogOut, Menu, Package, Search, ShoppingBag, ShoppingCart, UserCircle } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useCart } from "@/hooks/use-cart";
import { roleHome, type Role } from "@/lib/roles";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";

export function Navbar() {
  const router = useRouter();
  const { user, isPending } = useCurrentUser();
  const { itemCount } = useCart();
  const [open, setOpen] = useState(false);
  const role = (user?.role as Role | undefined) ?? "customer";
  const home = roleHome(role);
  const initials = (user?.name ?? user?.email ?? "U").slice(0, 1).toUpperCase();
  const cartHref = user ? "/dashboard/cart" : "/login?redirect=/dashboard/cart";

  const onLogout = async () => {
    await authClient.signOut();
    setOpen(false);
    router.push("/");
    router.refresh();
  };

  const navLinks = (
    <>
      <Link href="/" className="text-sm text-muted-foreground hover:text-foreground" onClick={() => setOpen(false)}>Home</Link>
      <Link href="/shop" className="text-sm text-muted-foreground hover:text-foreground" onClick={() => setOpen(false)}>Shop</Link>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold text-foreground">
          <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Leaf className="size-5" />
          </span>
          <span className="hidden sm:inline">GreenBasket</span>
        </Link>

        <form action="/shop" className="hidden flex-1 md:flex">
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input name="q" placeholder="Search fresh products..." className="pl-9" />
          </div>
        </form>

        <nav className="hidden items-center gap-4 md:flex">{navLinks}</nav>

        <div className="ml-auto flex items-center gap-2">
          {isPending ? (
            <Skeleton className="h-9 w-24" />
          ) : user ? (
            <>
              {role === "customer" && (
                <Link href={cartHref} className="relative inline-flex size-9 items-center justify-center rounded-md border text-muted-foreground hover:text-foreground" aria-label="Cart">
                  <ShoppingCart className="size-4" />
                  {itemCount > 0 ? (
                    <span className="absolute -right-1 -top-1 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground">
                      {itemCount}
                    </span>
                  ) : null}
                </Link>
              )}
              <Link href={home} className="hidden text-sm font-medium text-foreground hover:text-primary md:inline">Dashboard</Link>
              <DropdownMenu>
                <DropdownMenuTrigger className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <Avatar>
                    {user.image ? <AvatarImage src={user.image} alt={user.name ?? "User"} /> : null}
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>
                      <p className="truncate text-sm font-medium">{user.name ?? "User"}</p>
                      <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem render={<Link href={home} />}><LayoutDashboard className="size-4" /><span>Dashboard</span></DropdownMenuItem>
                  {role === "customer" ? (
                    <>
                      <DropdownMenuItem render={<Link href="/dashboard/cart" />}><ShoppingCart className="size-4" /><span>Cart</span></DropdownMenuItem>
                      <DropdownMenuItem render={<Link href="/dashboard/orders" />}><Package className="size-4" /><span>My Orders</span></DropdownMenuItem>
                    </>
                  ) : null}
                  <DropdownMenuItem render={<Link href={`${home}/profile`} />}><UserCircle className="size-4" /><span>Profile</span></DropdownMenuItem>
                  <DropdownMenuItem render={<Link href="/shop" />}><ShoppingBag className="size-4" /><span>Continue shopping</span></DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onLogout} variant="destructive"><LogOut className="size-4" /><span>Logout</span></DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Link href={cartHref} className="relative inline-flex size-9 items-center justify-center rounded-md border text-muted-foreground hover:text-foreground" aria-label="Cart">
                <ShoppingCart className="size-4" />
                {itemCount > 0 ? (
                  <span className="absolute -right-1 -top-1 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground">
                    {itemCount}
                  </span>
                ) : null}
              </Link>
              <div className="hidden items-center gap-2 md:flex">
                <Button nativeButton={false} variant="outline" render={<Link href="/login" />}>Login</Button>
                <Button nativeButton={false} render={<Link href="/register" />}>Register</Button>
              </div>
            </>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger className="inline-flex size-9 items-center justify-center rounded-md border md:hidden" aria-label="Open menu">
              <Menu className="size-4" />
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader><SheetTitle>GreenBasket</SheetTitle></SheetHeader>
              <div className="flex flex-col gap-4 p-4">
                <form action="/shop" className="md:hidden">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input name="q" placeholder="Search fresh products..." className="pl-9" />
                  </div>
                </form>
                {navLinks}
                {!isPending && !user && (
                  <>
                    <Link href="/login" className="text-sm font-medium" onClick={() => setOpen(false)}>Login</Link>
                    <Link href="/register" className="text-sm font-medium text-primary" onClick={() => setOpen(false)}>Register</Link>
                  </>
                )}
                {!isPending && user && (
                  <>
                    <Link href={home} className="text-sm font-medium" onClick={() => setOpen(false)}>Dashboard</Link>
                    <Link href={`${home}/profile`} className="text-sm font-medium" onClick={() => setOpen(false)}>Profile</Link>
                    <button type="button" className="text-left text-sm font-medium text-destructive" onClick={onLogout}>Logout</button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}


