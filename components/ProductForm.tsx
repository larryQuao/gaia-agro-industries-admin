"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import ImageInput from "./ImageInput";

interface ProductData {
  id?: string;
  name: string;
  slug: string;
  category: string;
  tagline: string;
  description: string;
  uses: string[];
  price: string;
  priceValue: number;
  image: string;
  bgImage: string;
  inStock: boolean;
  stockQty: number;
}

interface Category {
  id: string;
  name: string;
}

const emptyProduct: ProductData = {
  name: "",
  slug: "",
  category: "",
  tagline: "",
  description: "",
  uses: [""],
  price: "",
  priceValue: 0,
  image: "",
  bgImage: "",
  inStock: true,
  stockQty: 100,
};

export default function ProductForm({ product }: { product?: ProductData }) {
  const router = useRouter();
  const isEdit = !!product?.id;
  const [form, setForm] = useState<ProductData>(product || emptyProduct);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    apiFetch("/api/categories")
      .then((res) => res.json())
      .then((cats: Category[]) => {
        setCategories(cats);
        if (!product && cats.length > 0 && !form.category) {
          setForm((prev) => ({ ...prev, category: cats[0].name }));
        }
      })
      .catch(console.error);
  }, []);

  const updateField = (field: keyof ProductData, value: unknown) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const generateSlug = (name: string) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  };

  const handleNameChange = (name: string) => {
    updateField("name", name);
    if (!isEdit) {
      updateField("slug", generateSlug(name));
    }
  };

  const handlePriceChange = (value: number) => {
    updateField("priceValue", value);
    updateField("price", `GH₵ ${value.toFixed(2)}`);
  };

  const handleUsesChange = (index: number, value: string) => {
    const newUses = [...form.uses];
    newUses[index] = value;
    setForm((prev) => ({ ...prev, uses: newUses }));
  };

  const addUse = () => setForm((prev) => ({ ...prev, uses: [...prev.uses, ""] }));
  const removeUse = (index: number) =>
    setForm((prev) => ({ ...prev, uses: prev.uses.filter((_, i) => i !== index) }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const body = { ...form, uses: form.uses.filter((u) => u.trim()) };

    try {
      const res = isEdit
        ? await apiFetch(`/api/products/${product!.id}`, { method: "PUT", body: JSON.stringify(body) })
        : await apiFetch("/api/products", { method: "POST", body: JSON.stringify(body) });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save product");
      }

      toast.success(isEdit ? `"${form.name}" updated successfully` : `"${form.name}" created successfully`);
      router.push("/dashboard/products");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full px-3.5 py-2.5 border border-cream-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-olive-300 focus:border-transparent bg-cream-50 text-bark-600 placeholder:text-bark-300 text-sm";

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl bg-white rounded-2xl border border-cream-200 p-6 space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-bark-500 mb-1.5">Name</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => handleNameChange(e.target.value)}
            required
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-bark-500 mb-1.5">Slug</label>
          <input
            type="text"
            value={form.slug}
            onChange={(e) => updateField("slug", e.target.value)}
            required
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-bark-500 mb-1.5">Category</label>
          <select
            value={form.category}
            onChange={(e) => updateField("category", e.target.value)}
            className={inputClass}
          >
            {categories.length === 0 && <option value="">Loading...</option>}
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>{cat.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-bark-500 mb-1.5">Tagline</label>
          <input
            type="text"
            value={form.tagline}
            onChange={(e) => updateField("tagline", e.target.value)}
            required
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-bark-500 mb-1.5">Description</label>
        <textarea
          value={form.description}
          onChange={(e) => updateField("description", e.target.value)}
          required
          rows={3}
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-bark-500 mb-1.5">Uses</label>
        <div className="space-y-2">
          {form.uses.map((use, i) => (
            <div key={i} className="flex gap-2">
              <input
                type="text"
                value={use}
                onChange={(e) => handleUsesChange(i, e.target.value)}
                className={`flex-1 ${inputClass}`}
                placeholder={`Use #${i + 1}`}
              />
              {form.uses.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeUse(i)}
                  className="px-3 text-bark-300 hover:text-bark-500 cursor-pointer transition-colors"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addUse}
          className="mt-2 text-sm text-olive-500 hover:text-olive-600 cursor-pointer transition-colors"
        >
          + Add use
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-bark-500 mb-1.5">Price (GH₵)</label>
          <input
            type="number"
            value={form.priceValue || ""}
            onChange={(e) => handlePriceChange(parseFloat(e.target.value) || 0)}
            required
            min="0"
            step="0.01"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-bark-500 mb-1.5">Stock Qty</label>
          <input
            type="number"
            value={form.stockQty}
            onChange={(e) => updateField("stockQty", parseInt(e.target.value) || 0)}
            min="0"
            className={inputClass}
          />
        </div>
        <div className="flex items-end pb-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.inStock}
              onChange={(e) => updateField("inStock", e.target.checked)}
              className="w-4 h-4 text-olive-500 rounded border-cream-300"
            />
            <span className="text-sm text-bark-500">In Stock</span>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <ImageInput
          label="Product Image"
          value={form.image}
          onChange={(url) => updateField("image", url)}
        />
        <ImageInput
          label="Background Image"
          value={form.bgImage}
          onChange={(url) => updateField("bgImage", url)}
        />
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 bg-forest-500 text-white rounded-xl text-[13px] font-medium tracking-wider uppercase hover:bg-forest-600 disabled:opacity-50 transition-colors cursor-pointer"
        >
          {saving ? "Saving..." : isEdit ? "Update Product" : "Create Product"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/dashboard/products")}
          className="px-6 py-2.5 bg-cream-100 text-bark-500 rounded-xl text-[13px] font-medium tracking-wider uppercase hover:bg-cream-200 transition-colors cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
