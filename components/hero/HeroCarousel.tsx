"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const SLIDES = [
  {
    src: "/banner1.avif",
    headline: "Bộ sưu tập Seoul",
    sub: "Xuân Hè 2025",
    cta: "Mua ngay",
    href: "/products",
  },
  {
    src: "/banner2.avif",
    headline: "Hàng mới về",
    sub: "Mới nhất từ Seoul",
    cta: "Khám phá",
    href: "/products?sort=newest",
  },
  {
    src: "/banner3.avif",
    headline: "Sale",
    sub: "Giảm đến 50% cho các mẫu chọn lọc",
    cta: "Săn sale ngay",
    href: "/sale",
  },
];

export default function HeroCarousel() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setCurrent((p) => (p + 1) % SLIDES.length), 5000);
    return () => clearInterval(id);
  }, []);

  const slide = SLIDES[current];

  return (
    <div className="relative w-full h-[85vh] min-h-[520px] overflow-hidden bg-border">
      {SLIDES.map((s, i) => (
        <Image
          key={s.src}
          src={s.src}
          alt={s.headline}
          fill
          priority={i === 0}
          className={`object-cover transition-opacity duration-1000 ${
            i === current ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/30" />

      {/* Text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-center px-6">
        <p
          key={`sub-${current}`}
          className="text-xs tracking-[0.25em] uppercase text-white/70 mb-4 animate-fade-in"
        >
          {slide.sub}
        </p>
        <h1
          key={`headline-${current}`}
          className="text-5xl sm:text-7xl font-semibold tracking-tight mb-8 animate-fade-in"
        >
          {slide.headline}
        </h1>
        <Link
          href={slide.href}
          className="inline-block border border-white text-white text-xs tracking-[0.2em] uppercase px-8 py-3.5 hover:bg-white hover:text-text transition-colors duration-300"
        >
          {slide.cta}
        </Link>
      </div>

      {/* Dots */}
      <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-2">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            aria-label={`Chuyển đến ảnh ${i + 1}`}
            className={`h-px w-8 transition-all duration-300 ${
              i === current ? "bg-white w-12" : "bg-white/40"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
