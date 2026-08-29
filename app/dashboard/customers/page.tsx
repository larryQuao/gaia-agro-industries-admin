"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

interface Customer {
  email: string;
  fullName: string;
  phone: string;
  city: string;
  region: string;
  orderCount: number;
  totalSpent: number;
  lastOrder: string;
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    apiFetch("/api/customers")
      .then((res) => res.json())
      .then(setCustomers)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = customers.filter(
    (c) =>
      c.fullName.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search)
  );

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
        <h1 className="font-serif text-3xl font-semibold text-bark-600">Customers</h1>
        <span className="text-sm text-bark-300">{customers.length} total</span>
      </div>

      <div className="mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, or phone..."
          className="w-full max-w-md px-3.5 py-2.5 border border-cream-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-olive-300 focus:border-transparent bg-cream-50 text-bark-600 placeholder:text-bark-300 text-sm"
        />
      </div>

      <div className="bg-white rounded-2xl border border-cream-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-cream-200">
                <th className="text-left px-6 py-3.5 text-[11px] font-medium text-bark-300 uppercase tracking-wider">Customer</th>
                <th className="text-left px-6 py-3.5 text-[11px] font-medium text-bark-300 uppercase tracking-wider">Phone</th>
                <th className="text-left px-6 py-3.5 text-[11px] font-medium text-bark-300 uppercase tracking-wider">Location</th>
                <th className="text-left px-6 py-3.5 text-[11px] font-medium text-bark-300 uppercase tracking-wider">Orders</th>
                <th className="text-left px-6 py-3.5 text-[11px] font-medium text-bark-300 uppercase tracking-wider">Total Spent</th>
                <th className="text-left px-6 py-3.5 text-[11px] font-medium text-bark-300 uppercase tracking-wider">Last Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-100">
              {filtered.map((customer) => (
                <tr key={customer.email} className="hover:bg-cream-50 transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-bark-600 text-sm">{customer.fullName}</p>
                      <p className="text-bark-300 text-xs">{customer.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-bark-500">{customer.phone}</td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-bark-500">{customer.city}, {customer.region}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 bg-olive-50 text-olive-500 text-xs rounded-full font-medium">
                      {customer.orderCount}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-bark-600">
                    GH₵ {customer.totalSpent.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-sm text-bark-400">
                    {new Date(customer.lastOrder).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12">
            <svg className="w-10 h-10 mx-auto text-cream-300 mb-3" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
            <p className="text-bark-300 text-sm">
              {search ? "No customers match your search." : "No customers yet. They'll appear here once orders come in."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
