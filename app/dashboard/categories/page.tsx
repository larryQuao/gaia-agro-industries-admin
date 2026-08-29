"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";

interface Category {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  _count: { products: number };
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchCategories = () => {
    apiFetch("/api/categories")
      .then((res) => res.json())
      .then(setCategories)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);

    try {
      const res = editingId
        ? await apiFetch(`/api/categories/${editingId}`, {
            method: "PUT",
            body: JSON.stringify({ name: name.trim() }),
          })
        : await apiFetch("/api/categories", {
            method: "POST",
            body: JSON.stringify({ name: name.trim() }),
          });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save category");
      }

      toast.success(editingId ? `Category updated` : `"${name.trim()}" created`);
      setName("");
      setShowForm(false);
      setEditingId(null);
      fetchCategories();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save category");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingId(category.id);
    setName(category.name);
    setShowForm(true);
  };

  const handleDelete = async (id: string, catName: string) => {
    if (!confirm(`Delete "${catName}"? Products using this category won't be deleted.`)) return;

    try {
      const res = await apiFetch(`/api/categories/${id}`, { method: "DELETE" });
      if (res.ok) {
        setCategories((prev) => prev.filter((c) => c.id !== id));
        toast.success(`"${catName}" deleted`);
      } else {
        toast.error("Failed to delete category");
      }
    } catch {
      toast.error("Failed to delete category");
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setName("");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-forest-500" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-serif text-3xl font-semibold text-bark-600">Categories</h1>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="px-5 py-2.5 bg-forest-500 text-white rounded-xl text-[13px] font-medium tracking-wider uppercase hover:bg-forest-600 transition-colors cursor-pointer"
          >
            + Add Category
          </button>
        )}
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-cream-200 p-5 mb-6 flex items-end gap-4"
        >
          <div className="flex-1">
            <label className="block text-sm font-medium text-bark-500 mb-1.5">
              {editingId ? "Edit Category" : "New Category"}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Herb, Spice, Root..."
              required
              autoFocus
              className="w-full px-3.5 py-2.5 border border-cream-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-olive-300 focus:border-transparent bg-cream-50 text-bark-600 placeholder:text-bark-300 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 bg-forest-500 text-white rounded-xl text-[13px] font-medium tracking-wider uppercase hover:bg-forest-600 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {saving ? "Saving..." : editingId ? "Update" : "Create"}
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="px-5 py-2.5 bg-cream-100 text-bark-500 rounded-xl text-[13px] font-medium tracking-wider uppercase hover:bg-cream-200 transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-cream-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-cream-200">
              <th className="text-left px-6 py-3.5 text-[11px] font-medium text-bark-300 uppercase tracking-wider">
                Name
              </th>
              <th className="text-left px-6 py-3.5 text-[11px] font-medium text-bark-300 uppercase tracking-wider">
                Slug
              </th>
              <th className="text-left px-6 py-3.5 text-[11px] font-medium text-bark-300 uppercase tracking-wider">
                Products
              </th>
              <th className="text-right px-6 py-3.5 text-[11px] font-medium text-bark-300 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-100">
            {categories.map((cat) => (
              <tr key={cat.id} className="hover:bg-cream-50 transition-colors">
                <td className="px-6 py-4">
                  <span className="font-medium text-bark-600 text-sm">{cat.name}</span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-bark-300 text-sm">{cat.slug}</span>
                </td>
                <td className="px-6 py-4">
                  <span className="px-2.5 py-1 bg-olive-50 text-olive-500 text-xs rounded-full font-medium">
                    {cat._count.products} {cat._count.products === 1 ? "product" : "products"}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-3">
                    <button
                      onClick={() => handleEdit(cat)}
                      className="inline-flex items-center gap-1 text-sm text-olive-500 hover:text-olive-600 transition-colors cursor-pointer"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                      </svg>
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id, cat.name)}
                      className="inline-flex items-center gap-1 text-sm text-bark-300 hover:text-bark-500 cursor-pointer transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                      </svg>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {categories.length === 0 && (
          <div className="text-center py-12">
            <svg className="w-10 h-10 mx-auto text-cream-300 mb-3" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z" />
            </svg>
            <p className="text-bark-300 text-sm">No categories yet.</p>
            <button
              onClick={() => setShowForm(true)}
              className="text-olive-500 hover:underline text-sm mt-1 cursor-pointer"
            >
              Add your first category
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
