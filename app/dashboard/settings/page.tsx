"use client";

import React, { useState, useRef, useEffect } from "react";
import { apiFetch, getSession, saveSession, BASE_URL, getToken } from "@/lib/api";

type SettingsSubView = "settings-menu" | "pin-setup" | "profile-setup" | "timing-setup";

const CUISINES = [
  "North Indian",
  "South Indian",
  "Chinese",
  "Continental",
  "Italian",
  "Fast Food",
  "Desserts",
  "Beverages",
];

export default function SettingsPage() {
  const [view, setView] = useState<SettingsSubView>("settings-menu");
  const [autoLogout, setAutoLogout] = useState("15 mins");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // PIN state
  const [savedPin, setSavedPin] = useState("1234");
  const [currentPin, setCurrentPin] = useState<string[]>(["", "", "", ""]);
  const [newPin, setNewPin] = useState<string[]>(["", "", "", ""]);
  const [confirmPin, setConfirmPin] = useState<string[]>(["", "", "", ""]);

  // Error trigger flags
  const [currentPinError, setCurrentPinError] = useState(false);
  const [confirmPinError, setConfirmPinError] = useState(false);

  // Restaurant Profile state
  const [restaurantId, setRestaurantId] = useState<number | null>(null);
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [profileOwnerName, setProfileOwnerName] = useState("");
  const [profileLocation, setProfileLocation] = useState("");
  const [profileMapLink, setProfileMapLink] = useState("");
  const [profileCuisine, setProfileCuisine] = useState("");
  const [profileAverageBill, setProfileAverageBill] = useState("");
  const [profileImageName, setProfileImageName] = useState("");
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Operating Hours state
  const [timingId, setTimingId] = useState<number | null>(null);
  const [openTime, setOpenTime] = useState("10:00");
  const [closeTime, setCloseTime] = useState("22:00");
  const [isSavingTiming, setIsSavingTiming] = useState(false);
  const [isFetchingTiming, setIsFetchingTiming] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Refs for auto-focus PIN navigation
  const currentRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];
  const newRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];
  const confirmRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Populate data on mount
  useEffect(() => {
    const { restaurant } = getSession();
    if (restaurant) {
      setRestaurantId(restaurant.id);
      setProfileName(restaurant.name);
      setProfilePhone(restaurant.phone_number);
      setProfileEmail(restaurant.owner_name ? `${restaurant.owner_name.toLowerCase().replace(/\s+/g, "")}@example.com` : "");
      setProfileOwnerName(restaurant.owner_name);
      setProfileLocation(restaurant.location);
      setProfileMapLink(restaurant.map_link);
      setProfileCuisine(restaurant.food_type || "");
      setProfileAverageBill(restaurant.average_bill_for_two || "");
      if (restaurant.image) {
        setProfileImagePreview(restaurant.image);
      }
    }
  }, []);

  // Fetch timings when view changes
  useEffect(() => {
    if (view === "timing-setup") {
      const fetchTiming = async () => {
        setIsFetchingTiming(true);
        try {
          const data = await apiFetch<Array<{ id: number; open_time: string; close_time: string }>>("/timing/");
          if (data && data.length > 0) {
            const t = data[0];
            setTimingId(t.id);
            setOpenTime(t.open_time.slice(0, 5));
            setCloseTime(t.close_time.slice(0, 5));
          }
        } catch {
          // No timing configured yet
        } finally {
          setIsFetchingTiming(false);
        }
      };
      fetchTiming();
    }
  }, [view]);

  // Profile File Upload click
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfileImageName(file.name);
      setProfileImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName || !profilePhone || !profileOwnerName || !profileLocation) {
      showToast("Please fill in all required profile fields.");
      return;
    }
    setIsSavingProfile(true);

    try {
      const token = getToken();
      const formData = new FormData();
      formData.append("name", profileName);
      formData.append("phone_number", profilePhone);
      formData.append("email", profileEmail || `${profileOwnerName.toLowerCase().replace(/\s+/g, "")}@example.com`);
      formData.append("owner_name", profileOwnerName);
      formData.append("map_link", profileMapLink);
      formData.append("location", profileLocation);
      formData.append("food_type", profileCuisine);
      formData.append("average_bill_for_two", profileAverageBill);
      if (profileImageFile) {
        formData.append("image", profileImageFile);
      }

      const response = await fetch(`${BASE_URL}/restaurant/${restaurantId}/`, {
        method: "PUT",
        headers: { Authorization: `Token ${token}` },
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(Object.values(errData).flat().join(" | ") || `Error ${response.status}`);
      }

      // Sync local storage session
      const updatedRestaurant = {
        id: restaurantId!,
        name: profileName,
        image: profileImagePreview || "",
        phone_number: profilePhone,
        owner_name: profileOwnerName,
        food_type: profileCuisine || null,
        average_bill_for_two: profileAverageBill || null,
        location: profileLocation,
        map_link: profileMapLink,
      };
      saveSession(token!, updatedRestaurant);

      showToast("Restaurant profile updated successfully!");
      // reload page to update the layout profile initials/avatar
      window.location.reload();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to update profile");
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Save operating hours timing
  const handleSaveTiming = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingTiming(true);
    try {
      const payload = {
        open_time: `${openTime}:00`,
        close_time: `${closeTime}:00`,
      };

      if (timingId) {
        await apiFetch(`/timing/${timingId}/`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        showToast("Operating hours updated successfully!");
      } else {
        const res = await apiFetch<{ id: number }>("/timing/", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setTimingId(res.id);
        showToast("Operating hours set successfully!");
      }
      setView("settings-menu");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save operating hours");
    } finally {
      setIsSavingTiming(false);
    }
  };

  const handlePinChange = (
    value: string,
    index: number,
    pinType: "current" | "new" | "confirm"
  ) => {
    if (value && !/^\d$/.test(value)) return;

    let targetArray: string[];
    let setTarget: React.Dispatch<React.SetStateAction<string[]>>;
    let targetRefs: React.RefObject<HTMLInputElement | null>[];

    if (pinType === "current") {
      targetArray = currentPin;
      setTarget = setCurrentPin;
      targetRefs = currentRefs;
      setCurrentPinError(false);
    } else if (pinType === "new") {
      targetArray = newPin;
      setTarget = setNewPin;
      targetRefs = newRefs;
    } else {
      targetArray = confirmPin;
      setTarget = setConfirmPin;
      targetRefs = confirmRefs;
      setConfirmPinError(false);
    }

    const updated = [...targetArray];
    updated[index] = value;
    setTarget(updated);

    if (value && index < 3) {
      targetRefs[index + 1].current?.focus();
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number,
    pinType: "current" | "new" | "confirm"
  ) => {
    let targetArray: string[];
    let setTarget: React.Dispatch<React.SetStateAction<string[]>>;
    let targetRefs: React.RefObject<HTMLInputElement | null>[];

    if (pinType === "current") {
      targetArray = currentPin;
      setTarget = setCurrentPin;
      targetRefs = currentRefs;
    } else if (pinType === "new") {
      targetArray = newPin;
      setTarget = setNewPin;
      targetRefs = newRefs;
    } else {
      targetArray = confirmPin;
      setTarget = setConfirmPin;
      targetRefs = confirmRefs;
    }

    if (e.key === "Backspace") {
      if (!targetArray[index] && index > 0) {
        const updated = [...targetArray];
        updated[index - 1] = "";
        setTarget(updated);
        targetRefs[index - 1].current?.focus();
      } else {
        const updated = [...targetArray];
        updated[index] = "";
        setTarget(updated);
      }
    }
  };

  const handleCancelPinSetup = () => {
    setCurrentPin(["", "", "", ""]);
    setNewPin(["", "", "", ""]);
    setConfirmPin(["", "", "", ""]);
    setCurrentPinError(false);
    setConfirmPinError(false);
    setView("settings-menu");
  };

  const handleSavePinSetup = () => {
    const enteredCurrent = currentPin.join("");
    const enteredNew = newPin.join("");
    const enteredConfirm = confirmPin.join("");

    let hasError = false;

    if (enteredCurrent !== savedPin) {
      setCurrentPinError(true);
      hasError = true;
    }

    if (enteredNew !== enteredConfirm || !enteredNew || !enteredConfirm) {
      setConfirmPinError(true);
      hasError = true;
    }

    if (hasError) return;

    setSavedPin(enteredNew);
    showToast("Security PIN updated successfully!");
    handleCancelPinSetup();
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col space-y-6 relative font-outfit">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 right-6 bg-zinc-900 text-white px-5 py-3.5 rounded-xl shadow-2xl z-50 flex items-center space-x-2.5 font-outfit text-sm animate-fade-in border border-zinc-800">
          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* -------------------- VIEW 1. SETTINGS OVERVIEW MENU -------------------- */}
      {view === "settings-menu" && (
        <div className="space-y-6 animate-fade-in select-none">
          
          <h2 className="text-[#3c1a4c] text-lg font-bold">
            Settings
          </h2>

          <div className="space-y-6">
            
            {/* Section heading: Account Configuration */}
            <div>
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Restaurant Setup & Timings
              </h4>

              {/* Restaurant Profile link */}
              <div className="mt-3 bg-white hover:bg-zinc-50/50 border border-zinc-150 rounded-[1.2rem] p-5 flex items-center justify-between cursor-pointer transition shadow-2xs"
                   onClick={() => setView("profile-setup")}>
                <span className="text-zinc-950 text-sm font-semibold">
                  Restaurant Profile
                </span>
                <div className="text-zinc-400 flex items-center space-x-1">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                  </svg>
                </div>
              </div>

              {/* Operating Hours link */}
              <div className="mt-3 bg-white hover:bg-zinc-50/50 border border-zinc-150 rounded-[1.2rem] p-5 flex items-center justify-between cursor-pointer transition shadow-2xs"
                   onClick={() => setView("timing-setup")}>
                <span className="text-zinc-950 text-sm font-semibold">
                  Operating Hours / Timings
                </span>
                <div className="text-zinc-400 flex items-center space-x-1">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Section heading: Security */}
            <div className="pt-4">
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Security Settings
              </h4>

              {/* Set PIN link */}
              <div className="mt-3 bg-white hover:bg-zinc-50/50 border border-zinc-150 rounded-[1.2rem] p-5 flex items-center justify-between cursor-pointer transition shadow-2xs"
                   onClick={() => setView("pin-setup")}>
                <span className="text-zinc-950 text-sm font-semibold">
                  Set PIN
                </span>
                <div className="text-zinc-400 flex items-center space-x-1">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                  </svg>
                </div>
              </div>

              {/* Auto Logout delay select */}
              <div className="mt-4 bg-white border border-zinc-150 rounded-[1.2rem] p-5 flex items-center justify-between shadow-2xs">
                <span className="text-zinc-950 text-sm font-semibold">
                  Auto-logout
                </span>
                <div className="relative text-xs font-semibold text-zinc-700">
                  <select
                    value={autoLogout}
                    onChange={(e) => setAutoLogout(e.target.value)}
                    className="appearance-none bg-zinc-100 hover:bg-zinc-200/80 px-4 py-2.5 pr-8 rounded-xl cursor-pointer focus:outline-hidden transition"
                  >
                    <option value="5 mins">5 mins</option>
                    <option value="10 mins">10 mins</option>
                    <option value="15 mins">15 mins</option>
                    <option value="30 mins">30 mins</option>
                    <option value="1 hour">1 hour</option>
                  </select>
                  <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3 h-3">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                    </svg>
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* -------------------- VIEW 2. PROFILE SETTINGS SETUP -------------------- */}
      {view === "profile-setup" && (
        <div className="space-y-6 animate-fade-in select-none">
          <div className="flex items-center space-x-3.5 pb-2">
            <button
              onClick={() => setView("settings-menu")}
              className="p-1.5 hover:bg-zinc-100 rounded-lg text-zinc-500 hover:text-zinc-800 transition cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
              </svg>
            </button>
            <h2 className="text-[#3c1a4c] text-lg font-bold">
              Restaurant Profile Setup
            </h2>
          </div>

          <form onSubmit={handleSaveProfile} className="bg-white rounded-[2rem] shadow-xl border border-zinc-100/50 p-6 sm:p-10 space-y-5">
            {/* Restaurant Cover Image */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-zinc-700">
                Restaurant Image
              </label>
              <div className="flex items-center space-x-3">
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={handleUploadClick}
                  className="flex items-center space-x-2 px-5 py-2.5 border border-brand-purple hover:bg-brand-purple/5 text-brand-purple font-semibold rounded-xl text-sm transition duration-200 cursor-pointer"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Upload</span>
                </button>
                {profileImagePreview && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={profileImagePreview} alt="Preview" className="w-12 h-12 rounded-xl object-cover border border-zinc-200 shadow-sm" />
                )}
                {profileImageName && (
                  <span className="text-xs text-zinc-500 font-medium truncate max-w-[150px]">
                    {profileImageName}
                  </span>
                )}
              </div>
            </div>

            {/* Restaurant Name */}
            <div className="space-y-1">
              <label htmlFor="profileName" className="block text-xs font-semibold text-zinc-700">Name</label>
              <input
                id="profileName"
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-zinc-200 rounded-xl focus:outline-hidden focus:border-brand-purple"
              />
            </div>

            {/* Owner Name */}
            <div className="space-y-1">
              <label htmlFor="profileOwnerName" className="block text-xs font-semibold text-zinc-700">Owner Name</label>
              <input
                id="profileOwnerName"
                type="text"
                value={profileOwnerName}
                onChange={(e) => setProfileOwnerName(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-zinc-200 rounded-xl focus:outline-hidden focus:border-brand-purple"
              />
            </div>

            {/* Phone Number */}
            <div className="space-y-1">
              <label htmlFor="profilePhone" className="block text-xs font-semibold text-zinc-700">Phone Number</label>
              <input
                id="profilePhone"
                type="text"
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-zinc-200 rounded-xl focus:outline-hidden focus:border-brand-purple"
              />
            </div>

            {/* Email */}
            <div className="space-y-1">
              <label htmlFor="profileEmail" className="block text-xs font-semibold text-zinc-700">Email Address</label>
              <input
                id="profileEmail"
                type="email"
                value={profileEmail}
                onChange={(e) => setProfileEmail(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-zinc-200 rounded-xl focus:outline-hidden focus:border-brand-purple"
              />
            </div>

            {/* Google Maps link */}
            <div className="space-y-1">
              <label htmlFor="profileMapLink" className="block text-xs font-semibold text-zinc-700">Google Maps Link</label>
              <input
                id="profileMapLink"
                type="text"
                value={profileMapLink}
                onChange={(e) => setProfileMapLink(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-zinc-200 rounded-xl focus:outline-hidden focus:border-brand-purple"
              />
            </div>

            {/* Full Address */}
            <div className="space-y-1">
              <label htmlFor="profileLocation" className="block text-xs font-semibold text-zinc-700">Full Address</label>
              <input
                id="profileLocation"
                type="text"
                value={profileLocation}
                onChange={(e) => setProfileLocation(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-zinc-200 rounded-xl focus:outline-hidden focus:border-brand-purple"
              />
            </div>

            {/* Cuisine */}
            <div className="space-y-1">
              <label htmlFor="profileCuisine" className="block text-xs font-semibold text-zinc-700">Cuisine served</label>
              <select
                id="profileCuisine"
                value={profileCuisine}
                onChange={(e) => setProfileCuisine(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-zinc-200 rounded-xl bg-white focus:outline-hidden focus:border-brand-purple"
              >
                <option value="">Select Cuisine</option>
                {CUISINES.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

            {/* Average Bill */}
            <div className="space-y-1">
              <label htmlFor="profileAverageBill" className="block text-xs font-semibold text-zinc-700">Average Bill for Two (₹)</label>
              <input
                id="profileAverageBill"
                type="number"
                value={profileAverageBill}
                onChange={(e) => setProfileAverageBill(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-zinc-200 rounded-xl focus:outline-hidden focus:border-brand-purple"
              />
            </div>

            {/* Action buttons */}
            <div className="flex gap-4 pt-4 border-t border-zinc-100">
              <button
                type="button"
                onClick={() => setView("settings-menu")}
                className="flex-1 px-6 py-3 border border-zinc-200 hover:bg-zinc-50 text-zinc-700 font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingProfile}
                className="flex-1 px-6 py-3 bg-[#1E0C26] hover:bg-[#2c1336] text-white font-bold text-xs rounded-xl transition shadow-md cursor-pointer disabled:opacity-75"
              >
                {isSavingProfile ? "Saving..." : "Save Details"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* -------------------- VIEW 3. TIMING SETTINGS SETUP -------------------- */}
      {view === "timing-setup" && (
        <div className="space-y-6 animate-fade-in select-none">
          <div className="flex items-center space-x-3.5 pb-2">
            <button
              onClick={() => setView("settings-menu")}
              className="p-1.5 hover:bg-zinc-100 rounded-lg text-zinc-500 hover:text-zinc-800 transition cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
              </svg>
            </button>
            <h2 className="text-[#3c1a4c] text-lg font-bold">
              Operating Hours Setup
            </h2>
          </div>

          <form onSubmit={handleSaveTiming} className="bg-white rounded-[2rem] shadow-xl border border-zinc-100/50 p-6 sm:p-10 space-y-6">
            {isFetchingTiming ? (
              <div className="text-center py-10 text-zinc-400">Loading timing configurations...</div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Opening time */}
                  <div className="space-y-1.5">
                    <label htmlFor="openTime" className="block text-xs font-semibold text-zinc-950 uppercase tracking-wider">
                      Opening Time
                    </label>
                    <input
                      id="openTime"
                      type="time"
                      value={openTime}
                      onChange={(e) => setOpenTime(e.target.value)}
                      className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm font-semibold focus:outline-hidden focus:border-brand-purple"
                    />
                  </div>

                  {/* Closing time */}
                  <div className="space-y-1.5">
                    <label htmlFor="closeTime" className="block text-xs font-semibold text-zinc-950 uppercase tracking-wider">
                      Closing Time
                    </label>
                    <input
                      id="closeTime"
                      type="time"
                      value={closeTime}
                      onChange={(e) => setCloseTime(e.target.value)}
                      className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm font-semibold focus:outline-hidden focus:border-brand-purple"
                    />
                  </div>
                </div>

                {/* Actions row */}
                <div className="flex gap-4 pt-4 border-t border-zinc-100">
                  <button
                    type="button"
                    onClick={() => setView("settings-menu")}
                    className="flex-1 px-6 py-3 border border-zinc-200 hover:bg-zinc-50 text-zinc-700 font-bold text-xs rounded-xl transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingTiming}
                    className="flex-1 px-6 py-3 bg-[#1E0C26] hover:bg-[#2c1336] text-white font-bold text-xs rounded-xl transition shadow-md cursor-pointer disabled:opacity-75"
                  >
                    {isSavingTiming ? "Saving..." : "Save Timings"}
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      )}

      {/* -------------------- VIEW 4. PIN SETTINGS CONFIGURATION -------------------- */}
      {view === "pin-setup" && (
        <div className="space-y-6 animate-fade-in select-none">
          
          {/* Header Row with back arrow */}
          <div className="flex items-center space-x-3.5 pb-2">
            <button
              onClick={handleCancelPinSetup}
              className="p-1.5 hover:bg-zinc-100 rounded-lg text-zinc-500 hover:text-zinc-800 transition cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
              </svg>
            </button>
            <h2 className="text-[#3c1a4c] text-lg font-bold">
              Security settings
            </h2>
          </div>

          <div className="bg-white rounded-[2rem] shadow-xl border border-zinc-100/50 p-6 sm:p-10 md:p-12 space-y-6">
            
            {/* Title block */}
            <div className="flex items-center space-x-2.5 text-[#3c1a4c] border-b border-zinc-100 pb-3">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
              </svg>
              <span className="text-sm font-bold">
                Set/Change PIN
              </span>
            </div>

            {/* Input Group 1: Enter Current PIN */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                Enter your current PIN
              </label>
              <div className="flex space-x-3.5">
                {currentPin.map((digit, idx) => (
                  <input
                    key={`current-${idx}`}
                    ref={currentRefs[idx]}
                    type="password"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handlePinChange(e.target.value, idx, "current")}
                    onKeyDown={(e) => handleKeyDown(e, idx, "current")}
                    className="w-12 h-12 text-center text-lg font-bold border border-zinc-200 rounded-xl bg-zinc-50 focus:bg-white focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 transition"
                  />
                ))}
              </div>
              {currentPinError && (
                <p className="text-red-500 text-[11px] font-bold flex items-center space-x-1">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                  </svg>
                  <span>Incorrect PIN</span>
                </p>
              )}
            </div>

            {/* Input Group 2: Create new PIN */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                Create new PIN
              </label>
              <div className="flex space-x-3.5">
                {newPin.map((digit, idx) => (
                  <input
                    key={`new-${idx}`}
                    ref={newRefs[idx]}
                    type="password"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handlePinChange(e.target.value, idx, "new")}
                    onKeyDown={(e) => handleKeyDown(e, idx, "new")}
                    className="w-12 h-12 text-center text-lg font-bold border border-zinc-200 rounded-xl bg-zinc-50 focus:bg-white focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 transition"
                  />
                ))}
              </div>
            </div>

            {/* Input Group 3: Confirm new PIN */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                Confirm new PIN
              </label>
              <div className="flex space-x-3.5">
                {confirmPin.map((digit, idx) => (
                  <input
                    key={`confirm-${idx}`}
                    ref={confirmRefs[idx]}
                    type="password"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handlePinChange(e.target.value, idx, "confirm")}
                    onKeyDown={(e) => handleKeyDown(e, idx, "confirm")}
                    className="w-12 h-12 text-center text-lg font-bold border border-zinc-200 rounded-xl bg-zinc-50 focus:bg-white focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 transition"
                  />
                ))}
              </div>
              {confirmPinError && (
                <p className="text-red-500 text-[11px] font-bold flex items-center space-x-1">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                  </svg>
                  <span>PINs don't match. Try again.</span>
                </p>
              )}
            </div>

            {/* Action buttons at bottom of form */}
            <div className="flex items-center justify-between gap-4 pt-6 border-t border-zinc-100">
              <button
                type="button"
                onClick={handleCancelPinSetup}
                className="flex-1 px-8 py-3.5 border border-zinc-200 hover:bg-zinc-50 text-zinc-700 font-bold text-sm rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePinSetup}
                className="flex-1 px-8 py-3.5 bg-[#1E0C26] hover:bg-[#2c1336] text-white font-bold text-sm rounded-xl transition shadow-md cursor-pointer"
              >
                Save
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
