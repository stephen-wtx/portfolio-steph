"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/animations/gsap";
import {
  DESIGN_PROJECTS,
  type DesignProject,
} from "@/lib/data/designProjects";
import { DesignProjectCard } from "./DesignProjectCard";
import { ProjectPagination } from "./ProjectPagination";
import { ProjectViewer } from "./ProjectViewer";
import { MobileScrollIndicator } from "@/components/sections/MobileScrollIndicator";

const PROJECTS_PER_PAGE = 3;
const TOTAL_PAGES = Math.ceil(DESIGN_PROJECTS.length / PROJECTS_PER_PAGE);

export function DesignGallery() {
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedProject, setSelectedProject] = useState<DesignProject | null>(
    null
  );

  const gridRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const isAnimatingPageRef = useRef(false);

  const startIndex = currentPage * PROJECTS_PER_PAGE;
  const visibleProjects = DESIGN_PROJECTS.slice(
    startIndex,
    startIndex + PROJECTS_PER_PAGE
  );

  // Initial stagger entrance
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

  const handlePrevProject = () => {
    if (!selectedProject) return;
    const currentIdx = DESIGN_PROJECTS.findIndex(
      (p) => p.id === selectedProject.id
    );
    const prevIdx =
      (currentIdx - 1 + DESIGN_PROJECTS.length) % DESIGN_PROJECTS.length;
    setSelectedProject(DESIGN_PROJECTS[prevIdx]);
  };

  const handleNextProject = () => {
    if (!selectedProject) return;
    const currentIdx = DESIGN_PROJECTS.findIndex(
      (p) => p.id === selectedProject.id
    );
    const nextIdx = (currentIdx + 1) % DESIGN_PROJECTS.length;
    setSelectedProject(DESIGN_PROJECTS[nextIdx]);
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
          <DesignProjectCard
            key={project.id}
            project={project}
            className={getSlotClasses(idx)}
            onSelect={setSelectedProject}
          />
        ))}
      </div>

      {/* Mobile vertical scroll indicator */}
      <MobileScrollIndicator scrollContainerRef={gridRef} />

      {/* 3/3 Pagination */}
      <ProjectPagination
        currentPage={currentPage}
        totalPages={TOTAL_PAGES}
        onPageChange={handlePageChange}
      />

      {/* Fullscreen Project Viewer */}
      <ProjectViewer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onPrev={handlePrevProject}
        onNext={handleNextProject}
      />
    </div>
  );
}
