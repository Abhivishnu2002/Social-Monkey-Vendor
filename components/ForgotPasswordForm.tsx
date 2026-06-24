"use client";

import React, { useState } from "react";

interface ForgotPasswordFormProps {
  onReturnToSignIn: () => void;
  onVerifySuccess: () => void;
}

export default function ForgotPasswordForm({
  onReturnToSignIn,
  onVerifySuccess,
}: ForgotPasswordFormProps) {
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    // Allow only numeric input up to 6 digits
    if (/^\d*$/.test(val) && val.length <= 6) {
      setCode(val);
      setError("");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (code.length !== 6) {
      setError("Please enter a valid 6-digit code");
      return;
    }

    setIsLoading(true);

    // Simulate OTP verification API request
    setTimeout(() => {
      setIsLoading(false);
      setSuccess("Code verified successfully!");
      setTimeout(() => {
        onVerifySuccess();
      }, 1000);
    }, 1500);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-6">
      {error && (
        <div className="p-3 text-sm text-red-600 bg-red-50 rounded-xl border border-red-200">
          {error}
        </div>
      )}

      {success && (
        <div className="p-3 text-sm text-emerald-600 bg-emerald-50 rounded-xl border border-emerald-200">
          {success}
        </div>
      )}

      <div className="text-center space-y-3">
        <p className="text-zinc-600 text-sm font-medium leading-relaxed font-outfit max-w-sm mx-auto">
          We have sent a 6-digit code to your Phone number <span className="font-semibold text-zinc-800 font-outfit">+91 ***** **897</span>
        </p>
        <p className="text-zinc-500 text-xs font-normal font-outfit">
          Enter the code below to reset your password
        </p>
      </div>

      {/* Verification Code Input */}
      <div className="space-y-2">
        <label htmlFor="code" className="block text-sm font-semibold text-zinc-700 font-outfit">
          Enter Code
        </label>
        <input
          id="code"
          type="text"
          value={code}
          onChange={handleInputChange}
          placeholder="6-digit code"
          className="w-full px-5 py-4 text-center tracking-[0.25em] text-lg font-bold text-zinc-900 placeholder:tracking-normal placeholder:font-normal placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl shadow-xs transition duration-200 focus:border-brand-purple focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10 font-outfit"
        />
      </div>

      {/* Actions */}
      <div className="space-y-4">
        {/* Verify Button */}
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
              <span>Verifying...</span>
            </div>
          ) : (
            "Verify code"
          )}
        </button>

        {/* Return to Sign In Link */}
        <div className="text-center">
          <button
            type="button"
            onClick={onReturnToSignIn}
            className="text-sm font-semibold text-zinc-500 hover:text-brand-purple transition duration-200 font-outfit cursor-pointer"
          >
            Return to Sign in
          </button>
        </div>
      </div>
    </form>
  );
}
