"use client";

import { useEffect, useState, type RefObject } from "react";
import { ChevronDown } from "lucide-react";

interface MobileScrollIndicatorProps {
  scrollContainerRef: RefObject<HTMLDivElement | null>;
}

export function MobileScrollIndicator({
  scrollContainerRef,
}: MobileScrollIndicatorProps) {
  const [progress, setProgress] = useState(0);
  const [canScroll, setCanScroll] = useState(false);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const updateScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      const maxScroll = scrollHeight - clientHeight;
      if (maxScroll <= 4) {
        setCanScroll(false);
        setProgress(0);
        return;
      }
      setCanScroll(true);
      setProgress(Math.min(1, Math.max(0, scrollTop / maxScroll)));
    };

    updateScroll();
    el.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });

    return () => {
      el.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, [scrollContainerRef]);

  if (!canScroll) return null;

  const isAtBottom = progress >= 0.85;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed right-2.5 top-1/2 z-30 flex -translate-y-1/2 flex-col items-center gap-2 md:hidden"
    >
      {/* Vertical progress track */}
      <div className="relative h-24 w-1 overflow-hidden rounded-full border border-white/15 bg-white/15 backdrop-blur-sm">
        <div
          className="absolute top-0 left-0 w-full rounded-full bg-white transition-all duration-150 ease-out"
          style={{
            height: "32%",
            transform: `translateY(${progress * 212}%)`,
          }}
        />
      </div>

      {/* Discreet downward cue, hides near bottom */}
      <ChevronDown
        className={`h-3.5 w-3.5 text-white/80 transition-opacity duration-300 ${
          isAtBottom ? "opacity-0" : "opacity-80"
        }`}
        strokeWidth={1.75}
      />
    </div>
  );
}
