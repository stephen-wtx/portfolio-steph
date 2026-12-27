"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/animations/gsap";
import { WEB_PROJECTS } from "@/lib/data/webProjects";
import { WebProjectCard } from "./WebProjectCard";
import { ProjectPagination } from "@/components/sections/design/ProjectPagination";
import { MobileScrollIndicator } from "@/components/sections/MobileScrollIndicator";

const PROJECTS_PER_PAGE = 3;
const TOTAL_PAGES = Math.ceil(WEB_PROJECTS.length / PROJECTS_PER_PAGE);

export function WebGallery() {
  const [currentPage, setCurrentPage] = useState(0);

  const gridRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const isAnimatingPageRef = useRef(false);

  const startIndex = currentPage * PROJECTS_PER_PAGE;
  const visibleProjects = WEB_PROJECTS.slice(
    startIndex,
    startIndex + PROJECTS_PER_PAGE
  );

  // Stagger entrance
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const cards = Array.from(grid.children);
    gsap.fromTo(
      cards,
      { opacity: 0, y: 18 },
      {
        opacity: 1,
        y: 0,
        duration: 0.45,
        stagger: 0.08,
        ease: "power3.out",
      }
    );
  }, [currentPage]);

  const handlePageChange = (nextPage: number) => {
    if (
      nextPage === currentPage ||
      nextPage < 0 ||
      nextPage >= TOTAL_PAGES ||
      isAnimatingPageRef.current
    ) {
      return;
    }

    const grid = gridRef.current;
    if (!grid) {
      setCurrentPage(nextPage);
      return;
    }

    isAnimatingPageRef.current = true;
    const direction = nextPage > currentPage ? -1 : 1;
    const cards = Array.from(grid.children);

    gsap.to(cards, {
      opacity: 0,
      x: direction * 20,
      duration: 0.25,
      stagger: 0.04,
      ease: "power2.in",
      onComplete: () => {
        setCurrentPage(nextPage);
        isAnimatingPageRef.current = false;
      },
    });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;

    if (Math.abs(diff) > 45) {
      if (diff < 0 && currentPage < TOTAL_PAGES - 1) {
        handlePageChange(currentPage + 1);
      } else if (diff > 0 && currentPage > 0) {
        handlePageChange(currentPage - 1);
      }
    }
  };

  // Asymmetric Pinterest-inspired layout classes per card slot (0, 1, 2)
  const getSlotClasses = (slotIndex: number) => {
    if (slotIndex === 0) {
      return "h-64 sm:h-72 md:col-span-7 md:h-[36vh]";
    }
    if (slotIndex === 1) {
      return "h-64 sm:h-72 md:col-span-5 md:h-[36vh]";
    }
    return "h-64 sm:h-72 md:col-span-12 md:h-[26vh]";
  };

  return (
    <div
      className="relative z-10 flex h-full w-full flex-col items-center justify-center px-5 pt-16 pb-24 sm:px-10 md:px-16"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Editorial Asymmetric Grid (3 projects per page) */}
      <div
        ref={gridRef}
        className="no-scrollbar grid w-full max-w-5xl grid-cols-1 gap-3.5 overflow-y-auto md:grid-cols-12 md:gap-4 md:overflow-visible"
      >
        {visibleProjects.map((project, idx) => (
          <WebProjectCard
            key={project.id}
            project={project}
            className={getSlotClasses(idx)}
          />
        ))}
      </div>

      {/* Mobile vertical scroll indicator */}
      <MobileScrollIndicator scrollContainerRef={gridRef} />

      {/* Dynamic Pagination */}
      <ProjectPagination
        currentPage={currentPage}
        totalPages={TOTAL_PAGES}
        onPageChange={handlePageChange}
      />
    </div>
  );
}
