"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { BASE_URL, saveSession, RestaurantSession } from "@/lib/api";

interface SignUpFormProps {
  onReturnToSignIn: () => void;
  onSignUpSuccess: () => void;
}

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

interface RegisterResponse {
  token: string;
  restaurant: RestaurantSession;
  message?: string;
}

export default function SignUpForm({ onReturnToSignIn, onSignUpSuccess }: SignUpFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [password, setPassword] = useState("");
  const [locationLink, setLocationLink] = useState("");
  const [averageBill, setAverageBill] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [imageName, setImageName] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageName(file.name);
      setImageFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name || !phone || !email || !ownerName || !password || !locationLink || !averageBill || !fullAddress || !cuisine) {
      setError("All fields are required");
      return;
    }

    if (phone.length < 10) {
      setError("Please enter a valid 10-digit phone number");
      return;
    }

    setIsLoading(true);

    try {
      // Build multipart form data (backend expects image as file)
      const formData = new FormData();
      formData.append("name", name);
      formData.append("phone_number", phone);
      formData.append("email", email);
      formData.append("owner_name", ownerName);
      formData.append("password", password);
      formData.append("map_link", locationLink);
      formData.append("average_bill_for_two", averageBill);
      formData.append("location", fullAddress);
      formData.append("food_type", cuisine);
      if (imageFile) {
        formData.append("image", imageFile);
      }

      const response = await fetch(`${BASE_URL}/signup/`, {
        method: "POST",
        body: formData,
        // Do NOT set Content-Type — browser will set multipart/form-data with boundary
      });

      if (!response.ok) {
        const errData = await response.json();
        const messages = Object.entries(errData)
          .map(([key, val]) => {
            if (Array.isArray(val)) return `${key}: ${val.join(", ")}`;
            if (typeof val === "string") return key === "error" ? val : `${key}: ${val}`;
            return `${key}: ${JSON.stringify(val)}`;
          })
          .join(" | ");
        throw new Error(messages || `Error ${response.status}`);
      }

      const data: RegisterResponse = await response.json();

      setSuccess("Restaurant registered successfully! Redirecting...");
      saveSession(data.token, data.restaurant);

      setTimeout(() => {
        onSignUpSuccess();
        router.push("/dashboard");
      }, 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-8">
      {error && (
        <div className="p-4 text-sm text-red-600 bg-red-50 rounded-2xl border border-red-200">
          {error}
        </div>
      )}

      {success && (
        <div className="p-4 text-sm text-emerald-600 bg-emerald-50 rounded-2xl border border-emerald-200">
          {success}
        </div>
      )}

      {/* Grid Layout: 2 Columns on large screens, 1 Column on mobile */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left Column Fields */}
        <div className="space-y-5">
          {/* Name */}
          <div className="space-y-1.5">
            <label htmlFor="name" className="block text-xs font-semibold text-zinc-700 font-outfit">
              Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter name"
              className="w-full px-5 py-3 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit"
            />
          </div>

          {/* Phone number */}
          <div className="space-y-1.5">
            <label htmlFor="phone" className="block text-xs font-semibold text-zinc-700 font-outfit">
              Phone number
            </label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="88888 99999"
              className="w-full px-5 py-3 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit"
            />
          </div>

          {/* Gmail */}
          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-xs font-semibold text-zinc-700 font-outfit">
              Gmail
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full px-5 py-3 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit"
            />
          </div>

          {/* Owner name */}
          <div className="space-y-1.5">
            <label htmlFor="ownerName" className="block text-xs font-semibold text-zinc-700 font-outfit">
              Owner name
            </label>
            <input
              id="ownerName"
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Enter owner name"
              className="w-full px-5 py-3 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit"
            />
          </div>

          {/* Password with Eye Toggle */}
          <div className="space-y-1.5">
            <label htmlFor="signup-password" className="block text-xs font-semibold text-zinc-700 font-outfit">
              Password
            </label>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-5 pr-12 py-3 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-zinc-400 hover:text-zinc-600 transition cursor-pointer"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column Fields */}
        <div className="space-y-5">
          {/* Location of your restaurant */}
          <div className="space-y-1.5">
            <label htmlFor="location" className="block text-xs font-semibold text-zinc-700 font-outfit">
              Location of your restaurant
            </label>
            <input
              id="location"
              type="text"
              value={locationLink}
              onChange={(e) => setLocationLink(e.target.value)}
              placeholder="Paste the google maps link here"
              className="w-full px-5 py-3 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit"
            />
          </div>

          {/* Average bill for two */}
          <div className="space-y-1.5">
            <label htmlFor="averageBill" className="block text-xs font-semibold text-zinc-700 font-outfit">
              Average bill for two
            </label>
            <input
              id="averageBill"
              type="number"
              value={averageBill}
              onChange={(e) => setAverageBill(e.target.value)}
              placeholder="₹ 400"
              className="w-full px-5 py-3 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit"
            />
          </div>

          {/* Full Address of your restaurant */}
          <div className="space-y-1.5">
            <label htmlFor="fullAddress" className="block text-xs font-semibold text-zinc-700 font-outfit">
              Full Address of your restaurant
            </label>
            <input
              id="fullAddress"
              type="text"
              value={fullAddress}
              onChange={(e) => setFullAddress(e.target.value)}
              placeholder="Enter Full Address"
              className="w-full px-5 py-3 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit"
            />
          </div>

          {/* Cuisine/s served dropdown */}
          <div className="space-y-1.5">
            <label htmlFor="cuisine" className="block text-xs font-semibold text-zinc-700 font-outfit">
              Cuisine/s served
            </label>
            <div className="relative">
              <select
                id="cuisine"
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="w-full px-5 py-3 text-sm text-zinc-500 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit appearance-none cursor-pointer"
              >
                <option value="" disabled>Select from the list</option>
                {CUISINES.map((item) => (
                  <option key={item} value={item} className="text-zinc-900">{item}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-zinc-400">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </div>
            </div>
          </div>

          {/* Add a cover image block */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-zinc-700 font-outfit">
              Add a cover image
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
                className="flex items-center space-x-2 px-5 py-2.5 border border-brand-purple hover:bg-brand-purple/5 text-brand-purple font-semibold rounded-xl text-sm transition duration-200 cursor-pointer font-outfit"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Upload</span>
              </button>
              {imageName ? (
                <span className="text-xs text-zinc-500 font-medium truncate max-w-[150px] font-outfit">
                  {imageName}
                </span>
              ) : (
                <span className="text-xs text-zinc-400 font-outfit">
                  No image selected
                </span>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Centered Actions */}
      <div className="pt-4 flex flex-col items-center space-y-4 max-w-xs mx-auto">
        {/* Register Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-4 text-white font-semibold rounded-full bg-brand-purple hover:bg-brand-purple-hover active:scale-98 transition duration-200 cursor-pointer shadow-md flex items-center justify-center font-outfit disabled:opacity-80"
        >
          {isLoading ? (
            <div className="flex items-center space-x-2">
              <svg
                className="animate-spin h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              <span>Registering...</span>
            </div>
          ) : (
            "Register"
          )}
        </button>

        {/* Already have an account? link */}
        <div className="text-center">
          <button
            type="button"
            onClick={onReturnToSignIn}
            className="text-sm font-semibold text-zinc-500 hover:text-brand-purple transition duration-200 font-outfit cursor-pointer"
          >
            Already have an account? Sign in
          </button>
        </div>
      </div>
    </form>
  );
}
