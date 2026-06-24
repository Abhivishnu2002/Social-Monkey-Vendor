"use client";

import React, { useState, useEffect } from "react";
import { apiFetch, getSession, BASE_URL, getToken } from "@/lib/api";

interface PaymentData {
  id?: number;
  min_advance_amount: string;
  upi_id: string;
  upi_qr_code?: string | null;
  restaurant_name?: string;
}

export default function PaymentsPage() {
  const [minAdvance, setMinAdvance] = useState("50");
  const [upiId, setUpiId] = useState("");
  const [qrFile, setQrFile] = useState<File | null>(null);
  const [qrPreview, setQrPreview] = useState<string | null>(null);
  const [paymentId, setPaymentId] = useState<number | null>(null);
  const [restaurantId, setRestaurantId] = useState<number | null>(null);
  const [isFetching, setIsFetching] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const qrInputRef = React.useRef<HTMLInputElement>(null);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const { restaurant } = getSession();
    if (restaurant) setRestaurantId(restaurant.id);

    const fetchPayment = async () => {
      setIsFetching(true);
      try {
        const data = await apiFetch<PaymentData[]>("/payment/");
        if (data && data.length > 0) {
          const p = data[0];
          setPaymentId(p.id ?? null);
          setMinAdvance(p.min_advance_amount || "50");
          setUpiId(p.upi_id || "");
          if (p.upi_qr_code) setQrPreview(p.upi_qr_code);
        }
      } catch {
        // no payment yet configured
      } finally {
        setIsFetching(false);
      }
    };
    fetchPayment();
  }, []);

  const handleQrFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setQrFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setQrPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!upiId.trim()) {
      showToast("Please enter a UPI ID", "error");
      return;
    }
    setIsLoading(true);

    try {
      const token = getToken();
      const formData = new FormData();
      formData.append("min_advance_amount", minAdvance);
      formData.append("upi_id", upiId);
      if (qrFile) formData.append("upi_qr_code", qrFile);

      let url = `${BASE_URL}/payment/`;
      let method = "POST";
      if (paymentId) {
        url = `${BASE_URL}/payment/${paymentId}/`;
        method = "PUT";
      }

      const response = await fetch(url, {
        method,
        headers: { Authorization: `Token ${token}` },
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        const msg = Object.values(errData).flat().join(" | ");
        throw new Error(msg || `Error ${response.status}`);
      }

      const data: PaymentData = await response.json();
      if (data.id) setPaymentId(data.id);
      showToast(paymentId ? "Payment settings updated!" : "Payment settings saved!");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save payment settings", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col space-y-6">

      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold font-outfit text-white animate-fade-in ${toast.type === "success" ? "bg-emerald-500" : "bg-red-500"}`}>
          {toast.msg}
        </div>
      )}

      {/* Restaurant ID Card */}
      <div className="flex justify-start shrink-0">
        <div className="bg-white rounded-2xl shadow-xs border border-zinc-100 px-6 py-3.5 select-none">
          <p className="text-zinc-500 font-medium font-outfit text-sm">
            Restaurant ID:{" "}
            <span className="font-bold text-zinc-950 font-outfit">
              {restaurantId ?? "—"}
            </span>
          </p>
        </div>
      </div>

      {/* Main Card Content */}
      <div className="bg-white rounded-[2rem] shadow-xl border border-zinc-100/50 p-6 sm:p-10 md:p-12 relative flex-1 flex flex-col justify-between">

        {isFetching ? (
          <div className="flex items-center justify-center py-16 text-zinc-400 font-outfit">Loading payment settings...</div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6 max-w-md w-full">

            {/* Minimum Advance Amount */}
            <div className="space-y-3">
              <label htmlFor="minAdvance" className="block text-sm font-semibold text-zinc-950 font-outfit">
                Minimum advance amount
              </label>
              <div className="flex w-full">
                <div className="px-6 py-3.5 bg-zinc-100 border border-zinc-200/80 border-r-0 rounded-l-xl text-sm font-semibold text-zinc-700 font-outfit select-none shrink-0">
                  ₹
                </div>
                <input
                  id="minAdvance"
                  type="number"
                  value={minAdvance}
                  onChange={(e) => setMinAdvance(e.target.value)}
                  className="w-full px-5 py-3.5 text-sm font-medium text-zinc-900 bg-white border border-zinc-200 rounded-r-xl focus:outline-hidden focus:border-zinc-300 font-outfit"
                />
              </div>
            </div>

            {/* UPI ID */}
            <div className="space-y-3">
              <label htmlFor="upiId" className="block text-sm font-semibold text-zinc-950 font-outfit">
                UPI ID
              </label>
              <input
                id="upiId"
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="yourname@bank"
                className="w-full px-5 py-3.5 text-sm font-medium text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl focus:outline-hidden focus:border-brand-purple focus:ring-3 focus:ring-brand-purple/10 font-outfit"
              />
            </div>

            {/* QR Code */}
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-zinc-950 font-outfit">
                UPI QR Code
              </label>
              <div className="w-44 h-44 bg-zinc-50 border-2 border-dashed border-zinc-200 rounded-2xl flex items-center justify-center overflow-hidden cursor-pointer hover:border-brand-purple/40 transition" onClick={() => qrInputRef.current?.click()}>
                {qrPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={qrPreview} alt="QR Preview" className="w-full h-full object-contain" />
                ) : (
                  <div className="flex flex-col items-center space-y-2 text-zinc-400">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 6.75h.75v.75h-.75v-.75zM6.75 16.5h.75v.75h-.75v-.75zM16.5 6.75h.75v.75h-.75v-.75z" />
                    </svg>
                    <span className="text-xs font-outfit">Click to upload QR</span>
                  </div>
                )}
              </div>
              <input type="file" accept="image/*" ref={qrInputRef} onChange={handleQrFileChange} className="hidden" />
              {qrPreview && (
                <div className="flex space-x-4">
                  <button type="button" onClick={() => qrInputRef.current?.click()} className="text-xs font-semibold text-brand-purple hover:underline font-outfit cursor-pointer">Change</button>
                  <button type="button" onClick={() => { setQrPreview(null); setQrFile(null); }} className="text-xs font-semibold text-red-500 hover:underline font-outfit cursor-pointer">Delete</button>
                </div>
              )}
            </div>

            {/* Submit */}
            <div className="flex justify-end pt-6">
              <button
                type="submit"
                disabled={isLoading}
                className="px-10 py-4 bg-brand-purple hover:bg-brand-purple-hover text-white font-bold text-sm rounded-xl active:scale-98 transition shadow-md cursor-pointer font-outfit disabled:opacity-70"
              >
                {isLoading ? "Saving..." : "Done"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
