"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";

interface Slide {
  id: number;
  title: string;
  description: string;
}

const SLIDES: Slide[] = [
  {
    id: 1,
    title: "Manage your restaurant menu in real-time",
    description: "Update items, prices, and availability instantly to keep your customers informed.",
  },
  {
    id: 2,
    title: "Track incoming orders seamlessly",
    description: "Receive notifications, track preparation status, and ensure lightning-fast delivery.",
  },
  {
    id: 3,
    title: "Engage with your local customers",
    description: "Build loyalty, offer exclusive rewards, and attract food lovers in your neighborhood.",
  },
  {
    id: 4,
    title: "Unlock powerful analytics & insights",
    description: "Understand your sales performance, peak hours, and top-selling dishes at a glance.",
  },
];

export default function Carousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  const nextSlide = useCallback(() => {
    setActiveIndex((prevIndex) => (prevIndex + 1) % SLIDES.length);
  }, []);

  useEffect(() => {
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, [nextSlide]);

  return (
    <div className="relative w-full h-full flex flex-col justify-end overflow-hidden rounded-[2.5rem] bg-zinc-950 shadow-2xl group">
      {/* Background Image */}
      <Image
        src="/Onboarding.png"
        alt="Restaurant interior"
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 50vw"
        className="object-cover select-none transition-transform duration-[6000ms] ease-out group-hover:scale-105"
      />

      {/* Dark Overlay for Text Visibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10 transition-opacity duration-300" />

      {/* Dynamic Slide Content */}
      <div className="relative z-10 p-12 md:p-16 text-white w-full">
        <div className="relative h-28 w-full">
          {SLIDES.map((slide, idx) => (
            <div
              key={slide.id}
              className={`absolute bottom-0 left-0 right-0 transition-all duration-700 ease-out transform ${
                idx === activeIndex
                  ? "opacity-100 translate-y-0 pointer-events-auto"
                  : "opacity-0 translate-y-4 pointer-events-none"
              }`}
            >
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-2 leading-tight font-outfit">
                {slide.title}
              </h2>
              <p className="text-zinc-300 text-xs md:text-sm font-light leading-relaxed max-w-md">
                {slide.description}
              </p>
            </div>
          ))}
        </div>

        {/* Carousel Indicators / Navigation Dots */}
        <div className="flex items-center space-x-2 mt-6">
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === activeIndex
                  ? "w-8 bg-white"
                  : "w-2 bg-white/40 hover:bg-white/60"
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
