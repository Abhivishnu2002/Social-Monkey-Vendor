"use client";

import React, { useState, useEffect } from "react";
import { apiFetch, getSession } from "@/lib/api";

interface DiningOffer {
  id: number;
  title: string;
  description: string;
  amount: string;
}

export default function DiningOffersPage() {
  const [offers, setOffers] = useState<DiningOffer[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [restaurantId, setRestaurantId] = useState<number | null>(null);
  const [isFetching, setIsFetching] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const { restaurant } = getSession();
    if (restaurant) setRestaurantId(restaurant.id);

    const fetchDiningOffers = async () => {
      setIsFetching(true);
      try {
        const data = await apiFetch<DiningOffer[]>("/diningoffer/");
        setOffers(data);
      } catch {
        // empty state
      } finally {
        setIsFetching(false);
      }
    };
    fetchDiningOffers();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!title.trim() || !amount.trim()) {
      setFormError("Please fill in Title and Amount fields.");
      return;
    }
    setIsSaving(true);
    try {
      const payload = {
        title,
        description,
        amount,
      };

      const res = await apiFetch<DiningOffer>("/diningoffer/", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setOffers((prev) => [res, ...prev]);
      showToast("Dining offer added successfully!");

      // Reset
      setTitle("");
      setDescription("");
      setAmount("");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save dining offer");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col space-y-6 font-outfit">

      {/* Toast */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-500 text-white rounded-2xl shadow-xl text-sm font-semibold animate-fade-in">
          {toast}
        </div>
      )}

      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none">
        <h2 className="text-[#3c1a4c] text-lg font-bold">
          Dining Offers Configuration
        </h2>
        <div className="bg-white rounded-2xl shadow-xs border border-zinc-100 px-6 py-3.5 select-none">
          <p className="text-zinc-500 font-medium text-sm">
            Restaurant ID:{" "}
            <span className="font-bold text-zinc-950">
              {restaurantId ?? "—"}
            </span>
          </p>
        </div>
      </div>

      {/* Main Card Content */}
      <div className="bg-white rounded-[2rem] shadow-xl border border-zinc-100/50 p-6 sm:p-10 md:p-12 relative flex-1 flex flex-col justify-between">
        
        <form onSubmit={handleSubmit} className="space-y-6 max-w-md w-full">
          {/* Title */}
          <div className="space-y-2">
            <label htmlFor="diningTitle" className="block text-sm font-semibold text-zinc-950">
              Offer Title
            </label>
            <input
              id="diningTitle"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Couple Deal"
              className="w-full px-5 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl focus:outline-hidden focus:border-brand-purple focus:ring-3 focus:ring-brand-purple/10"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label htmlFor="diningDescription" className="block text-sm font-semibold text-zinc-950">
              Description
            </label>
            <textarea
              id="diningDescription"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the offer..."
              className="w-full px-5 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl focus:outline-hidden focus:border-brand-purple focus:ring-3 focus:ring-brand-purple/10 resize-none"
            />
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <label htmlFor="diningAmount" className="block text-sm font-semibold text-zinc-950">
              Deal Amount
            </label>
            <div className="flex w-full">
              <div className="px-6 py-3.5 bg-zinc-100 border border-zinc-200 border-r-0 rounded-l-xl text-sm font-semibold text-zinc-700 select-none shrink-0">
                ₹
              </div>
              <input
                id="diningAmount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="999"
                className="w-full px-5 py-3.5 text-sm font-medium text-zinc-900 bg-white border border-zinc-200 rounded-r-xl focus:outline-hidden focus:border-zinc-300"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="flex flex-col items-end space-y-3 pt-6">
            {formError && (
              <p className="text-sm text-red-500">{formError}</p>
            )}
            <button
              type="submit"
              disabled={isSaving || isFetching}
              className="w-full sm:w-auto px-10 py-4 bg-brand-purple hover:bg-brand-purple-hover text-white font-bold text-sm rounded-xl active:scale-98 transition shadow-md cursor-pointer disabled:opacity-75"
            >
              {isSaving ? "Saving..." : "Add Deal"}
            </button>
          </div>
        </form>

        {/* Existing Dining Offers List */}
        {offers.length > 0 && (
          <div className="mt-12 border-t border-zinc-100 pt-6 space-y-4">
            <h3 className="text-sm font-semibold text-zinc-950">Existing Dining Offers ({offers.length})</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {offers.map((offer) => (
                <div key={offer.id} className="bg-zinc-50 border border-zinc-100 rounded-2xl p-5 flex flex-col justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900">{offer.title}</h4>
                    <p className="text-xs text-zinc-500 mt-1">{offer.description || "No description provided."}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-zinc-200/60 pt-3">
                    <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Price</span>
                    <span className="text-sm font-extrabold text-[#3c1a4c]">₹ {offer.amount}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
