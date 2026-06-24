"use client";

import { useState } from "react";
import Image from "next/image";
import Carousel from "@/components/Carousel";
import SignInForm from "@/components/SignInForm";
import ForgotPasswordForm from "@/components/ForgotPasswordForm";
import ResetPasswordForm from "@/components/ResetPasswordForm";
import SignUpForm from "@/components/SignUpForm";

type ViewState = "sign-in" | "forgot-password" | "reset-password" | "sign-up";

export default function Home() {
  const [view, setView] = useState<ViewState>("sign-in");

  const handleSignInSuccess = () => {
    alert("Sign in simulated successfully!");
  };

  const handleVerifySuccess = () => {
    setView("reset-password");
  };

  const handleUpdateSuccess = () => {
    setView("sign-in");
  };

  const handleSignUpSuccess = () => {
    setView("sign-in");
  };

  return (
    <>
      {/* -------------------- SIGN-IN VIEW -------------------- */}
      {view === "sign-in" && (
        <div className="relative min-h-screen w-full flex lg:grid lg:grid-cols-12 bg-white animate-fade-in">
          {/* Mobile Background Image (Only visible on screens < lg) */}
          <div
            className="absolute inset-0 bg-cover bg-center lg:hidden"
            style={{ backgroundImage: "url('/Onboarding.png')" }}
          >
            <div className="absolute inset-0 bg-black/40 backdrop-blur-xs" />
          </div>

          {/* Left Panel: Form & Logo */}
          <div className="relative z-10 w-full col-span-12 lg:col-span-5 xl:col-span-5 flex flex-col justify-between p-8 sm:p-12 md:p-16 lg:p-12 xl:p-20 min-h-screen animate-fade-in-up">
            {/* Logo - Desktop Top-Left */}
            <div className="hidden lg:block mb-8">
              <Image
                src="/logo.png"
                alt="Social Monkey Logo"
                width={140}
                height={48}
                className="object-contain"
                priority
              />
            </div>

            {/* Form Container */}
            <div className="my-auto w-full max-w-md mx-auto flex flex-col justify-center">
              {/* Mobile/Card Card Wrapper (Only styles on screens < lg) */}
              <div className="bg-white/95 backdrop-blur-md rounded-[2.5rem] shadow-2xl p-8 sm:p-10 lg:p-0 lg:bg-transparent lg:backdrop-blur-none lg:shadow-none">
                {/* Logo - Mobile Center inside card */}
                <div className="flex justify-center mb-6 lg:hidden">
                  <Image
                    src="/logo.png"
                    alt="Social Monkey Logo"
                    width={130}
                    height={44}
                    className="object-contain"
                    priority
                  />
                </div>

                <div className="mb-8 text-center lg:text-left">
                  <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 font-outfit mb-2">
                    Log in to your account
                  </h1>
                </div>

                <SignInForm
                  onForgotPassword={() => setView("forgot-password")}
                  onSubmitSuccess={handleSignInSuccess}
                />

                <div className="mt-8 text-center">
                  <p className="text-sm text-zinc-500 font-medium font-outfit">
                    New User?{" "}
                    <button
                      onClick={() => setView("sign-up")}
                      className="text-brand-purple hover:text-brand-purple-hover font-semibold transition duration-200 cursor-pointer"
                    >
                      Register now
                    </button>
                  </p>
                </div>

                <div className="mt-8 text-center text-xs text-zinc-400 font-medium font-outfit">
                  &copy; 2026 Social Monkey Vendor. All rights reserved.
                </div>
              </div>
            </div>

            {/* Bottom Spacer to keep layout balanced on desktop */}
            <div className="hidden lg:block h-12" />
          </div>

          {/* Right Panel: Onboarding Carousel (Only visible on screens >= lg) */}
          <div className="hidden lg:block lg:col-span-7 xl:col-span-7 p-6 h-screen">
            <Carousel />
          </div>
        </div>
      )}

      {/* -------------------- FORGOT-PASSWORD VIEW -------------------- */}
      {view === "forgot-password" && (
        <div
          className="relative min-h-screen w-full flex items-center justify-center px-4 py-12 bg-cover bg-center animate-fade-in"
          style={{ backgroundImage: "url('/Onboarding.png')" }}
        >
          {/* Backdrop overlay */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs z-0" />

          {/* Desktop Logo Badge (Only visible on screens >= lg) */}
          <div className="hidden lg:block absolute top-8 left-8 z-10 animate-fade-in-down">
            <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-lg px-6 py-4 flex items-center justify-center">
              <Image
                src="/logo.png"
                alt="Social Monkey Logo"
                width={120}
                height={40}
                className="object-contain"
                priority
              />
            </div>
          </div>

          {/* Centered Code Verification Card */}
          <div className="relative z-10 w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl p-8 sm:p-10 mx-auto animate-fade-in-up">
            {/* Logo - Mobile Center (Only visible on screens < lg) */}
            <div className="flex justify-center mb-6 lg:hidden">
              <Image
                src="/logo.png"
                alt="Social Monkey Logo"
                width={120}
                height={40}
                className="object-contain"
                priority
              />
            </div>

            <div className="text-center mb-6">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 font-outfit">
                Forgot Password?
              </h1>
            </div>

            <ForgotPasswordForm
              onReturnToSignIn={() => setView("sign-in")}
              onVerifySuccess={handleVerifySuccess}
            />
          </div>
        </div>
      )}

      {/* -------------------- RESET-PASSWORD VIEW -------------------- */}
      {view === "reset-password" && (
        <div
          className="relative min-h-screen w-full flex items-center justify-center px-4 py-12 bg-cover bg-center animate-fade-in"
          style={{ backgroundImage: "url('/Onboarding.png')" }}
        >
          {/* Backdrop overlay */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs z-0" />

          {/* Desktop Logo Badge (Only visible on screens >= lg) */}
          <div className="hidden lg:block absolute top-8 left-8 z-10 animate-fade-in-down">
            <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-lg px-6 py-4 flex items-center justify-center">
              <Image
                src="/logo.png"
                alt="Social Monkey Logo"
                width={120}
                height={40}
                className="object-contain"
                priority
              />
            </div>
          </div>

          {/* Centered Reset Password Card */}
          <div className="relative z-10 w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl p-8 sm:p-10 mx-auto animate-fade-in-up">
            <div className="text-center mb-6">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 font-outfit">
                Reset password
              </h1>
            </div>

            <ResetPasswordForm
              onReturnToSignIn={() => setView("sign-in")}
              onUpdateSuccess={handleUpdateSuccess}
            />
          </div>
        </div>
      )}

      {/* -------------------- SIGN-UP (REGISTER RESTAURANT) VIEW -------------------- */}
      {view === "sign-up" && (
        <div className="relative min-h-screen w-full flex flex-col justify-start bg-[#f5eefc] px-4 py-8 md:py-16 overflow-y-auto animate-fade-in">
          
          {/* Desktop Logo - Top Left */}
          <div className="hidden md:block absolute top-8 left-8 animate-fade-in-down">
            <Image
              src="/logo.png"
              alt="Social Monkey Logo"
              width={140}
              height={48}
              className="object-contain"
              priority
            />
          </div>

          {/* Mobile Logo - Top Center */}
          <div className="flex md:hidden justify-center mb-6 animate-fade-in-down">
            <Image
              src="/logo.png"
              alt="Social Monkey Logo"
              width={130}
              height={44}
              className="object-contain"
              priority
            />
          </div>

          {/* Centered Large Card */}
          <div className="relative z-10 w-full max-w-4xl bg-white rounded-[2.5rem] shadow-2xl p-8 sm:p-10 md:p-16 mx-auto my-auto animate-fade-in-up">
            <div className="text-center mb-10">
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 font-outfit">
                Register your Restaurant
              </h1>
            </div>

            <SignUpForm
              onReturnToSignIn={() => setView("sign-in")}
              onSignUpSuccess={handleSignUpSuccess}
            />
          </div>
        </div>
      )}
    </>
  );
}
