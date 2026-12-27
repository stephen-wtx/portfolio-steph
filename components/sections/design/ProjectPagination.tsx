"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/animations/gsap";

interface ProjectPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function ProjectPagination({
  currentPage,
  totalPages,
  onPageChange,
}: ProjectPaginationProps) {
  const thumbRef = useRef<HTMLDivElement>(null);

  const formattedCurrent = String(currentPage + 1).padStart(2, "0");
  const formattedTotal = String(totalPages).padStart(2, "0");

  useEffect(() => {
    if (!thumbRef.current) return;
    const percentage =
      totalPages > 1 ? (currentPage / (totalPages - 1)) * 100 : 0;

    gsap.to(thumbRef.current, {
      left: `${percentage}%`,
      duration: 0.4,
      ease: "power3.out",
    });
  }, [currentPage, totalPages]);

  return (
    <div className="mt-5 flex flex-col items-center gap-2 sm:mt-6">
      {/* Glassmorphism slider bar */}
      <div className="flex items-center gap-3 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 backdrop-blur-md sm:gap-4 sm:px-4">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 0}
          aria-label="Página anterior"
          className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/10 font-body text-xs text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          ←
        </button>

        <span className="font-body text-[11px] tracking-[0.18em] text-white/90">
          {formattedCurrent}
        </span>

        {/* Progress track */}
        <div
          className="relative h-1 w-24 rounded-full bg-white/20 sm:w-32"
          role="progressbar"
          aria-valuenow={currentPage + 1}
          aria-valuemin={1}
          aria-valuemax={totalPages}
        >
          <div
            ref={thumbRef}
            className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
          />
        </div>

        <span className="font-body text-[11px] tracking-[0.18em] text-white/60">
          {formattedTotal}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages - 1}
          aria-label="Próxima página"
          className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/10 font-body text-xs text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          →
        </button>
      </div>

      <span className="font-body text-[10px] tracking-[0.22em] text-white/60">
        EXPLORE OS PROJECTOS
      </span>
    </div>
  );
}
