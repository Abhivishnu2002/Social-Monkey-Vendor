"use client";

import React, { useState, useEffect } from "react";
import { apiFetch, getSession } from "@/lib/api";

interface SeatSlot {
  id: number;
  date: string;
  start_time: string;
  available_seats: number;
}

export default function SlotsPage() {
  const [slots, setSlots] = useState<SeatSlot[]>([]);
  const [restaurantId, setRestaurantId] = useState<number | null>(null);
  const [isFetching, setIsFetching] = useState(true);
  const [dateFilter, setDateFilter] = useState("All");

  useEffect(() => {
    const { restaurant } = getSession();
    if (restaurant) setRestaurantId(restaurant.id);

    const fetchSlots = async () => {
      setIsFetching(true);
      try {
        const data = await apiFetch<SeatSlot[]>("/slot/");
        setSlots(data);
      } catch {
        // empty slots state
      } finally {
        setIsFetching(false);
      }
    };
    fetchSlots();
  }, []);

  // Filter slots
  const filteredSlots = slots.filter((slot) => {
    if (dateFilter === "All") return true;
    return slot.date === dateFilter;
  });

  // Extract unique dates for filtering dropdown
  const uniqueDates = Array.from(new Set(slots.map((s) => s.date))).sort();

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col space-y-6 font-outfit">
      
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none">
        <div>
          <h2 className="text-[#3c1a4c] text-lg font-bold">
            Available Seat Slots
          </h2>
          <p className="text-zinc-500 text-xs mt-0.5">
            Real-time seat slot occupancy retrieved from local timing configurations.
          </p>
        </div>

        <div className="flex items-center space-x-3 self-end sm:self-auto text-xs font-semibold text-zinc-700">
          {/* Date Filter Dropdown */}
          <div className="relative">
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="appearance-none bg-zinc-100 hover:bg-zinc-200/80 px-4 py-2.5 pr-8 rounded-xl cursor-pointer focus:outline-hidden transition"
            >
              <option value="All">All Dates</option>
              {uniqueDates.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3 h-3">
                <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
              </svg>
            </div>
          </div>

          {/* Restaurant ID Card */}
          <div className="bg-white rounded-xl border border-zinc-100 px-4 py-2.5 select-none">
            <span className="text-zinc-500">ID: </span>
            <span className="font-bold text-zinc-950">{restaurantId ?? "—"}</span>
          </div>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="bg-white rounded-[2rem] shadow-xl border border-zinc-100/50 p-6 sm:p-10 md:p-12 min-h-[320px] flex flex-col justify-start">
        {isFetching ? (
          <div className="flex-1 flex items-center justify-center text-zinc-400">Loading seat slots...</div>
        ) : filteredSlots.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 py-12">
            <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center text-zinc-400">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-900">No Seat Slots Available</h3>
              <p className="text-zinc-500 text-xs mt-1">Please ensure your total seats and operating hours are configured in Settings.</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSlots.map((slot) => (
              <div 
                key={slot.id} 
                className="bg-[#2D2D2E] hover:bg-[#343436] rounded-[1.5rem] p-5 text-white flex flex-col justify-between border border-zinc-800 transition duration-150 select-none shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Date</span>
                    <span className="text-[10px] text-brand-purple font-bold font-outfit uppercase bg-white/10 px-2 py-0.5 rounded-md">
                      Active
                    </span>
                  </div>
                  <h4 className="text-base font-extrabold text-[#E2589D] mt-1">{slot.date}</h4>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-zinc-800/80 pt-3">
                  <div>
                    <span className="text-[9px] text-zinc-400 font-semibold uppercase tracking-wider block">Start Time</span>
                    <span className="text-sm font-bold text-white">{slot.start_time.slice(0, 5)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] text-zinc-400 font-semibold uppercase tracking-wider block">Available Seats</span>
                    <span className="text-sm font-bold text-[#ddb877]">{slot.available_seats} Seats</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
