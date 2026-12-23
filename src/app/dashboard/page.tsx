"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { ShoppingBag, Clock, CheckCircle2, XCircle, DollarSign } from "lucide-react";
import { useCurrentUser } from "@/hooks/use-current-user";
import { api } from "@/lib/api";
import { formatUSD } from "@/lib/format";
import type { CustomerStats } from "@/types/api";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ChartCard } from "@/components/dashboard/chart-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent, type ChartConfig } from "@/components/ui/chart";

const spendConfig = { amount: { label: "Spent", color: "var(--chart-1)" } } satisfies ChartConfig;
const statusConfig = {
  pending: { label: "Pending", color: "var(--chart-1)" },
  confirmed: { label: "Confirmed", color: "var(--chart-2)" },
  processing: { label: "Processing", color: "var(--chart-3)" },
  ready: { label: "Ready", color: "var(--chart-4)" },
  out_for_delivery: { label: "Out for delivery", color: "var(--chart-5)" },
  delivered: { label: "Delivered", color: "var(--primary)" },
  cancelled: { label: "Cancelled", color: "var(--muted-foreground)" },
} satisfies ChartConfig;

function monthLabel(v: string) {
  const [y, m] = v.split("-").map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, 1)).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
}

function statusBadge(status: string) {
  const tone = status === "delivered" ? "bg-emerald-100 text-emerald-800" : status === "cancelled" ? "bg-rose-100 text-rose-800" : status === "pending" ? "bg-amber-100 text-amber-800" : "bg-sky-100 text-sky-800";
  const label = status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return <Badge className={`${tone}`}>{label}</Badge>;
}

export default function CustomerOverviewPage() {
  const { user } = useCurrentUser();
  useEffect(() => { document.title = "Dashboard | GreenBasket"; }, []);
  const firstName = (user?.name ?? "there").trim().split(/\s+/)[0] || "there";
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["stats", "customer"],
    queryFn: () => api<CustomerStats>("/customer/stats"),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title={`Hello, ${firstName}`} description="Your account at a glance." />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-6">
        <PageHeader title={`Hello, ${firstName}`} description="Your account at a glance." />
        <div className="rounded-xl border border-dashed bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">Could not load your dashboard.</p>
          <Button variant="outline" className="mt-3" onClick={() => void refetch()}>Try again</Button>
        </div>
      </div>
    );
  }

  const stats = data.data;
  const cards = [
    { label: "Total orders", value: String(stats.counts.total), icon: ShoppingBag },
    { label: "Pending", value: String(stats.counts.pending), icon: Clock },
    { label: "Completed", value: String(stats.counts.completed), icon: CheckCircle2 },
    { label: "Cancelled", value: String(stats.counts.cancelled), icon: XCircle },
    { label: "Total spent", value: formatUSD(stats.totalSpent), icon: DollarSign },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title={`Hello, ${firstName}`} description="Your account at a glance." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((c) => <StatCard key={c.label} {...c} />)}
      </div>

      {stats.counts.total === 0 ? (
        <EmptyState title="No orders yet" hint="Your order stats will appear here after your first purchase." action={<Button nativeButton={false} render={<Link href="/shop" />}>Shop now</Button>} />
      ) : (
        <>
          <div className="grid gap-4 xl:grid-cols-2">
            <ChartCard title="Orders by status">
              {stats.ordersByStatus.length === 0 ? <p className="py-10 text-center text-sm text-muted-foreground">No order data.</p> : (
                <ChartContainer config={statusConfig} className="min-h-64 w-full">
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent nameKey="status" />} />
                    <Pie data={stats.ordersByStatus} dataKey="count" nameKey="status" innerRadius={55} outerRadius={90}>
                      {stats.ordersByStatus.map((entry) => <Cell key={entry.status} fill={`var(--color-${entry.status})`} />)}
                    </Pie>
                    <ChartLegend content={<ChartLegendContent nameKey="status" />} />
                  </PieChart>
                </ChartContainer>
              )}
            </ChartCard>
            <ChartCard title="Monthly spending">
              <ChartContainer config={spendConfig} className="min-h-64 w-full">
                <BarChart data={stats.spendByMonth}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="month" tickFormatter={monthLabel} tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} width={48} />
                  <ChartTooltip content={<ChartTooltipContent labelFormatter={(v) => monthLabel(String(v))} />} />
                  <Bar dataKey="amount" fill="var(--color-amount)" radius={4} />
                </BarChart>
              </ChartContainer>
            </ChartCard>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-foreground">Recent orders</h2>
              <Button nativeButton={false} variant="outline" size="sm" render={<Link href="/dashboard/orders" />}>View all</Button>
            </div>
            <div className="overflow-x-auto rounded-xl border bg-card">
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Order</TableHead><TableHead>Store</TableHead><TableHead>Date</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {stats.recentOrders.map((o) => (
                    <TableRow key={o._id}>
                      <TableCell className="font-medium">{o.orderNumber}</TableCell>
                      <TableCell>{o.store?.name ?? "-"}</TableCell>
                      <TableCell>{new Date(o.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>{formatUSD(o.total)}</TableCell>
                      <TableCell>{statusBadge(o.orderStatus)}</TableCell>
                      <TableCell className="text-right"><Button nativeButton={false} variant="ghost" size="sm" render={<Link href={`/dashboard/orders/${o._id}`} />}>View</Button></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

