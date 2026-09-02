"use client";

import { useEffect, useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";

interface Coupon {
  id: string;
  code: string;
  type: "PERCENTAGE" | "FIXED";
  value: number;
  minOrder: number;
  maxUses: number | null;
  usedCount: number;
  active: boolean;
  expiresAt: string | null;
  createdAt: string;
}

const emptyCoupon: { code: string; type: "PERCENTAGE" | "FIXED"; value: number; minOrder: number; maxUses: string; expiresAt: string } = {
  code: "",
  type: "PERCENTAGE",
  value: 0,
  minOrder: 0,
  maxUses: "",
  expiresAt: "",
};

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyCoupon);
  const [saving, setSaving] = useState(false);

  const fetchCoupons = () => {
    apiFetch("/api/coupons")
      .then((res) => res.json())
      .then(setCoupons)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const body = {
      code: form.code,
      type: form.type,
      value: form.value,
      minOrder: form.minOrder,
      maxUses: form.maxUses ? parseInt(form.maxUses) : null,
      expiresAt: form.expiresAt || null,
    };

    try {
      const res = editingId
        ? await apiFetch(`/api/coupons/${editingId}`, { method: "PUT", body: JSON.stringify(body) })
        : await apiFetch("/api/coupons", { method: "POST", body: JSON.stringify(body) });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save coupon");
      }

      toast.success(editingId ? "Coupon updated" : `Coupon "${form.code.toUpperCase()}" created`);
      setForm(emptyCoupon);
      setShowForm(false);
      setEditingId(null);
      fetchCoupons();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save coupon");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (coupon: Coupon) => {
    setEditingId(coupon.id);
    setForm({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      minOrder: coupon.minOrder,
      maxUses: coupon.maxUses?.toString() || "",
      expiresAt: coupon.expiresAt ? coupon.expiresAt.slice(0, 10) : "",
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string, code: string) => {
    if (!confirm(`Delete coupon "${code}"?`)) return;
    try {
      const res = await apiFetch(`/api/coupons/${id}`, { method: "DELETE" });
      if (res.ok) {
        setCoupons((prev) => prev.filter((c) => c.id !== id));
        toast.success(`"${code}" deleted`);
      } else {
        toast.error("Failed to delete coupon");
      }
    } catch {
      toast.error("Failed to delete coupon");
    }
  };

  const toggleActive = async (coupon: Coupon) => {
    try {
      const res = await apiFetch(`/api/coupons/${coupon.id}`, {
        method: "PUT",
        body: JSON.stringify({ ...coupon, active: !coupon.active }),
      });
      if (res.ok) {
        fetchCoupons();
        toast.success(`"${coupon.code}" ${coupon.active ? "deactivated" : "activated"}`);
      }
    } catch {
      toast.error("Failed to update coupon");
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyCoupon);
  };

  const inputClass =
    "w-full px-3.5 py-2.5 border border-cream-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-olive-300 focus:border-transparent bg-cream-50 text-bark-600 placeholder:text-bark-300 text-sm";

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
        <h1 className="font-serif text-3xl font-semibold text-bark-600">Coupons</h1>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="px-5 py-2.5 bg-forest-500 text-white rounded-xl text-[13px] font-medium tracking-wider uppercase hover:bg-forest-600 transition-colors cursor-pointer"
          >
            + Add Coupon
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-cream-200 p-5 mb-6 space-y-4">
          <h2 className="font-serif text-lg font-semibold text-bark-600">
            {editingId ? "Edit Coupon" : "New Coupon"}
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-bark-500 mb-1.5">Code</label>
              <input
                type="text"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="e.g. SAVE20"
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-bark-500 mb-1.5">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as "PERCENTAGE" | "FIXED" })}
                className={inputClass}
              >
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED">Fixed Amount (GH₵)</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-bark-500 mb-1.5">
                {form.type === "PERCENTAGE" ? "Discount (%)" : "Discount (GH₵)"}
              </label>
              <input
                type="number"
                value={form.value || ""}
                onChange={(e) => setForm({ ...form, value: parseFloat(e.target.value) || 0 })}
                required
                min="0"
                step={form.type === "PERCENTAGE" ? "1" : "0.01"}
                max={form.type === "PERCENTAGE" ? "100" : undefined}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-bark-500 mb-1.5">Min Order (GH₵)</label>
              <input
                type="number"
                value={form.minOrder || ""}
                onChange={(e) => setForm({ ...form, minOrder: parseFloat(e.target.value) || 0 })}
                min="0"
                step="0.01"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-bark-500 mb-1.5">Max Uses</label>
              <input
                type="number"
                value={form.maxUses}
                onChange={(e) => setForm({ ...form, maxUses: e.target.value })}
                placeholder="Unlimited"
                min="1"
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-bark-500 mb-1.5">Expires</label>
            <input
              type="date"
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
              className={`max-w-xs ${inputClass}`}
            />
          </div>
          <div className="flex gap-3 pt-1">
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
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-cream-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-cream-200">
                <th className="text-left px-6 py-3.5 text-[11px] font-medium text-bark-300 uppercase tracking-wider">Code</th>
                <th className="text-left px-6 py-3.5 text-[11px] font-medium text-bark-300 uppercase tracking-wider">Discount</th>
                <th className="text-left px-6 py-3.5 text-[11px] font-medium text-bark-300 uppercase tracking-wider">Min Order</th>
                <th className="text-left px-6 py-3.5 text-[11px] font-medium text-bark-300 uppercase tracking-wider">Usage</th>
                <th className="text-left px-6 py-3.5 text-[11px] font-medium text-bark-300 uppercase tracking-wider">Expires</th>
                <th className="text-left px-6 py-3.5 text-[11px] font-medium text-bark-300 uppercase tracking-wider">Status</th>
                <th className="text-right px-6 py-3.5 text-[11px] font-medium text-bark-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-100">
              {coupons.map((coupon) => {
                const isExpired = coupon.expiresAt && new Date(coupon.expiresAt) < new Date();
                return (
                  <tr key={coupon.id} className="hover:bg-cream-50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-mono font-medium text-bark-600 text-sm">{coupon.code}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-bark-500">
                      {coupon.type === "PERCENTAGE" ? `${coupon.value}%` : `GH₵ ${coupon.value.toFixed(2)}`}
                    </td>
                    <td className="px-6 py-4 text-sm text-bark-400">
                      {coupon.minOrder > 0 ? `GH₵ ${coupon.minOrder.toFixed(2)}` : "—"}
                    </td>
                    <td className="px-6 py-4 text-sm text-bark-500">
                      {coupon.usedCount}{coupon.maxUses ? ` / ${coupon.maxUses}` : ""}
                    </td>
                    <td className="px-6 py-4 text-sm text-bark-400">
                      {coupon.expiresAt ? new Date(coupon.expiresAt).toLocaleDateString() : "Never"}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleActive(coupon)}
                        className={`px-2.5 py-1 text-xs rounded-full font-medium cursor-pointer transition-colors ${
                          !coupon.active || isExpired
                            ? "bg-bark-100 text-bark-400"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {isExpired ? "Expired" : coupon.active ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          onClick={() => handleEdit(coupon)}
                          className="inline-flex items-center gap-1 text-sm text-olive-500 hover:text-olive-600 transition-colors cursor-pointer"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                          </svg>
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(coupon.id, coupon.code)}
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
                );
              })}
            </tbody>
          </table>
        </div>

        {coupons.length === 0 && (
          <div className="text-center py-12">
            <svg className="w-10 h-10 mx-auto text-cream-300 mb-3" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" />
            </svg>
            <p className="text-bark-300 text-sm">No coupons yet.</p>
            <button
              onClick={() => setShowForm(true)}
              className="text-olive-500 hover:underline text-sm mt-1 cursor-pointer"
            >
              Create your first coupon
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
