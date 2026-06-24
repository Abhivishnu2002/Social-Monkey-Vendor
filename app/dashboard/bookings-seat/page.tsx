"use client";

import React, { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";

interface Booking {
  id: string;
  bookingId: string;
  guests: string;
  timeSlot: string;
  phone: string;
  amountPaid: number | null;
  updatedTime: string;
  paymentStatus: "Success" | "Pending" | "Failed";
  specialRequest: string;
}

const INITIAL_BOOKINGS: Booking[] = [
  {
    id: "1",
    bookingId: "4567874",
    guests: "04",
    timeSlot: "12:00 PM",
    phone: "+91 97846 21365",
    amountPaid: null,
    updatedTime: "10:30 AM",
    paymentStatus: "Success",
    specialRequest: "Celebrating a birthday—can we have a special setup?",
  },
  {
    id: "2",
    bookingId: "4567875",
    guests: "02",
    timeSlot: "12:30 PM",
    phone: "+91 97846 21365",
    amountPaid: 300,
    updatedTime: "10:33 AM",
    paymentStatus: "Success",
    specialRequest: "None",
  },
  {
    id: "3",
    bookingId: "4567876",
    guests: "06",
    timeSlot: "01:00 PM",
    phone: "+91 87654 94567",
    amountPaid: 200,
    updatedTime: "10:35 AM",
    paymentStatus: "Success",
    specialRequest: "None",
  },
  {
    id: "4",
    bookingId: "4567877",
    guests: "06",
    timeSlot: "01:00 PM",
    phone: "+91 87654 94567",
    amountPaid: 200,
    updatedTime: "10:35 AM",
    paymentStatus: "Success",
    specialRequest: "None",
  },
  {
    id: "5",
    bookingId: "4567878",
    guests: "06",
    timeSlot: "01:00 PM",
    phone: "+91 87654 94567",
    amountPaid: 200,
    updatedTime: "10:35 AM",
    paymentStatus: "Success",
    specialRequest: "None",
  },
  {
    id: "6",
    bookingId: "4567898",
    guests: "04",
    timeSlot: "12:00 PM",
    phone: "+91 75652 52535",
    amountPaid: 500,
    updatedTime: "10:30 AM",
    paymentStatus: "Success",
    specialRequest: "Celebrating a birthday—can we have a special setup?",
  },
];

export default function SeatBookingPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [sortBy, setSortBy] = useState<"Recent" | "Oldest">("Recent");
  const [timeFilter, setTimeFilter] = useState<"Today" | "Tomorrow" | "All">("Today");
  const [isFetching, setIsFetching] = useState(true);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  useEffect(() => {
    const fetchBookings = async () => {
      setIsFetching(true);
      try {
        const data = await apiFetch<Array<{
          booking_id: number;
          number_of_guests: number;
          date: string;
          time_slot: string;
          user_phone_number: string;
        }>>("/seat-booking-list/");
        const mapped: Booking[] = data.map((b) => ({
          id: String(b.booking_id),
          bookingId: String(b.booking_id),
          guests: String(b.number_of_guests).padStart(2, "0"),
          timeSlot: b.time_slot,
          phone: b.user_phone_number,
          amountPaid: null,
          updatedTime: b.date,
          paymentStatus: "Success" as const,
          specialRequest: "",
        }));
        setBookings(mapped);
      } catch {
        // empty
      } finally {
        setIsFetching(false);
      }
    };
    fetchBookings();
  }, []);

  const handleSelectBooking = async (booking: Booking) => {
    setIsLoadingDetail(true);
    try {
      const detail = await apiFetch<{
        booking_id: number;
        restaurant: string;
        number_of_guests: number;
        date: string;
        time_slot: string;
        user_phone_number: string;
        total_advance_payment: string;
        payment_status: string;
        special_request: string;
      }>(`/seat-booking-list/${booking.id}/`);
      setSelectedBooking({
        ...booking,
        amountPaid: Number(detail.total_advance_payment) || null,
        paymentStatus: detail.payment_status === "completed" ? "Success" : "Pending",
        specialRequest: detail.special_request || "None",
        timeSlot: detail.time_slot,
      });
    } catch {
      // fallback to what we have
      setSelectedBooking(booking);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const sortedBookings = [...bookings].sort((a, b) => {
    if (sortBy === "Recent") {
      return b.bookingId.localeCompare(a.bookingId);
    } else {
      return a.bookingId.localeCompare(b.bookingId);
    }
  });

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col space-y-6 relative">
      
      {/* -------------------- VIEW 1. BOOKINGS LIST -------------------- */}
      {!selectedBooking ? (
        <>
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none">
            <h2 className="text-[#3c1a4c] text-lg font-bold font-outfit">
              {isFetching ? "Loading bookings..." : `Seat Bookings: `}
              {!isFetching && <span className="font-extrabold">{bookings.length}</span>}
            </h2>

            {/* Dropdown Filters */}
            <div className="flex items-center space-x-3 text-xs font-semibold font-outfit text-zinc-700">
              {/* Sort By Dropdown */}
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as "Recent" | "Oldest")}
                  className="appearance-none bg-zinc-100 hover:bg-zinc-200/80 px-4 py-2.5 pr-8 rounded-xl cursor-pointer focus:outline-hidden transition"
                >
                  <option value="Recent">Sort by: Recent</option>
                  <option value="Oldest">Sort by: Oldest</option>
                </select>
                <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3 h-3">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                  </svg>
                </div>
              </div>

              {/* Time Filter Dropdown */}
              <div className="relative">
                <select
                  value={timeFilter}
                  onChange={(e) => setTimeFilter(e.target.value as "Today" | "Tomorrow" | "All")}
                  className="appearance-none bg-zinc-100 hover:bg-zinc-200/80 px-4 py-2.5 pr-8 rounded-xl cursor-pointer focus:outline-hidden transition"
                >
                  <option value="Today">Today</option>
                  <option value="Tomorrow">Tomorrow</option>
                  <option value="All">All Time</option>
                </select>
                <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3 h-3">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Bookings Stack */}
          <div className="space-y-4">
            {sortedBookings.map((booking) => (
              <div
                key={booking.id}
                onClick={() => handleSelectBooking(booking)}
                className="bg-[#2D2D2E] hover:bg-[#343436] rounded-[1.5rem] p-5 md:p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer transition duration-200 shadow-sm border border-zinc-800 select-none"
              >
                {/* Columns Wrapper */}
                <div className="grid grid-cols-3 md:grid-cols-4 gap-4 flex-1">
                  
                  {/* Col 1: Booking ID */}
                  <div className="space-y-1">
                    <div className="flex items-center space-x-1 text-zinc-400 text-[10px] font-bold uppercase tracking-wider font-outfit">
                      <span>#</span>
                      <span>Booking ID</span>
                    </div>
                    <p className="text-[#E2589D] text-sm md:text-base font-extrabold font-outfit">
                      {booking.bookingId}
                    </p>
                  </div>

                  {/* Col 2: Number of Guests */}
                  <div className="space-y-1">
                    <div className="flex items-center space-x-1 text-zinc-400 text-[10px] font-bold uppercase tracking-wider font-outfit">
                      {/* Guest Icon */}
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.109A2.25 2.25 0 0 1 12.75 21.5h-1.5a2.25 2.25 0 0 1-2.25-2.263v-.111c0-1.113.285-2.16.786-3.07M17.25 9.128a3.75 3.75 0 1 1 0-7.5 3.75 3.75 0 0 1 0 7.5ZM12.75 9.128a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM2.25 18.003a3.75 3.75 0 0 1 7.037-2.003M2.25 18.003h3.182a4.125 4.125 0 0 0 7.533-2.493M2.25 18.003v-.108a9.337 9.337 0 0 1 4.093-.949 9.379 9.379 0 0 1 2.607.369" />
                      </svg>
                      <span>Number of Guests</span>
                    </div>
                    <p className="text-[#E2589D] text-sm md:text-base font-extrabold font-outfit">
                      {booking.guests}
                    </p>
                  </div>

                  {/* Col 3: Time Slot */}
                  <div className="space-y-1">
                    <div className="flex items-center space-x-1 text-zinc-400 text-[10px] font-bold uppercase tracking-wider font-outfit">
                      {/* Clock Icon */}
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                      </svg>
                      <span>Time Slot</span>
                    </div>
                    <p className="text-[#E2589D] text-sm md:text-base font-extrabold font-outfit">
                      {booking.timeSlot}
                    </p>
                  </div>

                  {/* Col 4: Phone OR Advanced Paid (Desktop Only) */}
                  <div className="hidden md:block space-y-1">
                    {booking.amountPaid !== null ? (
                      <>
                        <div className="flex items-center space-x-1 text-zinc-400 text-[10px] font-bold uppercase tracking-wider font-outfit">
                          {/* Wallet/Card Icon */}
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-19.5 0h19.5M2.25 9a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 9m-19.5 0A2.25 2.25 0 0 1 4.5 6.75h15A2.25 2.25 0 0 1 21.75 9m-1.5-1.5h.008v.008h-.008V7.5Zm0 3h.008v.008h-.008v-.008Z" />
                          </svg>
                          <span>Advanced Amount Paid</span>
                        </div>
                        <p className="text-[#E2589D] text-base font-extrabold font-outfit">
                          ₹ {booking.amountPaid}
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center space-x-1 text-zinc-400 text-[10px] font-bold uppercase tracking-wider font-outfit">
                          {/* Phone Icon */}
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
                          </svg>
                          <span>User Phone Number</span>
                        </div>
                        <p className="text-[#E2589D] text-base font-extrabold font-outfit">
                          {booking.phone}
                        </p>
                      </>
                    )}
                  </div>

                </div>

                {/* Desktop Action & Updated Time */}
                <div className="hidden md:flex flex-col items-end justify-center shrink-0 space-y-2 select-none">
                  <span className="text-[10px] text-zinc-400 font-semibold font-outfit">
                    Updated {booking.updatedTime}
                  </span>
                  <div className="bg-white hover:bg-zinc-100 text-zinc-950 font-bold text-xs py-2.5 px-4.5 rounded-xl flex items-center space-x-1.5 transition duration-150 shadow-xs">
                    <span>More details</span>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3 h-3 text-[#3c1a4c]">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                    </svg>
                  </div>
                </div>

              </div>
            ))}
          </div>
        </>
      ) : (
        /* -------------------- VIEW 2. BOOKINGS DETAILS -------------------- */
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

          {/* Main Cards Wrapper */}
          <div className="bg-white rounded-[2rem] shadow-xl border border-zinc-100/50 p-6 sm:p-10 md:p-12 relative flex flex-col justify-between min-h-[400px]">
            
            {/* Desktop split layout */}
            <div className="flex flex-col lg:flex-row gap-8">
              
              {/* Left Column (Desktop) */}
              <div className="w-full lg:w-3/5 space-y-6">
                
                {/* Desktop Detail Box 1 */}
                <div className="hidden sm:grid grid-cols-2 gap-x-6 gap-y-6 border border-zinc-150 rounded-[1.5rem] p-6 shadow-2xs">
                  {/* Booking ID */}
                  <div className="flex items-start space-x-3.5">
                    <span className="text-2xl font-extrabold text-[#FF007F] font-outfit">#</span>
                    <div>
                      <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-outfit">
                        Booking ID
                      </h4>
                      <p className="text-zinc-950 text-sm font-bold font-outfit mt-1">
                        {selectedBooking.bookingId}
                      </p>
                    </div>
                  </div>

                  {/* Advanced Paid */}
                  <div className="flex items-start space-x-3.5">
                    <div className="text-[#FF007F] pt-0.5">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-19.5 0h19.5M2.25 9a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 9m-19.5 0A2.25 2.25 0 0 1 4.5 6.75h15A2.25 2.25 0 0 1 21.75 9m-1.5-1.5h.008v.008h-.008V7.5Zm0 3h.008v.008h-.008v-.008Z" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-outfit">
                        Advanced Amount Paid
                      </h4>
                      <p className="text-zinc-950 text-sm font-bold font-outfit mt-1">
                        ₹ {selectedBooking.amountPaid ?? 0}
                      </p>
                    </div>
                  </div>

                  {/* Time Slot */}
                  <div className="flex items-start space-x-3.5">
                    <div className="text-[#FF007F] pt-0.5">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-outfit">
                        Time Slot
                      </h4>
                      <p className="text-zinc-950 text-sm font-bold font-outfit mt-1">
                        {selectedBooking.timeSlot}
                      </p>
                    </div>
                  </div>

                  {/* Payment Status */}
                  <div className="flex items-start space-x-3.5">
                    <div className="text-[#FF007F] pt-0.5">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-outfit">
                        Payment Status
                      </h4>
                      <p className="text-emerald-500 text-sm font-bold font-outfit mt-1 flex items-center space-x-1.5">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3.5 h-3.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                        </svg>
                        <span>Success</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Desktop Detail Box 2 */}
                <div className="hidden sm:grid grid-cols-2 gap-x-6 gap-y-6 border border-zinc-150 rounded-[1.5rem] p-6 shadow-2xs">
                  {/* Phone */}
                  <div className="flex items-start space-x-3.5">
                    <div className="text-[#FF007F] pt-0.5">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-outfit">
                        Customer Phone Number
                      </h4>
                      <p className="text-zinc-950 text-sm font-bold font-outfit mt-1">
                        {selectedBooking.phone}
                      </p>
                    </div>
                  </div>

                  {/* Guests count */}
                  <div className="flex items-start space-x-3.5">
                    <div className="text-[#FF007F] pt-0.5">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-outfit">
                        Number of Guests
                      </h4>
                      <p className="text-zinc-950 text-sm font-bold font-outfit mt-1">
                        {selectedBooking.guests}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Mobile Stacked Details (Visible only on < sm) */}
                <div className="block sm:hidden space-y-4">
                  {/* Card 1 */}
                  <div className="border border-zinc-150 rounded-[1.5rem] p-5 shadow-2xs space-y-4">
                    {/* Booking ID */}
                    <div className="flex items-start space-x-3.5">
                      <span className="text-2xl font-extrabold text-[#FF007F] font-outfit">#</span>
                      <div>
                        <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-outfit">
                          Booking ID
                        </h4>
                        <p className="text-zinc-950 text-sm font-bold font-outfit mt-1">
                          {selectedBooking.bookingId}
                        </p>
                      </div>
                    </div>

                    {/* Guests count */}
                    <div className="flex items-start space-x-3.5">
                      <div className="text-[#FF007F] pt-0.5">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-5 h-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-outfit">
                          Number of Guests
                        </h4>
                        <p className="text-zinc-950 text-sm font-bold font-outfit mt-1">
                          {selectedBooking.guests}
                        </p>
                      </div>
                    </div>

                    {/* Time Slot */}
                    <div className="flex items-start space-x-3.5">
                      <div className="text-[#FF007F] pt-0.5">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-5 h-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-outfit">
                          Time Slot
                        </h4>
                        <p className="text-zinc-950 text-sm font-bold font-outfit mt-1">
                          {selectedBooking.timeSlot}
                        </p>
                      </div>
                    </div>

                    {/* Advanced Paid */}
                    <div className="flex items-start space-x-3.5">
                      <div className="text-[#FF007F] pt-0.5">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-5 h-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-19.5 0h19.5M2.25 9a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 9m-19.5 0A2.25 2.25 0 0 1 4.5 6.75h15A2.25 2.25 0 0 1 21.75 9m-1.5-1.5h.008v.008h-.008V7.5Zm0 3h.008v.008h-.008v-.008Z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-outfit">
                          Advanced Amount Paid
                        </h4>
                        <p className="text-zinc-950 text-sm font-bold font-outfit mt-1">
                          ₹ {selectedBooking.amountPaid ?? 0}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Card 2 */}
                  <div className="border border-zinc-150 rounded-[1.5rem] p-5 shadow-2xs space-y-4">
                    {/* Phone */}
                    <div className="flex items-start space-x-3.5">
                      <div className="text-[#FF007F] pt-0.5">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-5 h-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-outfit">
                          Customer Phone Number
                        </h4>
                        <p className="text-zinc-950 text-sm font-bold font-outfit mt-1">
                          {selectedBooking.phone}
                        </p>
                      </div>
                    </div>

                    {/* Payment Status */}
                    <div className="flex items-start space-x-3.5">
                      <div className="text-[#FF007F] pt-0.5">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-5 h-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-outfit">
                          Payment Status
                        </h4>
                        <p className="text-emerald-500 text-sm font-bold font-outfit mt-1 flex items-center space-x-1.5">
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3.5 h-3.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                          </svg>
                          <span>Success</span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Right Column (Special Request) */}
              <div className="w-full lg:w-2/5 flex flex-col space-y-3.5">
                
                {/* Special Request Label/Header */}
                <div className="flex items-center space-x-2 text-[#bfa260]">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-[#FF007F]">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z" />
                  </svg>
                  <span className="text-xs font-bold font-outfit uppercase tracking-wider">
                    Special Request
                  </span>
                </div>

                {/* Soft Yellow Rounded Card */}
                <div className="bg-[#FFFCE6] border border-[#FBE197] rounded-3xl p-6 sm:p-8 flex-1 flex items-center min-h-[140px] shadow-2xs">
                  {selectedBooking.specialRequest && selectedBooking.specialRequest !== "None" ? (
                    <p className="text-sm sm:text-base font-extrabold text-zinc-900 font-outfit leading-relaxed">
                      “{selectedBooking.specialRequest}”
                    </p>
                  ) : (
                    <p className="text-sm font-medium text-zinc-400 font-outfit italic">
                      No special request was specified for this booking.
                    </p>
                  )}
                </div>

              </div>

            </div>

            {/* Back Button Row */}
            <div className="flex justify-end pt-12 md:pt-16">
              <button
                onClick={() => setSelectedBooking(null)}
                className="w-full sm:w-auto px-12 py-3.5 bg-[#1E0C26] hover:bg-[#2c1336] text-white font-bold text-sm rounded-xl active:scale-98 transition shadow-md cursor-pointer font-outfit text-center"
              >
                Back
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
