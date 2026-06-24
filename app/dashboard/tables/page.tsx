"use client";

import React, { useState, useEffect } from "react";
import { apiFetch, getSession } from "@/lib/api";

type TableStatus = "booked" | "available";

interface BackendTable {
  id: number;
  table_number: string;
  qr_code: string | null;
  booking_status: boolean;
}

export default function TablesPage() {
  const [totalTables, setTotalTables] = useState(7);
  const [selectedTable, setSelectedTable] = useState(1);
  
  // Track status for each table in record map
  const [tableStatuses, setTableStatuses] = useState<Record<number, TableStatus>>({
    1: "booked",
    2: "available",
    3: "booked",
    4: "available",
    5: "available",
    6: "available",
    7: "booked",
  });

  const [restaurantId, setRestaurantId] = useState<number | null>(null);
  const [configId, setConfigId] = useState<number | null>(null);
  const [tables, setTables] = useState<BackendTable[]>([]);
  const [isFetching, setIsFetching] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Load backend configurations
  useEffect(() => {
    const { restaurant } = getSession();
    if (restaurant) setRestaurantId(restaurant.id);

    const loadData = async () => {
      try {
        let total = 7;
        try {
          const config = await apiFetch<{ id: number; total_tables: number }>("/tableconfig/");
          if (config) {
            setConfigId(config.id);
            total = config.total_tables;
            setTotalTables(config.total_tables);
          }
        } catch {
          // config may not exist yet
        }

        const tablesData = await apiFetch<BackendTable[]>("/table/");
        setTables(tablesData);

        const statuses: Record<number, TableStatus> = {};
        for (let i = 1; i <= Math.max(total, tablesData.length); i++) {
          const t = tablesData[i - 1];
          statuses[i] = t ? (t.booking_status ? "booked" : "available") : "available";
        }
        setTableStatuses(statuses);
      } catch {
        // silently fail
      } finally {
        setIsFetching(false);
      }
    };
    loadData();
  }, []);

  // Ensure new tables initialized with default available status when stepper increases totalTables
  useEffect(() => {
    setTableStatuses((prev) => {
      const updated = { ...prev };
      for (let i = 1; i <= totalTables; i++) {
        if (!updated[i]) {
          updated[i] = "available";
        }
      }
      return updated;
    });
    // Reset selected if it goes out of bounds
    if (selectedTable > totalTables) {
      setSelectedTable(1);
    }
  }, [totalTables, selectedTable]);

  const incrementTables = () => {
    setTotalTables((prev) => prev + 1);
  };

  const decrementTables = () => {
    setTotalTables((prev) => Math.max(1, prev - 1));
  };

  const handleTablesInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value);
    if (!isNaN(val) && val >= 1) {
      setTotalTables(val);
    } else if (e.target.value === "") {
      setTotalTables(1);
    }
  };

  const setStatusForSelected = (status: TableStatus) => {
    setTableStatuses((prev) => ({
      ...prev,
      [selectedTable]: status,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFormError(null);
    try {
      // 1. Save or update table config
      if (configId) {
        await apiFetch(`/tableconfig/`, {
          method: "PUT",
          body: JSON.stringify({ total_tables: totalTables }),
        });
      } else {
        const res = await apiFetch<{ id: number }>("/tableconfig/", {
          method: "POST",
          body: JSON.stringify({ total_tables: totalTables }),
        });
        setConfigId(res.id);
      }

      // 2. Fetch the generated tables list to get IDs
      const freshTables = await apiFetch<BackendTable[]>("/table/");
      setTables(freshTables);

      // 3. For each table, check if status is modified and send PUT
      for (let i = 0; i < freshTables.length; i++) {
        const table = freshTables[i];
        const localIndex = i + 1;
        const localStatus = tableStatuses[localIndex] || "available";
        const localBooked = localStatus === "booked";

        if (table.booking_status !== localBooked) {
          await apiFetch(`/table/${table.id}/`, {
            method: "PUT",
            body: JSON.stringify({
              table_number: table.table_number,
              booking_status: localBooked,
            }),
          });
        }
      }

      // Refetch final tables list to sync
      const finalTables = await apiFetch<BackendTable[]>("/table/");
      setTables(finalTables);

      setToast("Table configurations saved successfully!");
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save table configurations");
    } finally {
      setIsSaving(false);
    }
  };

  const currentStatus = tableStatuses[selectedTable] || "available";
  const currentTable = tables[selectedTable - 1];
  const qrCodeUrl = currentTable?.qr_code;
  const finalQrUrl = qrCodeUrl ? (qrCodeUrl.startsWith("http") ? qrCodeUrl : `https://api.social-monkey.com${qrCodeUrl}`) : null;

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col space-y-6">

      {/* Toast */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-500 text-white rounded-2xl shadow-xl text-sm font-semibold font-outfit animate-fade-in">
          {toast}
        </div>
      )}
      
      {/* Restaurant ID Card */}
      <div className="flex justify-start shrink-0">
        <div className="bg-white rounded-2xl shadow-xs border border-zinc-100 px-6 py-3.5 select-none">
          <p className="text-zinc-500 font-medium font-outfit text-sm">
            Restaurant ID :{" "}
            <span className="font-bold text-zinc-950 font-outfit">
              {restaurantId || "—"}
            </span>
          </p>
        </div>
      </div>

      {/* Main Form White Card Panel */}
      <div className="bg-white rounded-[2rem] shadow-xl border border-zinc-100/50 p-6 sm:p-10 md:p-12 relative flex-1 flex flex-col justify-between">
        
        <form onSubmit={handleSave} className="space-y-8 max-w-xl w-full">
          
          {/* Total Tables Stepper input */}
          <div className="space-y-3">
            <label htmlFor="totalTables" className="block text-sm font-semibold text-zinc-950 font-outfit">
              Total Tables
            </label>
            <div className="flex items-center space-x-3">
              <input
                id="totalTables"
                type="number"
                value={totalTables}
                onChange={handleTablesInputChange}
                className="w-full max-w-[240px] px-5 py-3.5 text-sm font-semibold text-zinc-950 bg-white border border-zinc-200 rounded-xl focus:outline-hidden focus:border-zinc-300 font-outfit text-left"
              />
              {/* Stepper controls */}
              <button
                type="button"
                onClick={decrementTables}
                className="w-12 h-12 flex items-center justify-center bg-zinc-200 hover:bg-zinc-300 active:scale-95 text-zinc-800 text-xl font-bold rounded-xl transition cursor-pointer shrink-0 select-none"
                aria-label="Decrease table count"
              >
                &minus;
              </button>
              <button
                type="button"
                onClick={incrementTables}
                className="w-12 h-12 flex items-center justify-center bg-zinc-200 hover:bg-zinc-300 active:scale-95 text-zinc-800 text-xl font-bold rounded-xl transition cursor-pointer shrink-0 select-none"
                aria-label="Increase table count"
              >
                +
              </button>
            </div>
          </div>

          {/* Table Info Sub-Card Block */}
          <div className="bg-white border border-zinc-200/80 rounded-3xl p-6 md:p-8 space-y-6">
            <h3 className="text-lg font-bold text-zinc-950 font-outfit border-b border-zinc-100 pb-3">
              Table Info
            </h3>

            {/* Booking Status Filters */}
            <div className="space-y-2.5">
              <span className="block text-xs font-semibold text-zinc-500 font-outfit uppercase tracking-wider">
                Booking Status
              </span>
              <div className="flex items-center space-x-3">
                {/* Booked Button Tag */}
                <button
                  type="button"
                  onClick={() => setStatusForSelected("booked")}
                  className={`px-4 py-2 text-xs font-bold rounded-xl transition duration-200 cursor-pointer ${
                    currentStatus === "booked"
                      ? "bg-red-600 text-white shadow-xs"
                      : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200"
                  }`}
                >
                  Booked
                </button>
                {/* Available Button Tag */}
                <button
                  type="button"
                  onClick={() => setStatusForSelected("available")}
                  className={`px-4 py-2 text-xs font-bold rounded-xl transition duration-200 cursor-pointer ${
                    currentStatus === "available"
                      ? "bg-emerald-500 text-white shadow-xs"
                      : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200"
                  }`}
                >
                  Available
                </button>
              </div>
            </div>

            {/* Select Table Number Pin Grid */}
            <div className="space-y-3">
              <span className="block text-xs font-semibold text-zinc-500 font-outfit uppercase tracking-wider">
                Select Table Number
              </span>
              <div className="flex flex-wrap gap-2.5">
                {Array.from({ length: totalTables }, (_, i) => {
                  const num = i + 1;
                  const formattedNum = String(num).padStart(2, "0");
                  const isSelected = selectedTable === num;
                  const isBooked = tableStatuses[num] === "booked";

                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setSelectedTable(num)}
                      className={`w-10 h-10 flex items-center justify-center rounded-full text-xs font-bold font-outfit transition select-none cursor-pointer border ${
                        isSelected
                          ? "bg-[#3c1a4c] text-white border-[#3c1a4c] ring-3 ring-brand-purple/20 scale-105"
                          : isBooked
                          ? "bg-red-50 text-red-600 border-red-200 hover:bg-red-100/50"
                          : "bg-[#8c679a]/20 text-[#8c679a] border-[#8c679a]/10 hover:bg-[#8c679a]/30"
                      }`}
                    >
                      {formattedNum}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* QR Code Container Block */}
            <div className="space-y-3 pt-2">
              <span className="block text-xs font-semibold text-zinc-500 font-outfit uppercase tracking-wider">
                QR Code
              </span>
              <div className="space-y-4">
                {/* QR Code Container Block */}
                <div className="w-40 h-40 border border-zinc-200 rounded-2xl bg-white flex items-center justify-center p-3.5 select-none shadow-2xs relative">
                  {finalQrUrl ? (
                    <img
                      src={finalQrUrl}
                      alt={`Table ${selectedTable} QR Code`}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 100 100"
                      className="w-full h-full text-zinc-950 fill-current"
                    >
                      {/* QR Frame Corners */}
                      <rect x="0" y="0" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="6" />
                      <rect x="6" y="6" width="13" height="13" />
                      
                      <rect x="75" y="0" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="6" />
                      <rect x="81" y="6" width="13" height="13" />
                      
                      <rect x="0" y="75" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="6" />
                      <rect x="6" y="81" width="13" height="13" />
                      
                      {/* Mock internal QR grids */}
                      <rect x="35" y="5" width="8" height="20" />
                      <rect x="50" y="0" width="10" height="8" />
                      <rect x="45" y="15" width="15" height="12" />
                      
                      <rect x="5" y="35" width="20" height="8" />
                      <rect x="0" y="50" width="8" height="10" />
                      <rect x="15" y="45" width="12" height="15" />
                      
                      <rect x="75" y="35" width="20" height="15" />
                      <rect x="85" y="55" width="10" height="10" />
                      
                      <rect x="35" y="75" width="15" height="20" />
                      <rect x="55" y="85" width="10" height="10" />
                      
                      {/* Random center clusters */}
                      <rect x="35" y="35" width="12" height="12" />
                      <rect x="55" y="35" width="10" height="20" />
                      <rect x="35" y="55" width="20" height="10" />
                      <rect x="60" y="60" width="25" height="25" />
                      <rect x="40" y="48" width="6" height="6" />
                    </svg>
                  )}
                </div>

                {/* QR Actions */}
                <div className="flex items-center space-x-6 pl-2">
                  <button
                    type="button"
                    onClick={() => alert("Change QR Code triggered")}
                    className="px-4 py-2 bg-[#8c679a]/15 hover:bg-[#8c679a]/25 text-[#8c679a] font-bold text-xs rounded-lg transition cursor-pointer font-outfit"
                  >
                    Change
                  </button>
                  <button
                    type="button"
                    onClick={() => alert("Delete QR Code triggered")}
                    className="text-xs font-semibold text-zinc-400 hover:text-red-600 transition cursor-pointer font-outfit"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* Submit/Save Row */}
          <div className="flex flex-col items-end space-y-3 pt-12 md:pt-16">
            {formError && (
              <p className="text-sm text-red-500 font-outfit">{formError}</p>
            )}
            <button
              type="submit"
              disabled={isSaving || isFetching}
              className="w-full sm:w-auto px-10 py-4 bg-brand-purple hover:bg-brand-purple-hover text-white font-bold text-sm rounded-xl active:scale-98 transition shadow-md cursor-pointer font-outfit disabled:opacity-75"
            >
              {isSaving ? "Saving..." : "Save"}
            </button>
          </div>

        </form>

      </div>

    </div>
  );
}
