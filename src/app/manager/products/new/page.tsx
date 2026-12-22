"use client";
import { useEffect } from "react";

import { PageHeader } from "@/components/dashboard/page-header";
import { ProductForm } from "@/components/product/product-form";

export default function NewProductPage() {
  useEffect(() => { document.title = "Add product | GreenBasket"; }, []);
  return (
    <div className="space-y-6">
      <PageHeader title="Add product" description="Add a new product to your store." />
      <ProductForm mode="create" />
    </div>
  );
}
