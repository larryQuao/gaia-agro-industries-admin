"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

interface Analytics {
  revenueByMonth: Record<string, number>;
  ordersByMonth: Record<string, number>;
  topProducts: { name: string; sold: number; image: string }[];
  ordersByRegion: { region: string; orders: number; revenue: number }[];
}

export default function AnalyticsPage() {
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/dashboard/analytics")
      .then((res) => res.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-forest-500" />
      </div>
    );
  }

  if (!data) return <p className="text-bark-400">Failed to load analytics.</p>;

  const months = Object.keys(data.revenueByMonth).sort();
  const maxRevenue = Math.max(...Object.values(data.revenueByMonth), 1);
  const maxOrders = Math.max(...data.ordersByRegion.map((r) => r.orders), 1);

  const totalRevenue = Object.values(data.revenueByMonth).reduce((a, b) => a + b, 0);
  const totalOrders = Object.values(data.ordersByMonth).reduce((a, b) => a + b, 0);

  return (
    <div>
      <h1 className="font-serif text-3xl font-semibold text-bark-600 mb-6">Analytics</h1>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-cream-200 p-5">
          <p className="text-[11px] font-medium text-bark-300 uppercase tracking-wider mb-1">Total Revenue</p>
          <p className="text-2xl font-bold text-bark-600">GH₵ {totalRevenue.toFixed(2)}</p>
        </div>
        <div className="bg-white rounded-2xl border border-cream-200 p-5">
          <p className="text-[11px] font-medium text-bark-300 uppercase tracking-wider mb-1">Total Orders</p>
          <p className="text-2xl font-bold text-bark-600">{totalOrders}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-2xl border border-cream-200 p-5">
          <h2 className="font-serif text-lg font-semibold text-bark-600 mb-4">Revenue by Month</h2>
          {months.length === 0 ? (
            <p className="text-bark-300 text-sm py-8 text-center">No revenue data yet.</p>
          ) : (
            <div className="space-y-3">
              {months.map((month) => {
                const rev = data.revenueByMonth[month];
                const pct = (rev / maxRevenue) * 100;
                return (
                  <div key={month}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-bark-500">{formatMonth(month)}</span>
                      <span className="font-medium text-bark-600">GH₵ {rev.toFixed(2)}</span>
                    </div>
                    <div className="h-2 bg-cream-100 rounded-full overflow-hidden">
                      <div className="h-full bg-forest-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-cream-200 p-5">
          <h2 className="font-serif text-lg font-semibold text-bark-600 mb-4">Orders by Region</h2>
          {data.ordersByRegion.length === 0 ? (
            <p className="text-bark-300 text-sm py-8 text-center">No order data yet.</p>
          ) : (
            <div className="space-y-3">
              {data.ordersByRegion.map((r) => {
                const pct = (r.orders / maxOrders) * 100;
                return (
                  <div key={r.region}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-bark-500">{r.region}</span>
                      <span className="text-bark-400">{r.orders} orders · GH₵ {r.revenue.toFixed(2)}</span>
                    </div>
                    <div className="h-2 bg-cream-100 rounded-full overflow-hidden">
                      <div className="h-full bg-olive-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-cream-200 p-5">
        <h2 className="font-serif text-lg font-semibold text-bark-600 mb-4">Top Selling Products</h2>
        {data.topProducts.length === 0 ? (
          <p className="text-bark-300 text-sm py-8 text-center">No sales data yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {data.topProducts.map((product, i) => (
              <div key={product.name} className="flex items-center gap-3 p-3 rounded-xl bg-cream-50">
                <span className="text-lg font-bold text-bark-200">#{i + 1}</span>
                <img src={product.image} alt={product.name} className="w-10 h-10 rounded-lg object-cover" />
                <div className="min-w-0">
                  <p className="font-medium text-bark-600 text-sm truncate">{product.name}</p>
                  <p className="text-xs text-bark-300">{product.sold} sold</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function formatMonth(ym: string) {
  const [year, month] = ym.split("-");
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${names[parseInt(month) - 1]} ${year}`;
}
