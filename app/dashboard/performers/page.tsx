"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { apiFetch, BASE_URL, getToken } from "@/lib/api";

interface Performer {
  id: number;
  name: string;
  entry: string;
  start_time: string;
  date: string;
  entry_fee: string;
  theme: string;
  image: string | null;
}

export default function PerformersPage() {
  const [performers, setPerformers] = useState<Performer[]>([]);
  const [isFetching, setIsFetching] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [name, setName] = useState("");
  const [entryFee, setEntryFee] = useState("15");
  const [isFreeEntry, setIsFreeEntry] = useState(false);
  const [startTime, setStartTime] = useState("");
  const [ampm, setAmpm] = useState<"AM" | "PM">("PM");
  const [eventDate, setEventDate] = useState("");
  const [theme, setTheme] = useState("DJ Night");

  // File Upload State
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const fetchPerformers = async () => {
      setIsFetching(true);
      try {
        const data = await apiFetch<Performer[]>("/performance/");
        setPerformers(data);
      } catch {
        // empty
      } finally {
        setIsFetching(false);
      }
    };
    fetchPerformers();
  }, []);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      processFile(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleCancelImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleAddImage = () => {
    if (!imageFile) fileInputRef.current?.click();
  };

  const handleEditPerformer = (p: Performer) => {
    setEditingId(p.id);
    setName(p.name);
    const isFree = parseFloat(p.entry_fee) === 0;
    setIsFreeEntry(isFree);
    setEntryFee(isFree ? "15" : String(parseFloat(p.entry_fee)));
    
    // Parse start time (e.g., "08:00 PM")
    const timeParts = (p.start_time || "").split(" ");
    setStartTime(timeParts[0] || "");
    setAmpm((timeParts[1] as "AM" | "PM") || "PM");

    setEventDate(p.date);
    setTheme(p.theme);
    setImageFile(null);
    setImagePreview(p.image);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setName("");
    setEntryFee("15");
    setIsFreeEntry(false);
    setStartTime("");
    setAmpm("PM");
    setEventDate("");
    setTheme("DJ Night");
    handleCancelImage();
  };

  const handleDeletePerformer = async (id: number) => {
    if (!confirm("Delete this performer?")) return;
    try {
      await apiFetch(`/performance/${id}/`, { method: "DELETE" });
      setPerformers((prev) => prev.filter((p) => p.id !== id));
      showToast("Performer deleted.");
      if (editingId === id) {
        handleCancelEdit();
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to delete", "error");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast("Please enter a performer name", "error");
      return;
    }
    setIsLoading(true);
    try {
      const token = getToken();
      const formData = new FormData();
      formData.append("name", name);
      formData.append("entry", "1"); // entry type (1=paid, 2=free)
      formData.append("start_time", `${startTime} ${ampm}`);
      formData.append("date", eventDate);
      formData.append("entry_fee", isFreeEntry ? "0" : entryFee);
      formData.append("theme", theme);
      if (imageFile) formData.append("image", imageFile);

      let url = `${BASE_URL}/performance/`;
      let method = "POST";

      if (editingId) {
        url = `${BASE_URL}/performance/${editingId}/`;
        method = "PUT";
      }

      const response = await fetch(url, {
        method,
        headers: { Authorization: `Token ${token}` },
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(Object.values(errData).flat().join(" | ") || `Error ${response.status}`);
      }

      const returnedPerformer: Performer = await response.json();
      if (editingId) {
        setPerformers((prev) => prev.map((p) => p.id === editingId ? returnedPerformer : p));
        showToast("Performer updated!");
      } else {
        setPerformers((prev) => [returnedPerformer, ...prev]);
        showToast("Performer added!");
      }
      handleCancelEdit();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save performer", "error");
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
            Performers:{" "}
            <span className="font-bold text-zinc-950 font-outfit">
              {isFetching ? "Loading..." : performers.length}
            </span>
          </p>
        </div>
      </div>

      {/* Main Card Content */}
      <div className="bg-white rounded-[2rem] shadow-xl border border-zinc-100/50 p-6 sm:p-10 md:p-12 relative flex-1 flex flex-col justify-between">
        
        <form onSubmit={handleSubmit} className="space-y-8 lg:space-y-12">
          
          {/* Action Header inside Card */}
          <div className="flex justify-start pt-1">
            <button
              type="button"
              onClick={handleCancelEdit}
              className="flex items-center space-x-2 px-5 py-3 border border-brand-purple hover:bg-brand-purple/5 text-brand-purple font-semibold rounded-xl text-sm transition duration-200 cursor-pointer font-outfit"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              <span>Add new performer</span>
            </button>
          </div>

          {/* Grid Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
            
            {/* -------------------- LEFT COLUMN -------------------- */}
            <div className="space-y-6">
              
              {/* Performer Name */}
              <div className="space-y-2">
                <label htmlFor="performerName" className="block text-sm font-semibold text-zinc-950 font-outfit">
                  {editingId ? "Edit Performer Name" : "Performer/s Name"}
                </label>
                <input
                  id="performerName"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter performer name"
                  className="w-full px-5 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit"
                />
              </div>

              {/* Performer Image Uploader */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-zinc-950 font-outfit">
                  Performer/s Image
                </label>
                
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragOver(true);
                  }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`w-full max-w-sm aspect-video sm:aspect-auto sm:h-44 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-6 text-center cursor-pointer transition select-none ${
                    isDragOver
                      ? "border-brand-purple bg-brand-purple/5"
                      : "border-zinc-200 hover:border-brand-purple/40"
                  }`}
                >
                  <input
                    type="file"
                    accept="image/*"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  {imagePreview ? (
                    <div className="relative w-full h-full rounded-lg overflow-hidden animate-scale-in">
                      <Image
                        src={imagePreview}
                        alt="Performer Image Preview"
                        fill
                        className="object-cover"
                        unoptimized={imagePreview.startsWith("https://api.social-monkey.com") || imagePreview.startsWith("data:")}
                      />
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex justify-center text-zinc-400">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <p className="text-zinc-600 font-semibold text-sm font-outfit">
                        Click or drop to upload
                      </p>
                      <p className="text-zinc-400 text-xs font-outfit">
                        Maximum size: 100 MB
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center space-x-6 pl-2">
                  <button
                    type="button"
                    onClick={handleCancelImage}
                    className="text-sm font-semibold text-zinc-500 hover:text-brand-purple transition cursor-pointer font-outfit"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleAddImage}
                    className="px-5 py-2.5 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 font-semibold text-xs rounded-lg transition cursor-pointer font-outfit"
                  >
                    Add Image
                  </button>
                </div>
              </div>

              {/* Entry Fee Section */}
              <div className="space-y-4 pt-2">
                <div className="space-y-2">
                  <label htmlFor="entryFee" className="block text-sm font-semibold text-zinc-950 font-outfit">
                    Entry fee
                  </label>
                  
                  <div className="flex max-w-xs w-full">
                    <div className="px-6 py-3.5 bg-zinc-100 border border-zinc-200 border-r-0 rounded-l-xl text-sm font-semibold text-zinc-700 font-outfit select-none shrink-0">
                      ₹
                    </div>
                    <input
                      id="entryFee"
                      type="number"
                      disabled={isFreeEntry}
                      value={isFreeEntry ? "0" : entryFee}
                      onChange={(e) => setEntryFee(e.target.value)}
                      className="w-full px-5 py-3.5 text-sm font-medium text-zinc-900 bg-white border border-zinc-200 rounded-r-xl focus:outline-hidden focus:border-zinc-300 font-outfit disabled:bg-zinc-50 disabled:text-zinc-400 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Free Entry Checkbox */}
                <div className="flex items-center space-x-2.5 pl-1">
                  <input
                    id="freeEntry"
                    type="checkbox"
                    checked={isFreeEntry}
                    onChange={(e) => setIsFreeEntry(e.target.checked)}
                    className="w-5 h-5 text-brand-purple border-zinc-300 rounded-md focus:ring-brand-purple cursor-pointer accent-brand-purple"
                  />
                  <label htmlFor="freeEntry" className="text-sm font-semibold text-zinc-700 font-outfit cursor-pointer select-none">
                    Free entry
                  </label>
                </div>
              </div>

            </div>

            {/* -------------------- RIGHT COLUMN -------------------- */}
            <div className="space-y-6">
              
              {/* Performance Starts At */}
              <div className="space-y-3.5">
                <label className="block text-sm font-semibold text-zinc-950 font-outfit">
                  Performance starts at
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
                      name="ampm"
                      checked={ampm === "AM"}
                      onChange={() => setAmpm("AM")}
                      className="w-5 h-5 text-brand-purple border-zinc-300 focus:ring-brand-purple cursor-pointer accent-brand-purple"
                    />
                    <span className="text-sm font-semibold text-zinc-700 font-outfit">AM</span>
                  </label>

                  <label className="flex items-center space-x-2.5 cursor-pointer select-none">
                    <input
                      type="radio"
                      name="ampm"
                      checked={ampm === "PM"}
                      onChange={() => setAmpm("PM")}
                      className="w-5 h-5 text-brand-purple border-zinc-300 focus:ring-brand-purple cursor-pointer accent-brand-purple"
                    />
                    <span className="text-sm font-semibold text-zinc-700 font-outfit">PM</span>
                  </label>
                </div>
              </div>

              {/* Event Date with Calendar button styling */}
              <div className="space-y-2">
                <label htmlFor="eventDate" className="block text-sm font-semibold text-zinc-950 font-outfit">
                  Event date
                </label>
                <div className="relative max-w-sm w-full">
                  <input
                    id="eventDate"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full pl-5 pr-12 py-3.5 text-sm text-zinc-700 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit appearance-none"
                  />
                  {/* Calendar SVG Icon */}
                  <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-zinc-400">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5m-9-6h.008v.008H12v-.008zM12 15h.008v.008H12V15zm0 2.25h.008v.008H12v-.008zM9.75 15h.008v.008H9.75V15zm0 2.25h.008v.008H9.75v-.008zM7.5 15h.008v.008H7.5V15zm0 2.25h.008v.008H7.5v-.008zm6.75-4.5h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V15zm0 2.25h.008v.008h-.008v-.008zm2.25-4.5h.008v.008H16.5v-.008zm0 2.25h.008v.008H16.5V15z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Theme Input */}
              <div className="space-y-2">
                <label htmlFor="theme" className="block text-sm font-semibold text-zinc-950 font-outfit">
                  Theme
                </label>
                <input
                  id="theme"
                  type="text"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  placeholder="Enter event theme"
                  className="w-full max-w-sm px-5 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit"
                />
              </div>

            </div>

          </div>

          {/* Submit Row */}
          <div className="flex justify-end items-center space-x-4 pt-12 md:pt-16">
            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-6 py-4 border border-zinc-200 hover:bg-zinc-50 text-zinc-700 font-bold text-sm rounded-xl transition cursor-pointer font-outfit"
              >
                Cancel Edit
              </button>
            )}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full sm:w-auto px-10 py-4 bg-brand-purple hover:bg-brand-purple-hover text-white font-bold text-sm rounded-xl active:scale-98 transition shadow-md cursor-pointer font-outfit disabled:opacity-70"
            >
              {isLoading ? "Saving..." : (editingId ? "Update Performer" : "Done")}
            </button>
          </div>

        </form>

        {/* Existing Performers List */}
        {performers.length > 0 && (
          <div className="mt-8 border-t border-zinc-100 pt-6 space-y-3">
            <h3 className="text-sm font-semibold text-zinc-950 font-outfit">Added Performers ({performers.length})</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {performers.map((p) => (
                <div key={p.id} className="flex items-center justify-between bg-zinc-50 border border-zinc-100 rounded-xl px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-zinc-900 font-outfit">{p.name}</p>
                    <p className="text-xs text-zinc-500 font-outfit">{p.theme} · {p.date} · {p.start_time} · ₹{p.entry_fee}</p>
                  </div>
                  <div className="flex items-center space-x-1.5 ml-3 shrink-0">
                    <button
                      onClick={() => handleEditPerformer(p)}
                      className="p-1.5 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 rounded-lg transition cursor-pointer"
                      aria-label="Edit performer"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDeletePerformer(p.id)}
                      className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                      aria-label="Delete performer"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                      </svg>
                    </button>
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
