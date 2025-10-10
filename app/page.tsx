"use client";
import { useEffect, useState } from "react";

const images = [
  "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=1600&q=80",
];

export default function App() {
  const [current, setCurrent] = useState(0);

  // Carousel autoplay
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="font-sans text-gray-900">
      <div className="relative w-full h-[700px] overflow-hidden">
        {images.map((img, i) => (
          <img
            key={i}
            src={img}
            alt={`Banner ${i}`}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
              i === current ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white">
          <h2 className="text-4xl md:text-6xl font-semibold mb-4 text-center">
            Discover Korean Fashion
          </h2>
          <p className="text-lg md:text-xl">
            Trendy. Minimal. Authentic Seoul Style.
          </p>
        </div>
      </div>

      {/* New Arrivals */}
      <section className="px-8 py-16 bg-gray-50">
        <h3 className="text-3xl font-semibold mb-10 text-center">
          New Arrivals
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="bg-white shadow-md rounded-2xl overflow-hidden hover:scale-[1.02] transition-transform"
            >
              <img
                src={`https://source.unsplash.com/400x500/?korean,fashion,clothes&sig=${i}`}
                alt="Product"
                className="w-full h-72 object-cover"
              />
              <div className="p-4 flex flex-col items-center">
                <p className="font-semibold">Seoul Street Tee</p>
                <p className="text-gray-500">$39.99</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white text-center py-10 px-6 border-t">
        <p className="text-lg font-medium mb-4">About K-Style</p>
        <p className="text-gray-600 max-w-2xl mx-auto">
          <strong>K-Style Clothing</strong> brings you the latest trends
          straight from Seoul. Discover minimalist streetwear, oversized fits,
          and bold fashion inspired by the vibrant streets of South Korea. Every
          piece is handpicked for quality, comfort, and authentic Korean style.
        </p>
        <p className="text-gray-400 text-sm mt-8">
          © {new Date().getFullYear()} K-Style Clothing. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
