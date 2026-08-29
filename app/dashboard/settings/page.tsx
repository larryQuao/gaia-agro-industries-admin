"use client";

import { useEffect, useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";

const SETTING_FIELDS = [
  { key: "storeName", label: "Store Name", placeholder: "Gaia Agro Industries", type: "text" },
  { key: "storeEmail", label: "Contact Email", placeholder: "info@gaiaagro.com", type: "email" },
  { key: "storePhone", label: "Phone Number", placeholder: "+233 XX XXX XXXX", type: "tel" },
  { key: "storeAddress", label: "Address", placeholder: "123 Main Street, Accra", type: "text" },
  { key: "currency", label: "Currency", placeholder: "GH₵", type: "text" },
  { key: "shippingFee", label: "Shipping Fee (GH₵)", placeholder: "15.00", type: "number" },
  { key: "freeShippingMin", label: "Free Shipping Above (GH₵)", placeholder: "100.00", type: "number" },
  { key: "lowStockThreshold", label: "Low Stock Alert Threshold", placeholder: "20", type: "number" },
  { key: "momoNumber", label: "Mobile Money Number", placeholder: "024 XXX XXXX", type: "tel" },
  { key: "momoName", label: "Mobile Money Name", placeholder: "Gaia Agro Industries", type: "text" },
];

const SOCIAL_FIELDS = [
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/gaiaagro" },
  { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/gaiaagro" },
  { key: "twitter", label: "Twitter / X", placeholder: "https://x.com/gaiaagro" },
  { key: "whatsapp", label: "WhatsApp", placeholder: "+233XXXXXXXXX" },
];

export default function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch("/api/settings")
      .then((res) => res.json())
      .then(setSettings)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await apiFetch("/api/settings", {
        method: "PUT",
        body: JSON.stringify(settings),
      });

      if (!res.ok) throw new Error("Failed to save settings");
      toast.success("Settings saved successfully");
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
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
      <h1 className="font-serif text-3xl font-semibold text-bark-600 mb-6">Settings</h1>

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        <div className="bg-white rounded-2xl border border-cream-200 p-6">
          <h2 className="font-serif text-lg font-semibold text-bark-600 mb-4">Store Information</h2>
          <div className="grid grid-cols-2 gap-4">
            {SETTING_FIELDS.map((field) => (
              <div key={field.key} className={field.key === "storeAddress" ? "col-span-2" : ""}>
                <label className="block text-sm font-medium text-bark-500 mb-1.5">{field.label}</label>
                <input
                  type={field.type}
                  value={settings[field.key] || ""}
                  onChange={(e) => updateSetting(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  step={field.type === "number" ? "0.01" : undefined}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-cream-200 p-6">
          <h2 className="font-serif text-lg font-semibold text-bark-600 mb-4">Social & Contact Links</h2>
          <div className="grid grid-cols-2 gap-4">
            {SOCIAL_FIELDS.map((field) => (
              <div key={field.key}>
                <label className="block text-sm font-medium text-bark-500 mb-1.5">{field.label}</label>
                <input
                  type="text"
                  value={settings[field.key] || ""}
                  onChange={(e) => updateSetting(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 bg-forest-500 text-white rounded-xl text-[13px] font-medium tracking-wider uppercase hover:bg-forest-600 disabled:opacity-50 transition-colors cursor-pointer"
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </form>
    </div>
  );
}
