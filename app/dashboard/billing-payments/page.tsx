"use client";

import React, { useState, useEffect } from "react";
import { getSession } from "@/lib/api";

interface PaymentLog {
  id: string;
  invoiceNo: string;
  bookingId: string;
  amount: number;
  method: string;
  date: string;
  status: "Completed" | "Pending" | "Failed";
}

const MOCK_LOGS: PaymentLog[] = [
  { id: "1", invoiceNo: "INV-2026-001", bookingId: "4567894", amount: 500, method: "UPI", date: "2026-06-24", status: "Completed" },
  { id: "2", invoiceNo: "INV-2026-002", bookingId: "4567895", amount: 450, method: "UPI", date: "2026-06-24", status: "Completed" },
  { id: "3", invoiceNo: "INV-2026-003", bookingId: "4567834", amount: 400, method: "Card", date: "2026-06-23", status: "Completed" },
  { id: "4", invoiceNo: "INV-2026-004", bookingId: "4567854", amount: 375, method: "Cash", date: "2026-06-23", status: "Completed" },
];

export default function BillingPaymentsPage() {
  const [restaurantId, setRestaurantId] = useState<number | null>(null);

  useEffect(() => {
    const { restaurant } = getSession();
    if (restaurant) setRestaurantId(restaurant.id);
  }, []);

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none">
        <h2 className="text-[#3c1a4c] text-lg font-bold font-outfit">
          Billing Payments History
        </h2>
        <div className="bg-white rounded-2xl shadow-xs border border-zinc-100 px-6 py-3.5 select-none">
          <p className="text-zinc-500 font-medium font-outfit text-sm">
            Restaurant ID: <span className="font-bold text-zinc-950 font-outfit">{restaurantId ?? "—"}</span>
          </p>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] shadow-xl border border-zinc-100/50 p-6 sm:p-10 md:p-12">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-100 text-[#091540] text-xs font-bold font-outfit pb-4">
                <th className="pb-4 font-outfit">Invoice No</th>
                <th className="pb-4 font-outfit">Booking ID</th>
                <th className="pb-4 font-outfit">Amount</th>
                <th className="pb-4 font-outfit">Method</th>
                <th className="pb-4 font-outfit">Date</th>
                <th className="pb-4 font-outfit">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100/80 text-zinc-900 text-sm font-semibold font-outfit">
              {MOCK_LOGS.map((log) => (
                <tr key={log.id} className="hover:bg-zinc-50/50 transition">
                  <td className="py-4 font-outfit text-brand-purple">{log.invoiceNo}</td>
                  <td className="py-4 font-outfit">{log.bookingId}</td>
                  <td className="py-4 font-outfit">₹ {log.amount}</td>
                  <td className="py-4 font-outfit text-zinc-500">{log.method}</td>
                  <td className="py-4 font-outfit text-zinc-500 font-medium">{log.date}</td>
                  <td className="py-4 font-outfit">
                    <span className="bg-emerald-500 text-white text-[10px] font-bold tracking-wide font-outfit px-2.5 py-1 rounded-lg">
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
