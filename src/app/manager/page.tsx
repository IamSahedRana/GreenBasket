"use client";
import { useEffect } from "react";

import { useQuery } from "@tanstack/react-query";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { AlertTriangle, BadgeCheck, Ban, DollarSign, Package, ShoppingBag, Clock, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ChartCard } from "@/components/dashboard/chart-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent, type ChartConfig } from "@/components/ui/chart";
import { api } from "@/lib/api";
import { formatUSD } from "@/lib/format";
import { useManagerStore } from "@/components/dashboard/manager-store-context";
import type { ManagerStats } from "@/types/api";

const salesConfig = { sales: { label: "Sales", color: "var(--chart-1)" } } satisfies ChartConfig;
const stockConfig = { count: { label: "Products", color: "var(--chart-2)" } } satisfies ChartConfig;
const statusConfig = {
  pending: { label: "Pending", color: "var(--chart-1)" },
  confirmed: { label: "Confirmed", color: "var(--chart-2)" },
  processing: { label: "Processing", color: "var(--chart-3)" },
  ready: { label: "Ready", color: "var(--chart-4)" },
  out_for_delivery: { label: "Out for delivery", color: "var(--chart-5)" },
  delivered: { label: "Delivered", color: "var(--primary)" },
  cancelled: { label: "Cancelled", color: "var(--muted-foreground)" },
} satisfies ChartConfig;

function shortDate(value: string) {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

export default function ManagerOverviewPage() {
  useEffect(() => { document.title = "Manager overview | GreenBasket"; }, []);
  const { hasStore, loading: storeLoading, noStore } = useManagerStore();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["stats", "manager"],
    queryFn: () => api<ManagerStats>("/manager/stats"),
    enabled: hasStore,
  });

  if (storeLoading) {
    return <div className="space-y-6"><PageHeader title="Overview" description="Your store performance at a glance." /><Skeleton className="h-40 rounded-xl" /></div>;
  }

  if (noStore) {
    return (
      <div className="space-y-6">
        <PageHeader title="Overview" description="Your store performance at a glance." />
        <div className="flex min-h-[50vh] items-center justify-center rounded-xl border border-dashed bg-card p-8 text-center">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Waiting for store assignment</h2>
            <p className="mt-2 text-sm text-muted-foreground">An admin will assign your store soon.</p>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Overview" description="Your store performance at a glance." />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
        <div className="grid gap-4 xl:grid-cols-2"><Skeleton className="h-80 rounded-xl" /><Skeleton className="h-80 rounded-xl" /></div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Overview" description="Your store performance at a glance." />
        <div className="rounded-xl border border-dashed bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">Could not load stats.</p>
          <Button variant="outline" className="mt-3" onClick={() => void refetch()}>Try again</Button>
        </div>
      </div>
    );
  }

  const stats = data.data;
  const cards = [
    { label: "Total products", value: String(stats.counts.products), icon: Package },
    { label: "Available", value: String(stats.counts.available), icon: BadgeCheck },
    { label: "Low stock", value: String(stats.counts.lowStock), icon: AlertTriangle },
    { label: "Out of stock", value: String(stats.counts.outOfStock), icon: Ban },
    { label: "Total orders", value: String(stats.counts.orders), icon: ShoppingBag },
    { label: "Pending orders", value: String(stats.counts.pending), icon: Clock },
    { label: "Completed orders", value: String(stats.counts.completed), icon: CheckCircle2 },
    { label: "Total sales", value: formatUSD(stats.sales), icon: DollarSign },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Overview" description="Your store performance at a glance." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => <StatCard key={card.label} {...card} />)}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <ChartCard title="Sales (last 14 days)">
          <ChartContainer config={salesConfig} className="min-h-64 w-full">
            <AreaChart data={stats.salesByDay}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="date" tickFormatter={shortDate} tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} width={48} />
              <ChartTooltip content={<ChartTooltipContent labelFormatter={(v) => shortDate(String(v))} />} />
              <Area dataKey="sales" type="monotone" fill="var(--color-sales)" fillOpacity={0.2} stroke="var(--color-sales)" />
            </AreaChart>
          </ChartContainer>
        </ChartCard>
        <ChartCard title="Orders by status">
          {stats.ordersByStatus.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">No orders yet.</p>
          ) : (
            <ChartContainer config={statusConfig} className="min-h-64 w-full">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent nameKey="status" />} />
                <Pie data={stats.ordersByStatus} dataKey="count" nameKey="status" innerRadius={55} outerRadius={90}>
                  {stats.ordersByStatus.map((entry) => (
                    <Cell key={entry.status} fill={`var(--color-${entry.status})`} />
                  ))}
                </Pie>
                <ChartLegend content={<ChartLegendContent nameKey="status" />} />
              </PieChart>
            </ChartContainer>
          )}
        </ChartCard>
      </div>
      <ChartCard title="Stock health">
        <ChartContainer config={stockConfig} className="min-h-56 w-full">
          <BarChart data={stats.stockBreakdown}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} allowDecimals={false} width={32} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="count" fill="var(--color-count)" radius={4} />
          </BarChart>
        </ChartContainer>
      </ChartCard>
    </div>
  );
}
