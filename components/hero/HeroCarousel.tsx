"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const TEXTS = [
  { headline: "Bộ sưu tập Seoul", sub: "A little Seoul in your everyday", cta: "Mua ngay", href: "/products" },
  { headline: "Hàng mới về", sub: "Order Hàn Quốc · Hà Nội / Seoul", cta: "Khám phá", href: "/products?sort=newest" },
  { headline: "Sale", sub: "Giá tốt cho các mẫu chọn lọc", cta: "Săn sale ngay", href: "/sale" },
];

const GRID_COLS: Record<number, string> = { 1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4" };

/**
 * Phones/tablets: one portrait photo at a time, cross-fading.
 * Desktop: the shop photos are portrait, so up to four are shown side by side
 * instead of cropping one of them into a wide strip.
 */
export default function HeroCarousel({ images }: { images: string[] }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (images.length < 2) return;
    const id = setInterval(() => setCurrent((p) => (p + 1) % images.length), 5000);
    return () => clearInterval(id);
  }, [images.length]);

  const slide = TEXTS[current % TEXTS.length];
  const desktop = images.slice(0, 4);

  return (
    <div className="relative w-full h-[70svh] min-h-[440px] lg:h-[82vh] lg:min-h-[560px] overflow-hidden bg-border">
      {/* Phones: cross-fading single photo */}
      <div className="absolute inset-0 lg:hidden">
        {images.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt={i === 0 ? "Jovies Korea – quần áo Hàn Quốc" : ""}
            fill
            sizes="100vw"
            quality={90}
            priority={i === 0}
            className={`object-cover object-[center_25%] transition-opacity duration-1000 ${
              i === current ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
      </div>

      {/* Desktop: editorial panels */}
      <div className={`absolute inset-0 hidden lg:grid gap-px bg-surface ${GRID_COLS[desktop.length] ?? "lg:grid-cols-4"}`}>
        {desktop.map((src, i) => (
          <div key={src} className="relative overflow-hidden">
            <Image
              src={src}
              alt={i === 0 ? "Jovies Korea – quần áo Hàn Quốc" : ""}
              fill
              sizes={`${Math.round(100 / desktop.length)}vw`}
              quality={90}
              priority
              className="object-cover object-[center_25%]"
            />
          </div>
        ))}
      </div>

      {/* Bottom gradient keeps the text readable without hiding the photos' own captions */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/65 via-black/25 to-transparent" />

      {/* Text */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center text-white text-center px-6 pb-12 sm:pb-14">
        <p key={`sub-${current}`} className="text-[11px] sm:text-xs tracking-[0.25em] uppercase text-white/80 mb-2 sm:mb-3 animate-fade-in">
          {slide.sub}
        </p>
        <p key={`headline-${current}`} className="text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight mb-5 sm:mb-6 animate-fade-in">
          {slide.headline}
        </p>
        <Link
          href={slide.href}
          className="inline-block border border-white text-white text-xs tracking-[0.2em] uppercase px-8 py-3 hover:bg-white hover:text-text transition-colors duration-300"
        >
          {slide.cta}
        </Link>
      </div>

      {/* Dots (phones only: on desktop every photo is visible at once) */}
      {images.length > 1 && (
        <div className="absolute bottom-5 left-0 right-0 flex justify-center gap-2 lg:hidden">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              aria-label={`Chuyển đến ảnh ${i + 1}`}
              className={`h-px transition-all duration-300 ${i === current ? "bg-white w-12" : "bg-white/40 w-8"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
