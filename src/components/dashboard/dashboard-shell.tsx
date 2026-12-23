"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  BarChart3, CreditCard, LayoutDashboard, Leaf, LogOut, Package,
  PlusCircle, ShoppingBag, ShoppingCart, Store, Tags, UserCircle, Users,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { roleHome, type Role } from "@/lib/roles";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
  SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarProvider, SidebarRail, SidebarTrigger,
} from "@/components/ui/sidebar";

type NavItem = { href: string; label: string; icon: LucideIcon };

const menus: Record<Role, NavItem[]> = {
  customer: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/cart", label: "Cart", icon: ShoppingCart },
    { href: "/dashboard/orders", label: "My Orders", icon: Package },
    { href: "/dashboard/profile", label: "Profile", icon: UserCircle },
  ],
  manager: [
    { href: "/manager", label: "Overview", icon: LayoutDashboard },
    { href: "/manager/products", label: "My Store", icon: Store },
    { href: "/manager/products/new", label: "Add Product", icon: PlusCircle },
    { href: "/manager/orders", label: "Orders", icon: Package },
    { href: "/manager/profile", label: "Profile", icon: UserCircle },
  ],
  admin: [
    { href: "/admin", label: "Overview", icon: BarChart3 },
    { href: "/admin/managers", label: "Managers", icon: Users },
    { href: "/admin/stores", label: "Stores", icon: Store },
    { href: "/admin/categories", label: "Categories", icon: Tags },
    { href: "/admin/transactions", label: "Transactions", icon: CreditCard },
    { href: "/admin/profile", label: "Profile", icon: UserCircle },
  ],
};

type ShellUser = { name?: string | null; email?: string | null; image?: string | null };

export function DashboardShell({ role, user, children, items: itemsProp }: { role: Role; user: ShellUser; children: React.ReactNode; items?: NavItem[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const items = itemsProp ?? menus[role];
  const home = roleHome(role);
  const initials = (user.name ?? user.email ?? "U").slice(0, 1).toUpperCase();

  const onLogout = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader className="border-b border-sidebar-border p-4">
          <Link href="/" className="flex items-center gap-2 font-semibold text-sidebar-foreground">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Leaf className="size-4" />
            </span>
            <span className="truncate group-data-[collapsible=icon]:hidden">GreenBasket</span>
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {items.map((item) => {
                  const isRoot = item.href === home;
                  const active = isRoot
                    ? pathname === item.href
                    : pathname === item.href || pathname.startsWith(item.href + "/") || (item.href === "/dashboard/cart" && pathname === "/dashboard/checkout");
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton isActive={active} tooltip={item.label} render={<Link href={item.href} />}>
                        <item.icon />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="border-t border-sidebar-border p-2">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Continue shopping" render={<Link href="/shop" />}>
                <ShoppingBag />
                <span>Continue shopping</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Logout" onClick={onLogout}>
                <LogOut />
                <span>Logout</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <div className="truncate px-2 py-1 text-xs text-sidebar-foreground/70 group-data-[collapsible=icon]:hidden">
            {user.email}
          </div>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center justify-between gap-4 border-b px-4">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <span className="text-sm font-medium text-foreground">Dashboard</span>
          </div>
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
              <DropdownMenuItem render={<Link href={home} />}>
                <LayoutDashboard className="size-4" />
                <span>Overview</span>
              </DropdownMenuItem>
              {role === "customer" ? (
                <>
                  <DropdownMenuItem render={<Link href="/dashboard/cart" />}>
                    <ShoppingCart className="size-4" />
                    <span>Cart</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<Link href="/dashboard/orders" />}>
                    <Package className="size-4" />
                    <span>My Orders</span>
                  </DropdownMenuItem>
                </>
              ) : null}
              <DropdownMenuItem render={<Link href={`${home}/profile`} />}>
                <UserCircle className="size-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/shop" />}>
                <ShoppingBag className="size-4" />
                <span>Continue shopping</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onLogout} variant="destructive">
                <LogOut className="size-4" />
                <span>Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <div className="flex-1 p-4 md:p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}

