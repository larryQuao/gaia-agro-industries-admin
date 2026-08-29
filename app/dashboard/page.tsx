"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import Link from "next/link";

interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  ordersByStatus: Record<string, number>;
  recentOrders: {
    id: string;
    fullName: string;
    totalAmount: number;
    status: string;
    createdAt: string;
  }[];
  lowStockProducts: {
    id: string;
    name: string;
    stockQty: number;
  }[];
}

const statCards = [
  {
    key: "products",
    label: "Total Products",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
      </svg>
    ),
    accent: "bg-olive-100 text-olive-600",
    dot: "bg-olive-400",
  },
  {
    key: "orders",
    label: "Total Orders",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
      </svg>
    ),
    accent: "bg-forest-50 text-forest-500",
    dot: "bg-forest-400",
  },
  {
    key: "revenue",
    label: "Total Revenue",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    accent: "bg-bark-50 text-bark-500",
    dot: "bg-bark-400",
  },
  {
    key: "pending",
    label: "Pending Orders",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    accent: "bg-cream-200 text-bark-500",
    dot: "bg-bark-300",
  },
];

const statusColors: Record<string, string> = {
  PENDING: "bg-cream-200 text-bark-600",
  CONFIRMED: "bg-olive-100 text-olive-600",
  PROCESSING: "bg-forest-50 text-forest-500",
  SHIPPED: "bg-olive-200 text-olive-600",
  DELIVERED: "bg-forest-100 text-forest-500",
  CANCELLED: "bg-bark-100 text-bark-500",
};

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/dashboard/stats")
      .then((res) => res.json())
      .then(setStats)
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

  if (!stats) return <p className="text-bark-400">Failed to load dashboard data.</p>;

  const values: Record<string, string | number> = {
    products: stats.totalProducts,
    orders: stats.totalOrders,
    revenue: `GH₵ ${stats.totalRevenue.toFixed(2)}`,
    pending: stats.ordersByStatus["PENDING"] || 0,
  };

  return (
    <div>
      <h1 className="font-serif text-3xl font-semibold text-bark-600 mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        {statCards.map((card) => (
          <div
            key={card.key}
            className="bg-white rounded-2xl p-6 border border-cream-200 hover:border-olive-200 transition-colors"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.accent}`}>
                {card.icon}
              </div>
              <span className={`w-2 h-2 rounded-full ${card.dot}`} />
            </div>
            <p className="text-2xl font-semibold text-bark-600">{values[card.key]}</p>
            <p className="text-sm text-bark-300 mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-cream-200 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-serif text-xl font-semibold text-bark-600">Recent Orders</h2>
            <Link
              href="/dashboard/orders"
              className="text-[13px] text-olive-500 tracking-wide uppercase hover:text-olive-600 transition-colors"
            >
              View all
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <div className="text-center py-8">
              <svg className="w-10 h-10 mx-auto text-cream-300 mb-3" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p className="text-bark-300 text-sm">No orders yet.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {stats.recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/dashboard/orders/${order.id}`}
                  className="flex items-center justify-between p-3.5 rounded-xl hover:bg-cream-50 transition-colors"
                >
                  <div>
                    <p className="font-medium text-sm text-bark-600">{order.fullName}</p>
                    <p className="text-xs text-bark-300 mt-0.5">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-sm text-bark-600">
                      GH₵ {order.totalAmount.toFixed(2)}
                    </p>
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${statusColors[order.status] || "bg-cream-100 text-bark-400"}`}
                    >
                      {order.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-cream-200 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-serif text-xl font-semibold text-bark-600">Low Stock Alerts</h2>
            <Link
              href="/dashboard/products"
              className="text-[13px] text-olive-500 tracking-wide uppercase hover:text-olive-600 transition-colors"
            >
              View all
            </Link>
          </div>
          {stats.lowStockProducts.length === 0 ? (
            <div className="text-center py-8">
              <svg className="w-10 h-10 mx-auto text-cream-300 mb-3" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <p className="text-bark-300 text-sm">All products are well stocked.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {stats.lowStockProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-cream-50 border border-cream-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-bark-50 flex items-center justify-center">
                      <svg className="w-4 h-4 text-bark-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                      </svg>
                    </div>
                    <p className="font-medium text-sm text-bark-600">{product.name}</p>
                  </div>
                  <span className="text-sm text-bark-400 font-medium">
                    {product.stockQty} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
