"use client";

import React, { useState } from "react";

interface Bill {
  id: string;
  bookingId: string;
  tableNo: string;
  totalPrice: number;
  finalAmount: number;
  paymentMethod: string;
  status: "Pending" | "Success" | "Failed";
  phone: string;
  time: string;
}

const INITIAL_BILLS: Bill[] = [
  {
    id: "1",
    bookingId: "4567894",
    tableNo: "03",
    totalPrice: 1000,
    finalAmount: 500,
    paymentMethod: "UPI",
    status: "Pending",
    phone: "+91 75652 52535",
    time: "10:33 AM",
  },
  {
    id: "2",
    bookingId: "4567895",
    tableNo: "04",
    totalPrice: 900,
    finalAmount: 450,
    paymentMethod: "UPI",
    status: "Success",
    phone: "+91 87654 94567",
    time: "11:15 AM",
  },
  {
    id: "3",
    bookingId: "4567834",
    tableNo: "05",
    totalPrice: 800,
    finalAmount: 400,
    paymentMethod: "Card",
    status: "Success",
    phone: "+91 98765 43210",
    time: "12:02 PM",
  },
  {
    id: "4",
    bookingId: "4567854",
    tableNo: "06",
    totalPrice: 750,
    finalAmount: 375,
    paymentMethod: "Cash",
    status: "Success",
    phone: "+91 90123 45678",
    time: "01:10 PM",
  },
];

export default function BillingDetailsPage() {
  const [bills, setBills] = useState<Bill[]>(INITIAL_BILLS);
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [dateFilter, setDateFilter] = useState("Today");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleSelectBill = (bill: Bill) => {
    setSelectedBill(bill);
  };

  const handleProceedToPay = () => {
    if (!selectedBill) return;

    if (selectedBill.status === "Success") {
      showToast("This bill has already been paid successfully.");
      return;
    }

    // Update status in list and local detail state
    const updatedBills = bills.map((b) => {
      if (b.id === selectedBill.id) {
        return { ...b, status: "Success" as const };
      }
      return b;
    });

    setBills(updatedBills);
    setSelectedBill({ ...selectedBill, status: "Success" });
    showToast(`Payment of ₹${selectedBill.finalAmount} processed successfully!`);
  };

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col space-y-6 relative">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 right-6 bg-zinc-900 text-white px-5 py-3.5 rounded-xl shadow-2xl z-50 flex items-center space-x-2.5 font-outfit text-sm animate-fade-in border border-zinc-800">
          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* -------------------- VIEW 1. BILLING LIST -------------------- */}
      {!selectedBill ? (
        <>
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none">
            <h2 className="text-[#3c1a4c] text-lg font-bold font-outfit">
              Billing Details
            </h2>

            {/* Time Filter Dropdown */}
            <div className="relative text-xs font-semibold font-outfit text-zinc-700 self-end sm:self-auto">
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="appearance-none bg-zinc-100 hover:bg-zinc-200/80 px-4 py-2.5 pr-8 rounded-xl cursor-pointer focus:outline-hidden transition"
              >
                <option value="Today">Today</option>
                <option value="Yesterday">Yesterday</option>
                <option value="This Week">This Week</option>
              </select>
              <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3 h-3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                </svg>
              </div>
            </div>
          </div>

          {/* Bills List / Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bills.map((bill) => (
              <div
                key={bill.id}
                onClick={() => handleSelectBill(bill)}
                className="bg-white hover:bg-zinc-50/50 border border-zinc-100 rounded-2xl p-5 flex items-center justify-between cursor-pointer transition duration-150 shadow-2xs select-none"
              >
                {/* 3 columns grouping inside the card */}
                <div className="grid grid-cols-3 gap-2 w-full">
                  
                  {/* Booking ID */}
                  <div className="space-y-1">
                    <div className="flex items-center space-x-1.5 text-zinc-400 text-[10px] font-bold uppercase tracking-wider font-outfit">
                      <span className="text-[#FF007F] font-black">#</span>
                      <span>Booking ID</span>
                    </div>
                    <p className="text-zinc-950 text-sm font-bold font-outfit leading-none mt-1">
                      {bill.bookingId}
                    </p>
                  </div>

                  {/* Table Number */}
                  <div className="space-y-1">
                    <div className="flex items-center space-x-1.5 text-zinc-400 text-[10px] font-bold uppercase tracking-wider font-outfit">
                      <span className="text-[#FF007F]">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5V6.75a4.5 4.5 0 1 1 9 0v3.75M3.75 21.75h16.5M4.5 10.5v11.25m15-11.25v11.25M7.5 10.5h9" />
                        </svg>
                      </span>
                      <span>Table Number</span>
                    </div>
                    <p className="text-zinc-950 text-sm font-bold font-outfit leading-none mt-1">
                      {bill.tableNo}
                    </p>
                  </div>

                  {/* Total Price */}
                  <div className="space-y-1">
                    <div className="flex items-center space-x-1.5 text-zinc-400 text-[10px] font-bold uppercase tracking-wider font-outfit">
                      <span className="text-[#FF007F] font-black">#</span>
                      <span>Total Amount</span>
                    </div>
                    <p className="text-zinc-950 text-sm font-bold font-outfit leading-none mt-1 truncate">
                      ₹ {bill.totalPrice}
                    </p>
                  </div>

                </div>

                {/* Arrow chevron right */}
                <div className="pl-4 shrink-0 text-zinc-400">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                  </svg>
                </div>

              </div>
            ))}
          </div>
        </>
      ) : (
        /* -------------------- VIEW 2. PAY BILL / DETAILS -------------------- */
        <div className="space-y-6 animate-fade-in select-none">
          
          {/* Restaurant ID Card */}
          <div className="flex justify-start shrink-0">
            <div className="bg-white rounded-2xl shadow-xs border border-zinc-100 px-6 py-3.5 select-none">
              <p className="text-zinc-500 font-medium font-outfit text-sm">
                Restaurant ID :{" "}
                <span className="font-bold text-zinc-950 font-outfit">
                  24364564532asv
                </span>
              </p>
            </div>
          </div>

          {/* Main Container Card */}
          <div className="bg-white rounded-[2rem] shadow-xl border border-zinc-100/50 p-6 sm:p-10 md:p-12 relative flex flex-col justify-between max-w-2xl mx-auto">
            
            <div className="space-y-6">
              {/* Header Title */}
              <div className="flex justify-between items-center border-b border-zinc-100 pb-3">
                <h3 className="text-[#3c1a4c] text-lg font-bold font-outfit">
                  Pay Bill
                </h3>
                <span className="text-[10px] text-zinc-400 font-semibold font-outfit">
                  Updated {selectedBill.time}
                </span>
              </div>

              {/* Grid card configurations */}
              <div className="border border-zinc-150 rounded-[1.5rem] p-6 shadow-2xs grid grid-cols-2 gap-x-6 gap-y-6">
                
                {/* Booking ID */}
                <div className="flex items-start space-x-3">
                  <span className="text-2xl font-extrabold text-[#FF007F] font-outfit">#</span>
                  <div>
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-outfit">
                      Booking ID
                    </h4>
                    <p className="text-zinc-950 text-sm font-bold font-outfit mt-1">
                      {selectedBill.bookingId}
                    </p>
                  </div>
                </div>

                {/* Table Number */}
                <div className="flex items-start space-x-3">
                  <div className="text-[#FF007F] pt-0.5">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5V6.75a4.5 4.5 0 1 1 9 0v3.75M3.75 21.75h16.5M4.5 10.5v11.25m15-11.25v11.25M7.5 10.5h9" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-outfit">
                      Table Number
                    </h4>
                    <p className="text-zinc-950 text-sm font-bold font-outfit mt-1">
                      {selectedBill.tableNo}
                    </p>
                  </div>
                </div>

                {/* Total Order Price */}
                <div className="flex items-start space-x-3">
                  <span className="text-2xl font-extrabold text-[#FF007F] font-outfit">#</span>
                  <div>
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-outfit">
                      Total Order Price
                    </h4>
                    <span className="inline-block bg-[#E6FAF4] text-[#00B48B] text-xs font-bold font-outfit px-3 py-1 rounded-lg mt-1 select-none">
                      ₹ {selectedBill.totalPrice}
                    </span>
                  </div>
                </div>

                {/* Final Amount to Pay */}
                <div className="flex items-start space-x-3">
                  <div className="text-[#FF007F] pt-0.5">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-19.5 0h19.5M2.25 9a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 9m-19.5 0A2.25 2.25 0 0 1 4.5 6.75h15A2.25 2.25 0 0 1 21.75 9m-1.5-1.5h.008v.008h-.008V7.5Zm0 3h.008v.008h-.008v-.008Z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-outfit">
                      Final Amount to Pay
                    </h4>
                    <span className="inline-block bg-[#FFF0E6] text-[#E65100] text-xs font-bold font-outfit px-3 py-1 rounded-lg mt-1 select-none">
                      ₹ {selectedBill.finalAmount}
                    </span>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="flex items-start space-x-3">
                  <span className="text-2xl font-extrabold text-[#FF007F] font-outfit">#</span>
                  <div>
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-outfit">
                      Payment Method
                    </h4>
                    <p className="text-zinc-950 text-sm font-bold font-outfit mt-1">
                      {selectedBill.paymentMethod}
                    </p>
                  </div>
                </div>

                {/* Payment Status */}
                <div className="flex items-start space-x-3">
                  <div className="text-[#FF007F] pt-0.5">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 9h19.5M3 6h18m-15 9h12M5 18h14" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-outfit">
                      Payment status
                    </h4>
                    <span className={`inline-block text-xs font-bold font-outfit px-3.5 py-1 rounded-full mt-1.5 select-none ${
                      selectedBill.status === "Success"
                        ? "bg-emerald-500 text-white"
                        : "bg-[#A3B808] text-white"
                    }`}>
                      {selectedBill.status}
                    </span>
                  </div>
                </div>

              </div>

              {/* Customer Contact Banner */}
              <div className="bg-[#FFF0FC] border border-[#FFDDF8] rounded-[1.5rem] p-5 flex items-center space-x-4">
                <div className="text-[#FF007F]">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider font-outfit">
                    Customer Phone Number
                  </h4>
                  <p className="text-zinc-950 text-sm font-bold font-outfit mt-0.5">
                    {selectedBill.phone}
                  </p>
                </div>
              </div>

            </div>

            {/* Bottom Actions Row */}
            <div className="flex items-center justify-between gap-4 pt-12 md:pt-16 font-outfit">
              <button
                type="button"
                onClick={() => setSelectedBill(null)}
                className="flex-1 px-8 py-3.5 border border-zinc-200 hover:bg-zinc-50 text-zinc-700 font-bold text-sm rounded-xl transition"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleProceedToPay}
                className="flex-1 px-8 py-3.5 bg-[#1E0C26] hover:bg-[#2c1336] text-white font-bold text-sm rounded-xl transition shadow-md"
              >
                {selectedBill.status === "Success" ? "Paid" : "Proceed to Pay"}
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
