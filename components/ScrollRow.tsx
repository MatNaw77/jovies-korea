"use client";
import { useEffect, useRef } from "react";

/**
 * Horizontal swipe row on phones (wraps normally from `sm` up).
 * On mount, scrolls the item marked aria-current="page" into view so the active
 * category is visible even when it is far down the list.
 */
export default function ScrollRow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = ref.current;
    const active = row?.querySelector<HTMLElement>('[aria-current="page"]');
    if (row && active && row.scrollWidth > row.clientWidth) {
      row.scrollLeft = active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2;
    }
  }, []);
  return (
    <div
      ref={ref}
      className={`-mx-4 px-4 flex gap-2 overflow-x-auto scrollbar-hide sm:mx-0 sm:px-0 sm:flex-wrap sm:overflow-visible ${className}`}
    >
      {children}
    </div>
  );
}
