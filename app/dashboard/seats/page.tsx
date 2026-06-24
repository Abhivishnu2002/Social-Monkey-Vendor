"use client";

import React, { useState, useEffect } from "react";
import { apiFetch, getSession } from "@/lib/api";

export default function SeatsPage() {
  const [totalSeats, setTotalSeats] = useState(54);
  const [startTime, setStartTime] = useState("");
  const [startAmpm, setStartAmpm] = useState<"AM" | "PM">("PM");
  const [endTime, setEndTime] = useState("");
  const [endAmpm, setEndAmpm] = useState<"AM" | "PM">("PM");
  const [waitingTime, setWaitingTime] = useState("30");

  const [restaurantId, setRestaurantId] = useState<number | null>(null);
  const [seatsId, setSeatsId] = useState<number | null>(null);
  const [isFetching, setIsFetching] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const incrementSeats = () => {
    setTotalSeats((prev) => prev + 1);
  };

  const decrementSeats = () => {
    setTotalSeats((prev) => Math.max(0, prev - 1));
  };

  const handleSeatsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value);
    if (!isNaN(val) && val >= 0) {
      setTotalSeats(val);
    } else if (e.target.value === "") {
      setTotalSeats(0);
    }
  };

  const to24Hour = (timeStr: string, ampm: "AM" | "PM"): string => {
    if (!timeStr) return "";
    const parts = timeStr.trim().split(":");
    let hours = parseInt(parts[0], 10);
    const minutes = parts[1] || "00";
    if (isNaN(hours)) return "";
    if (ampm === "PM" && hours < 12) hours += 12;
    if (ampm === "AM" && hours === 12) hours = 0;
    return `${String(hours).padStart(2, "0")}:${minutes}:00`;
  };

  const from24Hour = (time24: string): { time: string; ampm: "AM" | "PM" } => {
    if (!time24) return { time: "", ampm: "PM" };
    const parts = time24.split(":");
    let hours = parseInt(parts[0], 10);
    const minutes = parts[1] || "00";
    const ampm = hours >= 12 ? "PM" : "AM";
    if (hours > 12) hours -= 12;
    if (hours === 0) hours = 12;
    return {
      time: `${String(hours).padStart(2, "0")}:${minutes}`,
      ampm,
    };
  };

  useEffect(() => {
    const { restaurant } = getSession();
    if (restaurant) setRestaurantId(restaurant.id);

    const fetchSeats = async () => {
      try {
        const data = await apiFetch<Array<{
          id: number;
          total_seats: number;
          start_time: string;
          end_time: string;
          interval_minutes: number;
        }>>("/seats/");
        if (data && data.length > 0) {
          const config = data[0];
          setSeatsId(config.id);
          setTotalSeats(config.total_seats);
          setWaitingTime(String(config.interval_minutes));
          
          if (config.start_time) {
            const { time, ampm } = from24Hour(config.start_time);
            setStartTime(time);
            setStartAmpm(ampm);
          }
          if (config.end_time) {
            const { time, ampm } = from24Hour(config.end_time);
            setEndTime(time);
            setEndAmpm(ampm);
          }
        }
      } catch {
        // empty
      } finally {
        setIsFetching(false);
      }
    };
    fetchSeats();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!startTime || !endTime || !waitingTime) {
      setFormError("Please fill in start time, end time, and waiting time.");
      return;
    }
    setIsSaving(true);
    try {
      const payload = {
        total_seats: totalSeats,
        start_time: to24Hour(startTime, startAmpm),
        end_time: to24Hour(endTime, endAmpm),
        interval_minutes: parseInt(waitingTime, 10),
      };

      if (seatsId) {
        await apiFetch(`/seats/${seatsId}/`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setToast("Seats configuration updated successfully!");
      } else {
        const res = await apiFetch<{ id: number }>("/seats/", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSeatsId(res.id);
        setToast("Seats configuration created successfully!");
      }
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save configuration");
    } finally {
      setIsSaving(false);
    }
  };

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

      {/* Main Card Content */}
      <div className="bg-white rounded-[2rem] shadow-xl border border-zinc-100/50 p-6 sm:p-10 md:p-12 relative flex-1 flex flex-col justify-between">
        
        <form onSubmit={handleSubmit} className="space-y-6 max-w-md w-full">
          
          {/* Total Seats with Stepper Buttons */}
          <div className="space-y-3">
            <label htmlFor="totalSeats" className="block text-sm font-semibold text-zinc-950 font-outfit">
              Total Seats
            </label>
            <div className="flex items-center space-x-3">
              <input
                id="totalSeats"
                type="number"
                value={totalSeats === 0 ? "" : totalSeats}
                onChange={handleSeatsChange}
                className="w-full max-w-[240px] px-5 py-3.5 text-sm font-semibold text-zinc-950 bg-white border border-zinc-200 rounded-xl focus:outline-hidden focus:border-zinc-300 font-outfit text-left"
              />
              
              {/* Steppers */}
              <button
                type="button"
                onClick={decrementSeats}
                className="w-12 h-12 flex items-center justify-center bg-zinc-200 hover:bg-zinc-300 active:scale-95 text-zinc-800 text-xl font-bold rounded-xl transition cursor-pointer shrink-0 select-none"
                aria-label="Decrease seat count"
              >
                &minus;
              </button>
              <button
                type="button"
                onClick={incrementSeats}
                className="w-12 h-12 flex items-center justify-center bg-zinc-200 hover:bg-zinc-300 active:scale-95 text-zinc-800 text-xl font-bold rounded-xl transition cursor-pointer shrink-0 select-none"
                aria-label="Increase seat count"
              >
                +
              </button>
            </div>
          </div>

          {/* Start Time Section */}
          <div className="space-y-3.5">
            <label className="block text-sm font-semibold text-zinc-950 font-outfit">
              Start time
            </label>
            <input
              type="text"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              placeholder="HH:MM"
              className="w-full px-5 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit"
            />
            {/* AM / PM Radios */}
            <div className="flex items-center space-x-6 pl-1">
              <label className="flex items-center space-x-2.5 cursor-pointer select-none">
                <input
                  type="radio"
                  name="startAmpm"
                  checked={startAmpm === "AM"}
                  onChange={() => setStartAmpm("AM")}
                  className="w-5 h-5 text-brand-purple border-zinc-300 focus:ring-brand-purple cursor-pointer accent-brand-purple"
                />
                <span className="text-sm font-semibold text-zinc-700 font-outfit">AM</span>
              </label>
              <label className="flex items-center space-x-2.5 cursor-pointer select-none">
                <input
                  type="radio"
                  name="startAmpm"
                  checked={startAmpm === "PM"}
                  onChange={() => setStartAmpm("PM")}
                  className="w-5 h-5 text-brand-purple border-zinc-300 focus:ring-brand-purple cursor-pointer accent-brand-purple"
                />
                <span className="text-sm font-semibold text-zinc-700 font-outfit">PM</span>
              </label>
            </div>
          </div>

          {/* End Time Section */}
          <div className="space-y-3.5">
            <label className="block text-sm font-semibold text-zinc-950 font-outfit">
              End time
            </label>
            <input
              type="text"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              placeholder="HH:MM"
              className="w-full px-5 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit"
            />
            {/* AM / PM Radios */}
            <div className="flex items-center space-x-6 pl-1">
              <label className="flex items-center space-x-2.5 cursor-pointer select-none">
                <input
                  type="radio"
                  name="endAmpm"
                  checked={endAmpm === "AM"}
                  onChange={() => setEndAmpm("AM")}
                  className="w-5 h-5 text-brand-purple border-zinc-300 focus:ring-brand-purple cursor-pointer accent-brand-purple"
                />
                <span className="text-sm font-semibold text-zinc-700 font-outfit">AM</span>
              </label>
              <label className="flex items-center space-x-2.5 cursor-pointer select-none">
                <input
                  type="radio"
                  name="endAmpm"
                  checked={endAmpm === "PM"}
                  onChange={() => setEndAmpm("PM")}
                  className="w-5 h-5 text-brand-purple border-zinc-300 focus:ring-brand-purple cursor-pointer accent-brand-purple"
                />
                <span className="text-sm font-semibold text-zinc-700 font-outfit">PM</span>
              </label>
            </div>
          </div>

          {/* Minimum Waiting Time Section */}
          <div className="space-y-3">
            <label htmlFor="waitingTime" className="block text-sm font-semibold text-zinc-950 font-outfit">
              Minimum Waiting time
            </label>
            <div className="flex w-full">
              <div className="px-5 py-3.5 bg-zinc-100 border border-zinc-200 border-r-0 rounded-l-xl text-sm font-semibold text-zinc-700 font-outfit select-none shrink-0">
                Minutes
              </div>
              <input
                id="waitingTime"
                type="number"
                value={waitingTime}
                onChange={(e) => setWaitingTime(e.target.value)}
                className="w-full px-5 py-3.5 text-sm font-medium text-zinc-900 bg-white border border-zinc-200 rounded-r-xl focus:outline-hidden focus:border-zinc-300 font-outfit"
              />
            </div>
          </div>

          {/* Submit Row */}
          <div className="flex flex-col items-end space-y-3 pt-12 md:pt-16">
            {formError && (
              <p className="text-sm text-red-500 font-outfit">{formError}</p>
            )}
            <button
              type="submit"
              disabled={isSaving || isFetching}
              className="w-full sm:w-auto px-10 py-4 bg-brand-purple hover:bg-brand-purple-hover text-white font-bold text-sm rounded-xl active:scale-98 transition shadow-md cursor-pointer font-outfit disabled:opacity-75"
            >
              {isSaving ? "Saving..." : "Done"}
            </button>
          </div>

        </form>

      </div>

    </div>
  );
}
