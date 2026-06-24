"use client";

import React, { useState, useEffect } from "react";
import { apiFetch, getSession } from "@/lib/api";

export default function OffersPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isDescriptionSaved, setIsDescriptionSaved] = useState(false);
  const [discount, setDiscount] = useState("");
  const [validFrom, setValidFrom] = useState("");
  const [validTo, setValidTo] = useState("");
  
  const [startTime, setStartTime] = useState("");
  const [startAmpm, setStartAmpm] = useState<"AM" | "PM">("PM");
  const [endTime, setEndTime] = useState("");
  const [endAmpm, setEndAmpm] = useState<"AM" | "PM">("PM");

  const [restaurantId, setRestaurantId] = useState<number | null>(null);
  const [offerId, setOfferId] = useState<number | null>(null);
  const [isFetching, setIsFetching] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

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

    const fetchOffer = async () => {
      try {
        const data = await apiFetch<Array<{
          id: number;
          title: string;
          description: string;
          discount_percentage: string;
          valid_from: string;
          valid_until: string;
          start_time: string | null;
          end_time: string | null;
        }>>("/offer/");
        if (data && data.length > 0) {
          const offer = data[0];
          setOfferId(offer.id);
          setTitle(offer.title);
          setDescription(offer.description || "");
          setIsDescriptionSaved(!!offer.description);
          setDiscount(offer.discount_percentage ? String(parseFloat(offer.discount_percentage)) : "");
          setValidFrom(offer.valid_from);
          setValidTo(offer.valid_until);
          if (offer.start_time) {
            const { time, ampm } = from24Hour(offer.start_time);
            setStartTime(time);
            setStartAmpm(ampm);
          }
          if (offer.end_time) {
            const { time, ampm } = from24Hour(offer.end_time);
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
    fetchOffer();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!title || !discount || !validFrom || !validTo) {
      setFormError("Please fill in Title, Discount Percentage, Valid from, and Valid to fields.");
      return;
    }
    setIsSaving(true);
    try {
      const payload = {
        title,
        description,
        discount_percentage: parseFloat(discount),
        valid_from: validFrom,
        valid_until: validTo,
        start_time: startTime ? to24Hour(startTime, startAmpm) : null,
        end_time: endTime ? to24Hour(endTime, endAmpm) : null,
      };

      if (offerId) {
        await apiFetch(`/offer/${offerId}/`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setToast("Offer updated successfully!");
      } else {
        const res = await apiFetch<{ id: number }>("/offer/", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setOfferId(res.id);
        setToast("Offer created successfully!");
      }
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save offer");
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
        
        <form onSubmit={handleSubmit} className="space-y-8 lg:space-y-12">
          
          {/* Grid Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
            
            {/* -------------------- LEFT COLUMN -------------------- */}
            <div className="space-y-6">
              
              {/* Offer Title */}
              <div className="space-y-2">
                <label htmlFor="offerTitle" className="block text-sm font-semibold text-zinc-950 font-outfit">
                  Title
                </label>
                <input
                  id="offerTitle"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter offer title"
                  className="w-full px-5 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit"
                />
              </div>

              {/* Description */}
              <div className="space-y-3">
                <label htmlFor="description" className="block text-sm font-semibold text-zinc-950 font-outfit">
                  Description
                </label>
                <textarea
                  id="description"
                  rows={4}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    setIsDescriptionSaved(false);
                  }}
                  placeholder="Describe the menu."
                  className="w-full px-5 py-4 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-2xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit resize-none"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setIsDescriptionSaved(true)}
                    disabled={!description.trim() || isDescriptionSaved}
                    className="px-5 py-2.5 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-xs rounded-lg transition cursor-pointer font-outfit"
                  >
                    {isDescriptionSaved ? "Description Added" : "Add Description"}
                  </button>
                </div>
              </div>

              {/* Discount Percentage */}
              <div className="space-y-2">
                <label htmlFor="discount" className="block text-sm font-semibold text-zinc-950 font-outfit">
                  Discount Percentage
                </label>
                <div className="relative max-w-xs w-full">
                  <input
                    id="discount"
                    type="text"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    placeholder="Enter discount percentage"
                    className="w-full pl-5 pr-12 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-zinc-500 font-bold font-outfit">
                    %
                  </div>
                </div>
              </div>

              {/* Valid From Date */}
              <div className="space-y-2">
                <label htmlFor="validFrom" className="block text-sm font-semibold text-zinc-950 font-outfit">
                  Valid from
                </label>
                <div className="relative max-w-sm w-full">
                  <input
                    id="validFrom"
                    type="date"
                    value={validFrom}
                    onChange={(e) => setValidFrom(e.target.value)}
                    className="w-full pl-5 pr-12 py-3.5 text-sm text-zinc-700 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit appearance-none"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-zinc-400">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5m-9-6h.008v.008H12v-.008zM12 15h.008v.008H12V15zm0 2.25h.008v.008H12v-.008zM9.75 15h.008v.008H9.75V15zm0 2.25h.008v.008H9.75v-.008zM7.5 15h.008v.008H7.5V15zm0 2.25h.008v.008H7.5v-.008zm6.75-4.5h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V15zm0 2.25h.008v.008h-.008v-.008zm2.25-4.5h.008v.008H16.5v-.008zm0 2.25h.008v.008H16.5V15z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Valid To Date (Labeled "Valid from" in mockup, labeled "Valid to" logically in input) */}
              <div className="space-y-2">
                <label htmlFor="validTo" className="block text-sm font-semibold text-zinc-950 font-outfit">
                  Valid to
                </label>
                <div className="relative max-w-sm w-full">
                  <input
                    id="validTo"
                    type="date"
                    value={validTo}
                    onChange={(e) => setValidTo(e.target.value)}
                    className="w-full pl-5 pr-12 py-3.5 text-sm text-zinc-700 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit appearance-none"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-zinc-400">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5m-9-6h.008v.008H12v-.008zM12 15h.008v.008H12V15zm0 2.25h.008v.008H12v-.008zM9.75 15h.008v.008H9.75V15zm0 2.25h.008v.008H9.75v-.008zM7.5 15h.008v.008H7.5V15zm0 2.25h.008v.008H7.5v-.008zm6.75-4.5h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V15zm0 2.25h.008v.008h-.008v-.008zm2.25-4.5h.008v.008H16.5v-.008zm0 2.25h.008v.008H16.5V15z" />
                    </svg>
                  </div>
                </div>
              </div>

            </div>

            {/* -------------------- RIGHT COLUMN -------------------- */}
            <div className="space-y-8">
              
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
                  className="w-full max-w-sm px-5 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit"
                />

                {/* AM / PM Radios */}
                <div className="flex items-center space-x-6 pl-1 pt-1">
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
                  className="w-full max-w-sm px-5 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit"
                />

                {/* AM / PM Radios */}
                <div className="flex items-center space-x-6 pl-1 pt-1">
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
