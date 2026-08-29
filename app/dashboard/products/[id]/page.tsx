"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import ProductForm from "@/components/ProductForm";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    apiFetch(`/api/products/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Not found");
        return res.json();
      })
      .then(setProduct)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-forest-500" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="text-center py-16">
        <svg className="w-12 h-12 mx-auto text-cream-300 mb-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
        <p className="text-bark-400 mb-4">Product not found.</p>
        <button
          onClick={() => router.push("/dashboard/products")}
          className="text-sm text-olive-500 hover:underline cursor-pointer"
        >
          Back to Products
        </button>
      </div>
    );
  }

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
      <h1 className="font-serif text-3xl font-semibold text-bark-600 mb-6">Edit Product</h1>
      <ProductForm product={product} />
    </div>
  );
}
