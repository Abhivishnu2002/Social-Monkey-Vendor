"use client";

import React, { useState, useEffect } from "react";
import { getSession } from "@/lib/api";

export default function AnalyticsPage() {
  const [restaurantId, setRestaurantId] = useState<number | null>(null);
  const [restaurantName, setRestaurantName] = useState("");

  useEffect(() => {
    const { restaurant } = getSession();
    if (restaurant) {
      setRestaurantId(restaurant.id);
      setRestaurantName(restaurant.name);
    }
  }, []);

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col space-y-6">
      {/* Top Banner Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none">
        <h2 className="text-[#3c1a4c] text-lg font-bold font-outfit">
          Analytics Dashboard for <span className="text-brand-purple">{restaurantName || "Restaurant"}</span>
        </h2>
        <div className="bg-white rounded-2xl shadow-xs border border-zinc-100 px-6 py-3.5 select-none">
          <p className="text-zinc-500 font-medium font-outfit text-sm">
            Restaurant ID: <span className="font-bold text-zinc-950 font-outfit">{restaurantId ?? "—"}</span>
          </p>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-[1.5rem] shadow-xs border border-zinc-100/80 p-6 flex flex-col justify-between">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider font-outfit">Total Sales</span>
          <h3 className="text-3xl font-extrabold text-[#3c1a4c] mt-2 font-outfit">₹1,24,500</h3>
          <span className="text-emerald-500 text-xs font-bold font-outfit mt-2 flex items-center">
            ↑ 12.5% vs last week
          </span>
        </div>

        <div className="bg-white rounded-[1.5rem] shadow-xs border border-zinc-100/80 p-6 flex flex-col justify-between">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider font-outfit">Table Orders</span>
          <h3 className="text-3xl font-extrabold text-[#3c1a4c] mt-2 font-outfit">342</h3>
          <span className="text-emerald-500 text-xs font-bold font-outfit mt-2 flex items-center">
            ↑ 8.2% vs last week
          </span>
        </div>

        <div className="bg-white rounded-[1.5rem] shadow-xs border border-zinc-100/80 p-6 flex flex-col justify-between">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider font-outfit">Seat Bookings</span>
          <h3 className="text-3xl font-extrabold text-[#3c1a4c] mt-2 font-outfit">89</h3>
          <span className="text-rose-500 text-xs font-bold font-outfit mt-2 flex items-center">
            ↓ 2.4% vs last week
          </span>
        </div>

        <div className="bg-white rounded-[1.5rem] shadow-xs border border-zinc-100/80 p-6 flex flex-col justify-between">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider font-outfit">Average Order value</span>
          <h3 className="text-3xl font-extrabold text-[#3c1a4c] mt-2 font-outfit">₹364</h3>
          <span className="text-emerald-500 text-xs font-bold font-outfit mt-2 flex items-center">
            ↑ 4.1% vs last week
          </span>
        </div>
      </div>

      {/* Main Charts Mock Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Weekly Revenue Graph */}
        <div className="bg-white rounded-[2rem] shadow-xl border border-zinc-100/50 p-6 sm:p-8 flex flex-col justify-between">
          <h3 className="text-[#3c1a4c] text-base font-bold font-outfit border-b border-zinc-100 pb-3">
            Weekly Revenue Trend
          </h3>
          <div className="h-64 flex items-end justify-between gap-2.5 pt-8 pb-4 px-2">
            {[30, 45, 38, 65, 78, 52, 90].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <div 
                  className="w-full bg-[#8c679a]/20 hover:bg-[#8c679a] rounded-t-lg transition-all duration-300 relative group cursor-pointer"
                  style={{ height: `${h}%` }}
                >
                  <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-zinc-900 text-white text-[10px] font-bold px-2 py-1 rounded-md transition duration-150">
                    ₹{h * 150}
                  </div>
                </div>
                <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider font-outfit">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Peak Timing Slots */}
        <div className="bg-white rounded-[2rem] shadow-xl border border-zinc-100/50 p-6 sm:p-8 flex flex-col justify-between">
          <h3 className="text-[#3c1a4c] text-base font-bold font-outfit border-b border-zinc-100 pb-3">
            Popular Booking Slots
          </h3>
          <div className="flex flex-col justify-center space-y-4 py-6">
            {[
              { slot: "07:00 PM - 08:00 PM", pct: 85, color: "#8c679a" },
              { slot: "08:00 PM - 09:00 PM", pct: 95, color: "#3c1a4c" },
              { slot: "09:00 PM - 10:00 PM", pct: 70, color: "#ddb877" },
              { slot: "01:00 PM - 02:00 PM", pct: 45, color: "#ddb877" },
            ].map((item, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold font-outfit text-zinc-700">
                  <span>{item.slot}</span>
                  <span className="font-bold">{item.pct}% occupied</span>
                </div>
                <div className="w-full h-3 bg-zinc-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-500" 
                    style={{ width: `${item.pct}%`, backgroundColor: item.color }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
