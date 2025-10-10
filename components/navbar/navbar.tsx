"use client";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Menu, X } from "lucide-react";

const MENU_ITEMS = [
  { label: "New Arrivals" },
  { label: "Categories" },
  { label: "Sale" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const toggleMenu = () => setOpen((prev) => !prev);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "auto";
  }, [open]);

  useEffect(() => setMounted(true), []);

  return (
    <nav className="fixed top-0 left-0 w-full bg-white shadow-md z-50">
      <div className="flex items-center justify-between max-w-7xl mx-auto px-6 lg:px-12 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={toggleMenu}
            className="md:hidden text-gray-800 hover:text-gray-500 cursor-pointer"
            aria-label="Toggle menu"
          >
            {open ? <X size={28} /> : <Menu size={28} />}
          </button>
          <h1 className="text-2xl font-bold tracking-wide">Jovies Korea</h1>
        </div>
        <ul className="hidden md:flex gap-10 text-lg">
          {MENU_ITEMS.map(({ label }) => (
            <li
              key={label}
              className="hover:text-gray-500 cursor-pointer transition-colors duration-200"
            >
              {label}
            </li>
          ))}
        </ul>
      </div>

      {mounted &&
        createPortal(
          <>
            {open && (
              <div
                className="fixed inset-0 bg-black/40 transition-opacity duration-300 cursor-pointer"
                onClick={toggleMenu}
              ></div>
            )}
            <div
              className={`fixed top-0 left-0 h-full w-64 bg-white transform transition-transform duration-300 ease-in-out z-[60] shadow-lg ${
                open ? "translate-x-0" : "-translate-x-full"
              }`}
            >
              <div className="flex justify-between items-center px-6 py-4 border-b">
                <h2 className="text-xl font-semibold">Jovies Korea</h2>
                <button
                  onClick={toggleMenu}
                  aria-label="Close menu"
                  className="cursor-pointer"
                >
                  <X size={24} />
                </button>
              </div>

              <ul className="flex flex-col gap-6 text-lg p-6">
                {MENU_ITEMS.map(({ label }) => (
                  <li
                    key={label}
                    onClick={toggleMenu}
                    className="hover:text-gray-500 cursor-pointer transition-colors duration-200"
                  >
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          </>,
          document.body
        )}
    </nav>
  );
}
