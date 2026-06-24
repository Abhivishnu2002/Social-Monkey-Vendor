"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { apiFetch, getSession, BASE_URL, getToken } from "@/lib/api";

interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: string;
  minimum_wait_time: string;
  image: string | null;
  created_at: string;
}

export default function MenuPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<string[]>([
    "Starters",
    "Main Course",
    "Drinks",
  ]);
  const [categoryInput, setCategoryInput] = useState("");
  const [menuName, setMenuName] = useState("");
  const [description, setDescription] = useState("");
  const [isDescriptionSaved, setIsDescriptionSaved] = useState(false);
  const [waitingTime, setWaitingTime] = useState("15");
  const [price, setPrice] = useState("150");
  const [editingId, setEditingId] = useState<number | null>(null);

  // File Upload State
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [restaurantId, setRestaurantId] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Load menu items on mount
  useEffect(() => {
    const { restaurant } = getSession();
    if (restaurant) setRestaurantId(restaurant.id);

    const fetchMenu = async () => {
      setIsFetching(true);
      try {
        const data = await apiFetch<MenuItem[]>("/menu/");
        setMenuItems(data);
      } catch {
        // silently fail — could be first time
      } finally {
        setIsFetching(false);
      }
    };
    fetchMenu();
  }, []);

  // Category Operations
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (categoryInput.trim()) {
      if (!categories.includes(categoryInput.trim())) {
        setCategories([...categories, categoryInput.trim()]);
      }
      setCategoryInput("");
    }
  };

  const handleRemoveCategory = (catToRemove: string) => {
    setCategories(categories.filter((c) => c !== catToRemove));
  };

  // Image Upload Operations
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

  const handleEditMenuItem = (item: MenuItem) => {
    setEditingId(item.id);
    setMenuName(item.name);
    setDescription(item.description || "");
    setIsDescriptionSaved(!!item.description);
    setWaitingTime(String(parseInt(item.minimum_wait_time) || 15));
    setPrice(String(parseFloat(item.price) || 150));
    setImageFile(null);
    setImagePreview(item.image);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setMenuName("");
    setDescription("");
    setIsDescriptionSaved(false);
    setWaitingTime("15");
    setPrice("150");
    handleCancelImage();
  };

  // Submit — create or update menu item
  const handleSubmit = async () => {
    if (!menuName.trim()) {
      showToast("Please enter a menu item name", "error");
      return;
    }
    if (!price || !waitingTime) {
      showToast("Please fill in price and waiting time", "error");
      return;
    }

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", menuName);
      formData.append("description", description);
      formData.append("price", price);
      formData.append("minimum_wait_time", waitingTime);
      if (imageFile) formData.append("image", imageFile);

      const token = getToken();
      let url = `${BASE_URL}/menu/`;
      let method = "POST";

      if (editingId) {
        url = `${BASE_URL}/menu/${editingId}/`;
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

      const returnedItem: MenuItem = await response.json();
      if (editingId) {
        setMenuItems((prev) => prev.map((m) => m.id === editingId ? returnedItem : m));
        showToast("Menu item updated successfully!");
      } else {
        setMenuItems((prev) => [returnedItem, ...prev]);
        showToast("Menu item added successfully!");
      }

      // Reset form
      handleCancelEdit();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save menu item", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteMenuItem = async (id: number) => {
    if (!confirm("Delete this menu item?")) return;
    try {
      await apiFetch(`/menu/${id}/`, { method: "DELETE" });
      setMenuItems((prev) => prev.filter((m) => m.id !== id));
      showToast("Menu item deleted.");
      if (editingId === id) {
        handleCancelEdit();
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to delete", "error");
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

      {/* Main Form White Panel Card */}
      <div className="bg-white rounded-[2rem] shadow-xl border border-zinc-100/50 p-6 sm:p-10 md:p-12 relative flex-1 flex flex-col justify-between">

        {/* Responsive Grid layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">

          {/* -------------------- LEFT COLUMN -------------------- */}
          <div className="space-y-8">

            {/* Menu Name */}
            <div className="space-y-3">
              <label htmlFor="menuName" className="block text-sm font-semibold text-zinc-950 font-outfit">
                {editingId ? "Edit Menu Item Name" : "Menu Item Name"}
              </label>
              <input
                id="menuName"
                type="text"
                value={menuName}
                onChange={(e) => setMenuName(e.target.value)}
                placeholder="e.g. Paneer Tikka"
                className="w-full px-5 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl focus:outline-hidden focus:border-brand-purple focus:ring-3 focus:ring-brand-purple/10 font-outfit"
              />
            </div>

            {/* Category Section */}
            <div className="space-y-4">
              <label className="block text-sm font-semibold text-zinc-950 font-outfit">
                Add a menu category
              </label>

              <div className="flex max-w-md w-full">
                <input
                  type="text"
                  value={categoryInput}
                  onChange={(e) => setCategoryInput(e.target.value)}
                  placeholder="Desserts"
                  className="flex-1 min-w-0 px-5 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 border-r-0 rounded-l-xl focus:outline-hidden focus:border-zinc-300 font-outfit"
                />
                <button
                  onClick={handleAddCategory}
                  className="px-6 py-3.5 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 font-semibold text-sm rounded-r-xl border border-zinc-200 border-l-0 transition active:scale-98 cursor-pointer font-outfit shrink-0"
                >
                  Add
                </button>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                {categories.map((cat) => (
                  <div
                    key={cat}
                    className="flex items-center space-x-1.5 px-3 py-2 bg-[#8c679a] text-white rounded-lg text-xs font-semibold shadow-xs select-none animate-scale-in"
                  >
                    <span>{cat}</span>
                    <button
                      onClick={() => handleRemoveCategory(cat)}
                      className="p-0.5 rounded-full hover:bg-white/20 transition cursor-pointer"
                      aria-label={`Remove category ${cat}`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Description Section */}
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
                placeholder="Describe the menu item."
                className="w-full px-5 py-4 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-2xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit resize-none"
              />
              <div className="flex justify-end">
                <button
                  onClick={() => setIsDescriptionSaved(true)}
                  disabled={!description.trim() || isDescriptionSaved}
                  className="px-5 py-2.5 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-xs rounded-lg transition cursor-pointer font-outfit"
                >
                  {isDescriptionSaved ? "Description Added" : "Add Description"}
                </button>
              </div>
            </div>

            {/* Image Uploader Section */}
            <div className="space-y-4">
              <label className="block text-sm font-semibold text-zinc-950 font-outfit">
                Menu Image
              </label>

              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`w-full max-w-sm aspect-video sm:aspect-auto sm:h-48 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-6 text-center cursor-pointer transition select-none ${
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
                      alt="Menu Image Preview"
                      fill
                      className="object-cover"
                      unoptimized={imagePreview.startsWith("https://api.social-monkey.com") || imagePreview.startsWith("data:")}
                    />
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex justify-center text-zinc-400">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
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
                  onClick={() => imageFile ? null : fileInputRef.current?.click()}
                  className="px-5 py-2.5 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 font-semibold text-xs rounded-lg transition cursor-pointer font-outfit"
                >
                  {imageFile ? `Selected: ${imageFile.name}` : "Add Image"}
                </button>
              </div>
            </div>

          </div>

          {/* -------------------- RIGHT COLUMN -------------------- */}
          <div className="space-y-6">

            {/* Minimum Waiting Time Section */}
            <div className="space-y-3">
              <label htmlFor="waitingTime" className="block text-sm font-semibold text-zinc-950 font-outfit">
                Minimum Waiting time
              </label>
              <div className="flex max-w-sm w-full">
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

            {/* Price Section */}
            <div className="space-y-3">
              <label htmlFor="price" className="block text-sm font-semibold text-zinc-950 font-outfit">
                Price
              </label>
              <div className="flex max-w-sm w-full">
                <div className="px-6 py-3.5 bg-zinc-100 border border-zinc-200 border-r-0 rounded-l-xl text-sm font-semibold text-zinc-700 font-outfit select-none shrink-0">
                  ₹
                </div>
                <input
                  id="price"
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-5 py-3.5 text-sm font-medium text-zinc-900 bg-white border border-zinc-200 rounded-r-xl focus:outline-hidden focus:border-zinc-300 font-outfit"
                />
              </div>
            </div>

            {/* Existing Menu Items */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-zinc-950 font-outfit">Existing Menu Items</h3>
              {isFetching ? (
                <div className="text-sm text-zinc-400 font-outfit">Loading menu...</div>
              ) : menuItems.length === 0 ? (
                <div className="text-sm text-zinc-400 font-outfit">No menu items yet. Add your first one!</div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1 scrollbar-thin">
                  {menuItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between bg-zinc-50 border border-zinc-100 rounded-xl px-4 py-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-zinc-900 font-outfit truncate">{item.name}</p>
                        <p className="text-xs text-zinc-500 font-outfit">₹{item.price} · {item.minimum_wait_time} min</p>
                      </div>
                      <div className="flex items-center space-x-1.5 ml-3 shrink-0">
                        <button
                          onClick={() => handleEditMenuItem(item)}
                          className="p-1.5 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 rounded-lg transition cursor-pointer"
                          aria-label="Edit menu item"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteMenuItem(item.id)}
                          className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                          aria-label="Delete menu item"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>

        {/* Done / Action submit row at bottom */}
        <div className="flex justify-end items-center space-x-4 pt-12 md:pt-16">
          {editingId && (
            <button
              onClick={handleCancelEdit}
              className="px-6 py-4 border border-zinc-200 hover:bg-zinc-50 text-zinc-700 font-bold text-sm rounded-xl transition cursor-pointer font-outfit"
            >
              Cancel Edit
            </button>
          )}
          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full sm:w-auto px-10 py-4 bg-brand-purple hover:bg-brand-purple-hover text-white font-bold text-sm rounded-xl active:scale-98 transition shadow-md cursor-pointer font-outfit disabled:opacity-70"
          >
            {isLoading ? "Saving..." : (editingId ? "Update Item" : "Done")}
          </button>
        </div>

      </div>

    </div>
  );
}
