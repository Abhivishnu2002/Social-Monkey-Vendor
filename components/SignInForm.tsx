"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, saveSession, RestaurantSession } from "@/lib/api";

interface SignInFormProps {
  onForgotPassword: () => void;
  onSubmitSuccess: () => void;
}

interface LoginResponse {
  token: string;
  role: string;
  restaurant?: RestaurantSession;
  restaurant_id?: number;
  restaurant_name?: string;
  message?: string;
}

export default function SignInForm({ onForgotPassword, onSubmitSuccess }: SignInFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email) {
      setError("Email address is required");
      return;
    }
    if (!password) {
      setError("Password is required");
      return;
    }

    setIsLoading(true);

    try {
      const data = await apiFetch<LoginResponse>("/login/", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      if (data.token && data.restaurant) {
        // Restaurant owner login
        saveSession(data.token, data.restaurant);
        router.push("/dashboard");
      } else if (data.token && data.role) {
        // Staff/manager login — store minimal session data
        const minimalRestaurant: RestaurantSession = {
          id: data.restaurant_id ?? 0,
          name: data.restaurant_name ?? "Restaurant",
          image: "",
          phone_number: "",
          owner_name: "",
          food_type: null,
          average_bill_for_two: null,
          location: "",
          map_link: "",
        };
        saveSession(data.token, minimalRestaurant);
        router.push("/dashboard");
      } else {
        setError("Unexpected response from server. Please try again.");
      }
      onSubmitSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-5">
      {error && (
        <div className="p-3 text-sm text-red-600 bg-red-50 rounded-xl border border-red-200">
          {error}
        </div>
      )}

      {/* Email Field */}
      <div className="space-y-2">
        <label htmlFor="email" className="block text-sm font-semibold text-zinc-700 font-outfit">
          Email
        </label>
        <input
          id="email"
          type="text"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          className="w-full px-5 py-4 text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit"
        />
      </div>

      {/* Password Field */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="block text-sm font-semibold text-zinc-700 font-outfit">
            Password
          </label>
          <button
            type="button"
            onClick={onForgotPassword}
            className="text-xs font-semibold text-zinc-500 hover:text-brand-purple transition duration-200 font-outfit cursor-pointer"
          >
            Forgot password?
          </button>
        </div>
        <div className="relative">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full pl-5 pr-12 py-4 text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-4 flex items-center text-zinc-400 hover:text-zinc-600 transition cursor-pointer"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Sign In Button */}
      <button
        type="submit"
        disabled={isLoading}
        className="relative w-full py-4 text-white font-semibold rounded-full bg-brand-purple hover:bg-brand-purple-hover active:scale-98 transition duration-200 cursor-pointer shadow-md flex items-center justify-center font-outfit disabled:opacity-80"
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
            <span>Signing in...</span>
          </div>
        ) : (
          "Sign in"
        )}
      </button>
    </form>
  );
}
