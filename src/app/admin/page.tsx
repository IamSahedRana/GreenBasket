"use client";
import { useEffect } from "react";

import { useQuery } from "@tanstack/react-query";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { Banknote, CheckCircle2, Clock, Package, ShoppingBag, Store, Users, UserCog } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ChartCard } from "@/components/dashboard/chart-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent, type ChartConfig } from "@/components/ui/chart";
import { api } from "@/lib/api";
import { formatUSD } from "@/lib/format";

type AdminStats = {
  counts: { customers: number; managers: number; stores: number; products: number; orders: number; pendingOrders: number; deliveredOrders: number };
  revenue: number;
  revenueByDay: { date: string; revenue: number }[];
  ordersByStatus: { status: string; count: number }[];
  topStores: { name: string; revenue: number }[];
};

const revenueConfig = { revenue: { label: "Revenue", color: "var(--chart-1)" } } satisfies ChartConfig;
const storeConfig = { revenue: { label: "Revenue", color: "var(--chart-2)" } } satisfies ChartConfig;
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

export default function AdminOverviewPage() {
  useEffect(() => { document.title = "Admin overview | GreenBasket"; }, []);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["stats", "admin"],
    queryFn: () => api<AdminStats>("/admin/stats"),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Overview" description="Platform statistics and activity." />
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
        <PageHeader title="Overview" description="Platform statistics and activity." />
        <div className="rounded-xl border border-dashed bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">Could not load stats.</p>
          <Button variant="outline" className="mt-3" onClick={() => void refetch()}>Try again</Button>
        </div>
      </div>
    );
  }

  const stats = data.data;
  const cards = [
    { label: "Customers", value: String(stats.counts.customers), icon: Users },
    { label: "Managers", value: String(stats.counts.managers), icon: UserCog },
    { label: "Stores", value: String(stats.counts.stores), icon: Store },
    { label: "Products", value: String(stats.counts.products), icon: Package },
    { label: "Orders", value: String(stats.counts.orders), icon: ShoppingBag },
    { label: "Pending orders", value: String(stats.counts.pendingOrders), icon: Clock },
    { label: "Delivered orders", value: String(stats.counts.deliveredOrders), icon: CheckCircle2 },
    { label: "Revenue", value: formatUSD(stats.revenue), icon: Banknote },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Overview" description="Platform statistics and activity." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => <StatCard key={card.label} {...card} />)}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <ChartCard title="Revenue (last 14 days)">
          <ChartContainer config={revenueConfig} className="min-h-64 w-full">
            <AreaChart data={stats.revenueByDay}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="date" tickFormatter={shortDate} tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} width={48} />
              <ChartTooltip content={<ChartTooltipContent labelFormatter={(v) => shortDate(String(v))} />} />
              <Area dataKey="revenue" type="monotone" fill="var(--color-revenue)" fillOpacity={0.2} stroke="var(--color-revenue)" />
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
      <ChartCard title="Top stores by revenue">
        {stats.topStores.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">No paid orders yet.</p>
        ) : (
          <ChartContainer config={storeConfig} className="min-h-72 w-full">
            <BarChart data={stats.topStores} layout="vertical" margin={{ left: 16 }}>
              <CartesianGrid horizontal={false} />
              <XAxis type="number" tickLine={false} axisLine={false} />
              <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} width={120} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} />
            </BarChart>
          </ChartContainer>
        )}
      </ChartCard>
    </div>
  );
}
