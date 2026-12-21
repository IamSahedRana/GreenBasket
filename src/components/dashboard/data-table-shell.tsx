import type React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type DataTableShellProps = {
  title: string;
  toolbar?: React.ReactNode;
  children: React.ReactNode;
  pagination?: React.ReactNode;
};

export function DataTableShell({ title, toolbar, children, pagination }: DataTableShellProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <CardTitle>{title}</CardTitle>
        {toolbar ? <div className="flex flex-wrap items-center gap-2">{toolbar}</div> : null}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="overflow-x-auto">{children}</div>
        {pagination}
      </CardContent>
    </Card>
  );
}
