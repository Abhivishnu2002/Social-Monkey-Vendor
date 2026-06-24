"use client";

import React, { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";

interface OrderItem {
  qty: string;
  name: string;
  price: number;
}

interface Order {
  id: string;
  orderNumber: string;
  menuNumber: string;
  bookingId: string;
  tableNo: string;
  status: "In Progress" | "Completed";
  phone: string;
  time: string;
  specialNote: string;
  items: OrderItem[];
  subtotal: number;
}

const INITIAL_ORDERS: Order[] = [
  {
    id: "1",
    orderNumber: "97",
    menuNumber: "2",
    bookingId: "3266454",
    tableNo: "07",
    status: "In Progress",
    phone: "+91 78794 98652",
    time: "04:48 PM",
    specialNote: "Celebrating a birthday—can we have a special setup?",
    items: [
      { qty: "01", name: "Belgian Waffles", price: 200 },
      { qty: "02", name: "Scrambled eggs with toast", price: 200 },
      { qty: "02", name: "Scrambled eggs with toast", price: 200 },
    ],
    subtotal: 600,
  },
  {
    id: "2",
    orderNumber: "108",
    menuNumber: "2",
    bookingId: "9632542",
    tableNo: "12",
    status: "Completed",
    phone: "+91 87654 94567",
    time: "05:16 PM",
    specialNote: "None",
    items: [
      { qty: "01", name: "Belgian Waffles", price: 200 },
      { qty: "02", name: "Scrambled eggs with toast", price: 200 },
      { qty: "02", name: "Scrambled eggs with toast", price: 200 },
    ],
    subtotal: 600,
  },
  {
    id: "3",
    orderNumber: "108",
    menuNumber: "2",
    bookingId: "9632542",
    tableNo: "09",
    status: "In Progress",
    phone: "+91 87654 94567",
    time: "05:16 PM",
    specialNote: "None",
    items: [
      { qty: "01", name: "Belgian Waffles", price: 200 },
      { qty: "02", name: "Scrambled eggs with toast", price: 200 },
      { qty: "02", name: "Scrambled eggs with toast", price: 200 },
    ],
    subtotal: 600,
  },
  {
    id: "4",
    orderNumber: "97",
    menuNumber: "2",
    bookingId: "3266454",
    tableNo: "07",
    status: "In Progress",
    phone: "+91 78794 98652",
    time: "04:48 PM",
    specialNote: "Celebrating a birthday—can we have a special setup?",
    items: [
      { qty: "01", name: "Belgian Waffles", price: 200 },
      { qty: "02", name: "Scrambled eggs with toast", price: 200 },
      { qty: "02", name: "Scrambled eggs with toast", price: 200 },
    ],
    subtotal: 600,
  },
  {
    id: "5",
    orderNumber: "108",
    menuNumber: "2",
    bookingId: "9632542",
    tableNo: "12",
    status: "Completed",
    phone: "+91 87654 94567",
    time: "05:16 PM",
    specialNote: "None",
    items: [
      { qty: "01", name: "Belgian Waffles", price: 200 },
      { qty: "02", name: "Scrambled eggs with toast", price: 200 },
      { qty: "02", name: "Scrambled eggs with toast", price: 200 },
    ],
    subtotal: 600,
  },
  {
    id: "6",
    orderNumber: "108",
    menuNumber: "2",
    bookingId: "9632542",
    tableNo: "12",
    status: "Completed",
    phone: "+91 87654 94567",
    time: "05:16 PM",
    specialNote: "None",
    items: [
      { qty: "01", name: "Belgian Waffles", price: 200 },
      { qty: "02", name: "Scrambled eggs with toast", price: 200 },
      { qty: "02", name: "Scrambled eggs with toast", price: 200 },
    ],
    subtotal: 600,
  },
];

type FilterType = "All" | "In Progress" | "Completed";

// API response type from backend
interface ApiOrder {
  table_no: string;
  user: string | null;
  user_phone: string | null;
  created_at: string;
  special_request: string;
  menu: Array<{ menu_name: string; qty: number; price: string | number; total: string | number }>;
  total_bill: number;
}

export default function TableOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isFetching, setIsFetching] = useState(true);
  const [filter, setFilter] = useState<FilterType>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Edit Modal State
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [editTableNo, setEditTableNo] = useState("");
  const [editSpecialNote, setEditSpecialNote] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editItems, setEditItems] = useState<OrderItem[]>([]);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Load real orders from backend on mount
  useEffect(() => {
    const fetchOrders = async () => {
      setIsFetching(true);
      try {
        const data = await apiFetch<ApiOrder[]>("/table-orders/");
        const mapped: Order[] = data.map((o, index) => ({
          id: String(index + 1),
          orderNumber: String(index + 1),
          menuNumber: String(o.menu.length),
          bookingId: `${index + 1}`,
          tableNo: o.table_no,
          status: "In Progress" as const,
          phone: o.user_phone ?? "—",
          time: o.created_at ? new Date(o.created_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "—",
          specialNote: o.special_request || "None",
          items: o.menu.map((m) => ({
            qty: String(m.qty).padStart(2, "0"),
            name: m.menu_name,
            price: Number(m.price),
          })),
          subtotal: Number(o.total_bill),
        }));
        setOrders(mapped);
      } catch {
        // empty state
      } finally {
        setIsFetching(false);
      }
    };
    fetchOrders();
  }, []);

  const handlePayBill = (orderId: string) => {
    const updated = orders.map((order) => {
      if (order.id === orderId) {
        showToast(`Bill paid successfully for Order #${order.orderNumber} (Table ${order.tableNo})!`);
        return { ...order, status: "Completed" as const };
      }
      return order;
    });
    setOrders(updated);
  };

  const handleDeleteOrder = (orderId: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (target) {
      if (confirm(`Are you sure you want to delete Order #${target.orderNumber}?`)) {
        setOrders(orders.filter((o) => o.id !== orderId));
        showToast(`Order #${target.orderNumber} deleted.`);
      }
    }
  };

  const handleOpenEdit = (order: Order) => {
    setEditingOrder(order);
    setEditTableNo(order.tableNo);
    setEditSpecialNote(order.specialNote);
    setEditPhone(order.phone);
    setEditItems([...order.items]);
  };

  const handleSaveEdit = () => {
    if (!editingOrder) return;

    // Calculate subtotal
    const newSubtotal = editItems.reduce((acc, item) => acc + (parseInt(item.qty) || 0) * item.price, 0);

    const updated = orders.map((order) => {
      if (order.id === editingOrder.id) {
        return {
          ...order,
          tableNo: editTableNo,
          specialNote: editSpecialNote,
          phone: editPhone,
          items: editItems,
          subtotal: newSubtotal,
        };
      }
      return order;
    });

    setOrders(updated);
    setEditingOrder(null);
    showToast(`Order #${editingOrder.orderNumber} updated successfully.`);
  };

  const handleUpdateItemQty = (index: number, newQty: string) => {
    const updatedItems = [...editItems];
    updatedItems[index] = { ...updatedItems[index], qty: newQty.padStart(2, "0") };
    setEditItems(updatedItems);
  };

  const handleResetOrders = () => {
    setOrders(INITIAL_ORDERS);
    showToast("Orders list reset to initial mock data.");
  };

  // Filter & Search Logic
  const filteredOrders = orders.filter((order) => {
    const matchesFilter = filter === "All" || order.status === filter;
    const matchesSearch =
      order.orderNumber.includes(searchQuery) ||
      order.tableNo.includes(searchQuery) ||
      order.phone.includes(searchQuery);
    return matchesFilter && matchesSearch;
  });

  const inProgressCount = orders.filter((o) => o.status === "In Progress").length;
  const completedCount = orders.filter((o) => o.status === "Completed").length;

  return (
    <div className="w-full max-w-7xl mx-auto flex flex-col space-y-6 relative">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 right-6 bg-zinc-900 text-white px-5 py-3.5 rounded-xl shadow-2xl z-50 flex items-center space-x-2.5 font-outfit text-sm animate-fade-in border border-zinc-800">
          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header Card: Restaurant ID & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 select-none">
        
        {/* Restaurant ID Card */}
        <div className="bg-white rounded-2xl shadow-xs border border-zinc-100 px-6 py-3.5 shrink-0 self-start md:self-auto">
          <p className="text-zinc-500 font-medium font-outfit text-sm">
            Restaurant ID :{" "}
            <span className="font-bold text-zinc-950 font-outfit">
              24364564532asv
            </span>
          </p>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Inner Search Box */}
          <div className="relative flex items-center">
            <span className="absolute left-3.5 text-zinc-400">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.637 10.637z" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Search table, order..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-zinc-200 rounded-xl text-xs placeholder-zinc-400 focus:outline-hidden focus:border-brand-purple focus:ring-3 focus:ring-brand-purple/10 font-outfit text-zinc-800 w-full sm:w-48 transition"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex bg-white p-1 rounded-xl border border-zinc-100 shadow-2xs font-outfit text-xs font-semibold">
            <button
              onClick={() => setFilter("All")}
              className={`px-3.5 py-1.5 rounded-lg transition ${
                filter === "All"
                  ? "bg-[#3c1a4c] text-white"
                  : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
              }`}
            >
              All ({orders.length})
            </button>
            <button
              onClick={() => setFilter("In Progress")}
              className={`px-3.5 py-1.5 rounded-lg transition ${
                filter === "In Progress"
                  ? "bg-[#3c1a4c] text-white"
                  : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
              }`}
            >
              In Progress ({inProgressCount})
            </button>
            <button
              onClick={() => setFilter("Completed")}
              className={`px-3.5 py-1.5 rounded-lg transition ${
                filter === "Completed"
                  ? "bg-[#3c1a4c] text-white"
                  : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
              }`}
            >
              Completed ({completedCount})
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredOrders.length === 0 && (
        <div className="bg-white rounded-[2rem] p-12 border border-zinc-100 shadow-xl flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center text-zinc-400">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
            </svg>
          </div>
          <div>
            <h3 className="text-base font-bold text-zinc-900 font-outfit">No Orders Found</h3>
            <p className="text-zinc-500 text-xs mt-1 font-outfit">Try adjusting your filters or search query.</p>
          </div>
          {orders.length === 0 && (
            <button
              onClick={handleResetOrders}
              className="px-6 py-2.5 bg-[#3c1a4c] hover:bg-[#2c1338] text-white text-xs font-bold rounded-lg transition"
            >
              Reset Orders Data
            </button>
          )}
        </div>
      )}

      {/* Grid List Container */}
      {filteredOrders.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-[2rem] shadow-xs border border-zinc-100/80 p-6 flex flex-col justify-between hover:shadow-md transition duration-200 select-none"
            >
              
              {/* Card Header Row */}
              <div className="flex items-start justify-between">
                
                {/* Table No. Grey Badge */}
                <div className="flex items-center space-x-3">
                  <div className="bg-[#EDE9F2] rounded-xl px-3.5 py-2.5 flex flex-col items-center justify-center min-w-[64px] border border-zinc-100/50">
                    <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider font-outfit leading-none">
                      Table No.
                    </span>
                    <span className="text-2xl font-extrabold text-[#3c1a4c] font-outfit leading-none mt-1.5">
                      {order.tableNo}
                    </span>
                  </div>

                  {/* Order detail texts */}
                  <div className="flex flex-col justify-center">
                    <h3 className="text-base font-extrabold text-zinc-900 font-outfit">
                      Order #{order.orderNumber}
                    </h3>
                    <p className="text-[11px] text-zinc-400 font-semibold font-outfit mt-1">
                      Menu Number : {order.menuNumber}
                    </p>
                    <p className="text-[11px] text-zinc-400 font-semibold font-outfit">
                      Booking ID : {order.bookingId}
                    </p>
                  </div>
                </div>

                {/* Status Badge */}
                <div>
                  {order.status === "In Progress" ? (
                    <span className="bg-[#FFFCE6] border border-[#FBE197] text-[#D8A200] text-[10px] font-bold tracking-wide font-outfit px-3 py-1.5 rounded-lg select-none">
                      In Progress
                    </span>
                  ) : (
                    <span className="bg-[#E6FAF7] border border-[#9DF0DD] text-[#00B48B] text-[10px] font-bold tracking-wide font-outfit px-3 py-1.5 rounded-lg select-none">
                      Completed
                    </span>
                  )}
                </div>

              </div>

              {/* Phone and Time details */}
              <div className="flex items-center justify-between border-t border-zinc-100/60 mt-4 pt-3 text-[11px] font-bold font-outfit text-zinc-400">
                <div className="flex items-center space-x-1.5">
                  {/* Phone Outline SVG */}
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5 text-zinc-400">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
                  </svg>
                  <span className="text-zinc-700">{order.phone}</span>
                </div>
                <span className="text-zinc-500 font-medium">{order.time}</span>
              </div>

              {/* Special Note Panel */}
              <div className="mt-4 bg-zinc-50/30 rounded-xl p-3.5 border border-zinc-50">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#bfa260] font-outfit">
                  Special Note
                </h4>
                {order.specialNote && order.specialNote !== "None" ? (
                  <p className="text-xs text-zinc-950 font-medium italic mt-1 font-outfit leading-relaxed">
                    “{order.specialNote}”
                  </p>
                ) : (
                  <p className="text-xs text-zinc-400 font-medium mt-1 font-outfit">
                    None
                  </p>
                )}
              </div>

              {/* Order Items Table */}
              <div className="mt-5 space-y-3">
                <div className="flex justify-between text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-outfit border-b border-zinc-100 pb-1.5">
                  <div className="flex space-x-4">
                    <span className="w-6 text-center">Qty</span>
                    <span>Items</span>
                  </div>
                  <span>Price</span>
                </div>
                
                <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-xs text-zinc-800 font-medium font-outfit">
                      <div className="flex space-x-4">
                        <span className="w-6 text-center font-semibold text-zinc-400">{item.qty}</span>
                        <span className="text-zinc-900 font-semibold">{item.name}</span>
                      </div>
                      <span className="font-semibold text-zinc-950">₹{item.price}</span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center border-t border-zinc-100 pt-3 text-xs font-semibold font-outfit">
                  <span className="text-zinc-400 uppercase tracking-wide">Subtotal</span>
                  <span className="text-base font-black text-zinc-950">₹{order.subtotal}</span>
                </div>
              </div>

              {/* Bottom Action Row */}
              <div className="flex items-center gap-2 mt-6 pt-4 border-t border-zinc-100/60">
                {/* Edit Button */}
                <button
                  onClick={() => handleOpenEdit(order)}
                  className="p-3 border border-[#3c1a4c] text-[#3c1a4c] hover:bg-[#3c1a4c]/5 rounded-xl transition duration-150 cursor-pointer"
                  title="Edit Order"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
                  </svg>
                </button>

                {/* Delete Button */}
                <button
                  onClick={() => handleDeleteOrder(order.id)}
                  className="p-3 border border-[#3c1a4c] text-[#3c1a4c] hover:bg-[#3c1a4c]/5 rounded-xl transition duration-150 cursor-pointer"
                  title="Delete Order"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                  </svg>
                </button>

                {/* Pay Bill Solid Button */}
                <button
                  onClick={() => handlePayBill(order.id)}
                  className="flex-1 bg-[#3c1a4c] hover:bg-[#2a1136] text-white font-bold text-xs py-3 rounded-xl transition duration-150 shadow-sm cursor-pointer font-outfit"
                >
                  Pay Bill
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Edit Details Overlay Modal */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setEditingOrder(null)}
          />

          {/* Modal Container */}
          <div className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl p-6 sm:p-8 animate-fade-in z-10 border border-zinc-100 flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center border-b border-zinc-100 pb-4">
              <div>
                <h3 className="text-lg font-bold text-zinc-950 font-outfit">
                  Edit Order Details
                </h3>
                <p className="text-zinc-500 text-xs font-medium font-outfit mt-0.5">
                  Order #{editingOrder.orderNumber} | Booking ID: {editingOrder.bookingId}
                </p>
              </div>
              <button
                onClick={() => setEditingOrder(null)}
                className="p-1.5 hover:bg-zinc-100 rounded-lg text-zinc-500 hover:text-zinc-800 transition"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="flex-1 overflow-y-auto py-5 space-y-4 pr-1 scrollbar-thin">
              
              {/* Table Number */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wider font-outfit">
                  Table Number
                </label>
                <input
                  type="text"
                  value={editTableNo}
                  onChange={(e) => setEditTableNo(e.target.value)}
                  className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm font-outfit focus:outline-hidden focus:border-brand-purple"
                />
              </div>

              {/* Phone Contact */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wider font-outfit">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm font-outfit focus:outline-hidden focus:border-brand-purple"
                />
              </div>

              {/* Special Note */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wider font-outfit">
                  Special Note
                </label>
                <textarea
                  value={editSpecialNote}
                  onChange={(e) => setEditSpecialNote(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm font-outfit focus:outline-hidden focus:border-brand-purple resize-none"
                />
              </div>

              {/* Items Qty Editor */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-semibold text-zinc-700 uppercase tracking-wider font-outfit">
                  Item Quantities
                </h4>
                <div className="space-y-3">
                  {editItems.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between border border-zinc-100 rounded-xl p-3 bg-zinc-50/50">
                      <span className="text-xs font-bold text-zinc-950 font-outfit">{item.name}</span>
                      <div className="flex items-center space-x-3">
                        <span className="text-xs font-semibold text-zinc-500">Qty:</span>
                        <input
                          type="number"
                          min="1"
                          max="99"
                          value={parseInt(item.qty) || 0}
                          onChange={(e) => handleUpdateItemQty(idx, e.target.value)}
                          className="w-16 px-2.5 py-1.5 border border-zinc-200 rounded-lg text-center text-xs font-bold font-outfit bg-white"
                        />
                        <span className="text-xs font-bold text-zinc-900 font-outfit">₹{item.price * (parseInt(item.qty) || 0)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Modal Footer actions */}
            <div className="border-t border-zinc-100 pt-4 flex space-x-3 justify-end">
              <button
                onClick={() => setEditingOrder(null)}
                className="px-5 py-2.5 border border-zinc-200 hover:bg-zinc-50 text-zinc-700 font-bold text-xs rounded-xl transition font-outfit"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-6 py-2.5 bg-[#3c1a4c] hover:bg-[#2c1338] text-white font-bold text-xs rounded-xl transition font-outfit shadow-xs"
              >
                Save Changes
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
