"use client";

import { useRouter } from "next/navigation";
import ProductForm from "@/components/ProductForm";

export default function NewProductPage() {
  const router = useRouter();

  return (
    <div>
      <button
        onClick={() => router.push("/dashboard/products")}
        className="text-sm text-bark-300 hover:text-bark-500 mb-4 flex items-center gap-1 cursor-pointer"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back to Products
      </button>
      <h1 className="font-serif text-3xl font-semibold text-bark-600 mb-6">Add New Product</h1>
      <ProductForm />
    </div>
  );
}
