"use client";

import React, { useState, useEffect } from "react";
import { apiFetch, getSession, BASE_URL, getToken } from "@/lib/api";

interface GalleryImage {
  id: number;
  url: string;
  image: string;
}

export default function GalleryPage() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [restaurantId, setRestaurantId] = useState<number | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    const { restaurant } = getSession();
    if (restaurant) setRestaurantId(restaurant.id);

    const fetchGallery = async () => {
      setIsFetching(true);
      try {
        const data = await apiFetch<Array<{ id: number; image: string; restaurant: number; uploaded_at: string }>>("/gallery/");
        setImages(data.map((item) => ({ id: item.id, url: item.image, image: item.image })));
      } catch {
        // empty gallery
      } finally {
        setIsFetching(false);
      }
    };
    fetchGallery();
  }, []);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("image/")) {
        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const triggerFileInput = () => fileInputRef.current?.click();

  const handleCancel = () => {
    setSelectedFile(null);
    if (previewUrl) { URL.revokeObjectURL(previewUrl); setPreviewUrl(null); }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAddImage = async () => {
    if (!selectedFile) return;
    setIsUploading(true);
    try {
      const token = getToken();
      const formData = new FormData();
      formData.append("image", selectedFile);
      const response = await fetch(`${BASE_URL}/gallery/`, {
        method: "POST",
        headers: { Authorization: `Token ${token}` },
        body: formData,
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(Object.values(errData).flat().join(" | ") || `Error ${response.status}`);
      }
      const data: { id: number; image: string; restaurant: number; uploaded_at: string } = await response.json();
      setImages((prev) => [...prev, { id: data.id, url: data.image, image: data.image }]);
      showToast("Image uploaded successfully!");
      handleCancel();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteImage = async (id: number) => {
    try {
      await apiFetch(`/gallery/${id}/`, { method: "DELETE" });
      setImages((prev) => prev.filter((img) => img.id !== id));
      showToast("Image removed.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col space-y-6">

      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-500 text-white rounded-2xl shadow-xl text-sm font-semibold font-outfit animate-fade-in">
          {toastMessage}
        </div>
      )}

      {/* Restaurant ID Card */}
      <div className="flex justify-start shrink-0">
        <div className="bg-white rounded-2xl shadow-xs border border-zinc-100 px-6 py-3.5 select-none">
          <p className="text-zinc-500 font-medium font-outfit text-sm">
            Restaurant ID:{" "}
            <span className="font-bold text-zinc-950 font-outfit">{restaurantId ?? "—"}</span>
          </p>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-[2rem] shadow-xl border border-zinc-100/50 p-6 sm:p-10 md:p-12 flex flex-col gap-8">

        {/* Drag-and-Drop Upload Box */}
        <div className="space-y-4">
          <label className="block text-sm font-semibold text-zinc-950 font-outfit">Upload Gallery Images</label>
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={triggerFileInput}
            className={`w-full h-56 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition select-none ${
              isDragActive ? "border-brand-purple bg-brand-purple/5" : "border-zinc-200 hover:border-brand-purple/40"
            }`}
          >
            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrl} alt="Preview" className="h-full w-full object-contain rounded-2xl" />
            ) : (
              <div className="space-y-3 text-center">
                <div className="flex justify-center text-zinc-400">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M18.75 9V6.75A2.25 2.25 0 0016.5 4.5h-13A2.25 2.25 0 001.25 6.75v10.5A2.25 2.25 0 003.5 19.5h13a2.25 2.25 0 002.25-2.25V9z" />
                  </svg>
                </div>
                <p className="text-zinc-600 font-semibold text-sm font-outfit">Click or drag to upload</p>
                <p className="text-zinc-400 text-xs font-outfit">PNG, JPG, WEBP — Max 100 MB</p>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          {previewUrl && (
            <div className="flex items-center space-x-4">
              <button onClick={handleCancel} className="text-sm font-semibold text-zinc-500 hover:text-red-500 transition cursor-pointer font-outfit">
                Cancel
              </button>
              <button
                onClick={handleAddImage}
                disabled={isUploading}
                className="px-6 py-2.5 bg-brand-purple hover:bg-brand-purple-hover text-white font-semibold text-sm rounded-xl transition cursor-pointer font-outfit disabled:opacity-70"
              >
                {isUploading ? "Uploading..." : "Add Image"}
              </button>
            </div>
          )}
        </div>

        {/* Gallery Grid */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-zinc-950 font-outfit">Gallery ({images.length})</h3>
          {isFetching ? (
            <p className="text-sm text-zinc-400 font-outfit">Loading gallery...</p>
          ) : images.length === 0 ? (
            <p className="text-sm text-zinc-400 font-outfit">No images yet. Upload your first one!</p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-3">
              {images.map((img) => (
                <div key={img.id} className="relative group aspect-square rounded-xl overflow-hidden bg-zinc-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt="Gallery" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition duration-200 flex items-center justify-center">
                    <button
                      onClick={() => handleDeleteImage(img.id)}
                      className="opacity-0 group-hover:opacity-100 w-8 h-8 bg-white rounded-full flex items-center justify-center text-red-500 hover:bg-red-50 transition shadow-lg cursor-pointer"
                      aria-label="Delete image"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Save Button */}
        <div className="flex justify-end sm:justify-end">
          <button
            onClick={() => showToast("Gallery saved!")}
            className="w-full sm:w-auto px-10 py-4 bg-brand-purple hover:bg-brand-purple-hover text-white font-bold text-sm rounded-xl transition shadow-md cursor-pointer font-outfit"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
