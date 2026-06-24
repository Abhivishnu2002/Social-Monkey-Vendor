"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getSession, clearSession, RestaurantSession } from "@/lib/api";

interface NavItem {
  name: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { name: "Dashboard", href: "/dashboard/analytics" },
  { name: "Menu", href: "/dashboard" },
  { name: "Table Configuration", href: "/dashboard/tables" },
  { name: "Payment", href: "/dashboard/payments" },
  { name: "Seats", href: "/dashboard/seats" },
  { name: "Seats Slots", href: "/dashboard/slots" },
  { name: "Gallery", href: "/dashboard/gallery" },
  { name: "Performer", href: "/dashboard/performers" },
  { name: "Staff / Servers", href: "/dashboard/servers" },
  { name: "Offers", href: "/dashboard/offers" },
  { name: "Dinning Offers", href: "/dashboard/dining" },
  { name: "Seat Booking", href: "/dashboard/bookings-seat" },
  { name: "Table Orders", href: "/dashboard/table-orders" },
  { name: "Billing Details", href: "/dashboard/billing-details" },
  { name: "Billing Payments", href: "/dashboard/billing-payments" },
  { name: "Settings", href: "/dashboard/settings" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [restaurant, setRestaurant] = useState<RestaurantSession | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const { token, restaurant: r } = getSession();
    if (!token) {
      router.replace("/");
      return;
    }
    setRestaurant(r);
  }, [router]);

  const handleLogout = () => {
    clearSession();
    router.replace("/");
  };

  // Helper to determine if link is active
  const isLinkActive = (item: NavItem) => {
    if (item.name === "Menu") {
      return pathname === "/dashboard" || pathname === "/dashboard/menu";
    }
    return pathname === item.href;
  };

  // Extract initials from restaurant name
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase();
  };

  const restaurantName = restaurant?.name ?? "Restaurant";
  const restaurantLocation = restaurant?.location ?? "";
  const restaurantImage = restaurant?.image ?? "";

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white select-none">
      {/* Sidebar Header: Logo & Restaurant Profile */}
      <div className="p-6 border-b border-zinc-100 space-y-6 shrink-0">
        {/* Logo */}
        <Link href="/dashboard" className="block">
          <Image
            src="/logo.png"
            alt="Social Monkey Logo"
            width={120}
            height={40}
            className="object-contain"
            priority
          />
        </Link>

        {/* Restaurant Profile */}
        <div className="flex items-center space-x-3.5 pt-2">
          <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-[#ddb877] shadow-sm bg-zinc-100 shrink-0">
            {restaurantImage ? (
              <Image
                src={restaurantImage}
                alt={restaurantName}
                fill
                className="object-cover"
                unoptimized={restaurantImage.startsWith("https://api.social-monkey.com")}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-brand-purple text-white text-sm font-bold font-outfit">
                {mounted ? getInitials(restaurantName) : ""}
              </div>
            )}
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-zinc-950 truncate font-outfit">
              {mounted ? restaurantName : ""}
            </h3>
            <p className="text-[11px] text-zinc-500 font-medium font-outfit truncate">
              {mounted ? restaurantLocation : ""}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation List - Scrollable */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-1.5 scrollbar-thin">
        {NAV_ITEMS.map((item) => {
          const active = isLinkActive(item);
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setIsDrawerOpen(false)}
              className={`flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition duration-200 font-outfit ${
                active
                  ? "bg-[#ddb877] text-zinc-950 shadow-sm"
                  : "text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950"
              }`}
            >
              <span className="truncate">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout button at the bottom */}
      <div className="p-4 border-t border-zinc-100 shrink-0">
        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-2 px-4 py-3 text-sm font-semibold text-red-500 hover:bg-red-50 rounded-xl transition duration-200 font-outfit cursor-pointer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
          </svg>
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f5eefc] flex">
      {/* -------------------- DESKTOP SIDEBAR -------------------- */}
      <aside className="hidden lg:block w-72 h-screen fixed inset-y-0 left-0 bg-white border-r border-zinc-100 z-30 shadow-xs">
        <SidebarContent />
      </aside>

      {/* -------------------- MOBILE DRAWER SIDEBAR -------------------- */}
      {isDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
            onClick={() => setIsDrawerOpen(false)}
          />
          {/* Drawer container */}
          <div className="relative w-72 max-w-xs h-full bg-white shadow-2xl animate-slide-in-left flex flex-col z-10">
            {/* Close button inside drawer for utility */}
            <button
              onClick={() => setIsDrawerOpen(false)}
              className="absolute top-4 right-4 p-2 text-zinc-500 hover:text-zinc-800 transition cursor-pointer"
              aria-label="Close menu"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <div className="h-full">
              <SidebarContent />
            </div>
          </div>
        </div>
      )}

      {/* -------------------- MAIN PAGE CONTAINER -------------------- */}
      <div className="flex-1 lg:pl-72 flex flex-col min-h-screen">
        
        {/* Persistent Top Header */}
        <header className="h-20 bg-white border-b border-zinc-100 px-6 sm:px-8 flex items-center justify-between z-20 sticky top-0 shadow-2xs select-none">
          
          {/* Mobile hamburger & search */}
          <div className="flex items-center space-x-4 flex-1">
            {/* Hamburger button (Only visible on screens < lg) */}
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="lg:hidden p-2 -ml-2 text-zinc-700 hover:text-zinc-950 transition cursor-pointer"
              aria-label="Open menu"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </button>

            {/* Desktop Search Bar (Only visible on screens >= lg) */}
            <div className="hidden lg:flex items-center w-full max-w-md relative">
              <span className="absolute left-4 text-zinc-400">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.637 10.637z" />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Search..."
                className="w-full pl-11 pr-4 py-2.5 bg-zinc-50 border border-zinc-200/80 rounded-xl text-sm placeholder-zinc-400 focus:outline-hidden focus:border-brand-purple focus:bg-white focus:ring-3 focus:ring-brand-purple/10 font-outfit text-zinc-800 transition"
              />
            </div>
          </div>

          {/* Right Header items: Notifications & Profile */}
          <div className="flex items-center space-x-6">
            
            {/* Bell notification (Only visible on screens >= lg) */}
            <button className="hidden lg:block relative p-2 text-zinc-700 hover:text-zinc-950 transition cursor-pointer" aria-label="Notifications">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
              </svg>
              {/* Red dot indicator */}
              <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white" />
            </button>

            {/* Profile Avatar Badge */}
            <div className="flex items-center space-x-3 border-l border-zinc-100 lg:pl-6">
              <div className="text-right select-none hidden lg:block">
                <h4 className="text-sm font-bold text-zinc-950 leading-tight font-outfit">
                  {mounted ? restaurantName : ""}
                </h4>
                <div className="flex items-center justify-end mt-0.5">
                  <span className="bg-red-50 text-red-500 font-bold px-2 py-0.5 rounded-md text-[9px] uppercase tracking-wider font-outfit">
                    Owner
                  </span>
                </div>
              </div>
              <div className="relative w-10 h-10 rounded-full overflow-hidden border border-zinc-200 bg-zinc-100">
                {restaurantImage && mounted ? (
                  <Image
                    src={restaurantImage}
                    alt={restaurantName}
                    fill
                    className="object-cover"
                    unoptimized={restaurantImage.startsWith("https://api.social-monkey.com")}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-brand-purple text-white text-sm font-bold font-outfit">
                    {mounted ? getInitials(restaurantName) : ""}
                  </div>
                )}
              </div>
              {/* Logout chevron (Only visible on screens >= lg) */}
              <button
                onClick={handleLogout}
                className="hidden lg:block text-zinc-400 hover:text-red-500 transition cursor-pointer"
                aria-label="Logout"
                title="Logout"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                </svg>
              </button>
            </div>

          </div>
        </header>

        {/* Content Viewport */}
        <main className="flex-1 p-6 sm:p-8 flex flex-col justify-start">
          {children}
        </main>
      </div>
    </div>
  );
}
