"use client";

import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { gsap } from "@/lib/animations/gsap";
import type { DesignProject } from "@/lib/data/designProjects";

interface ProjectViewerProps {
  project: DesignProject | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function ProjectViewer({
  project,
  onClose,
  onPrev,
  onNext,
}: ProjectViewerProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const slideDirectionRef = useRef<1 | -1 | 0>(0);
  const isAnimatingRef = useRef(false);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const isHorizontalDragRef = useRef(false);

  // Lock body scroll while viewer is open
  useEffect(() => {
    if (!project) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [project]);

  // Backdrop entrance on initial open
  useEffect(() => {
    if (!project || !backdropRef.current) return;

    gsap.fromTo(
      backdropRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.28, ease: "power2.out" }
    );
  }, [Boolean(project)]); // eslint-disable-line react-hooks/exhaustive-deps

  // Directional entrance when project changes
  useEffect(() => {
    if (!project || !contentRef.current) return;

    const dir = slideDirectionRef.current;
    slideDirectionRef.current = 0;

    if (dir === 0) {
      gsap.fromTo(
        contentRef.current,
        { opacity: 0, scale: 0.97, x: 0 },
        {
          opacity: 1,
          scale: 1,
          x: 0,
          duration: 0.32,
          ease: "power3.out",
          onComplete: () => {
            isAnimatingRef.current = false;
          },
        }
      );
    } else {
      // dir === 1 (next / swipe left): enter from right (+72)
      // dir === -1 (prev / swipe right): enter from left (-72)
      gsap.fromTo(
        contentRef.current,
        { opacity: 0, x: dir * 72 },
        {
          opacity: 1,
          x: 0,
          duration: 0.32,
          ease: "power3.out",
          onComplete: () => {
            isAnimatingRef.current = false;
          },
        }
      );
    }
  }, [project]);

  const navigateWithDirection = useCallback(
    (dir: 1 | -1) => {
      if (isAnimatingRef.current || !contentRef.current) return;
      isAnimatingRef.current = true;
      slideDirectionRef.current = dir;

      gsap.to(contentRef.current, {
        opacity: 0,
        x: dir * -72,
        duration: 0.22,
        ease: "power2.in",
        onComplete: () => {
          if (dir === 1) {
            onNext();
          } else {
            onPrev();
          }
        },
      });
    },
    [onNext, onPrev]
  );

  // Keyboard navigation
  useEffect(() => {
    if (!project) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") navigateWithDirection(-1);
      if (e.key === "ArrowRight") navigateWithDirection(1);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [project, onClose, navigateWithDirection]);

  // Pointer / Touch drag handlers
  const handlePointerDown = (e: React.PointerEvent) => {
    if (isAnimatingRef.current) return;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    isHorizontalDragRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragStartRef.current || !contentRef.current || isAnimatingRef.current) {
      return;
    }

    const deltaX = e.clientX - dragStartRef.current.x;
    const deltaY = e.clientY - dragStartRef.current.y;

    if (!isHorizontalDragRef.current) {
      if (Math.abs(deltaX) > 10 && Math.abs(deltaX) > Math.abs(deltaY)) {
        isHorizontalDragRef.current = true;
      } else if (Math.abs(deltaY) > 10) {
        dragStartRef.current = null;
        return;
      }
    }

    if (isHorizontalDragRef.current) {
      gsap.set(contentRef.current, {
        x: deltaX * 0.45,
        opacity: 1 - Math.min(0.35, Math.abs(deltaX) / 500),
      });
    }
  };

  const handlePointerEnd = (e: React.PointerEvent) => {
    if (!dragStartRef.current || !contentRef.current) return;

    const deltaX = e.clientX - dragStartRef.current.x;
    const wasHorizontal = isHorizontalDragRef.current;

    dragStartRef.current = null;
    isHorizontalDragRef.current = false;

    if (!wasHorizontal) return;

    if (deltaX < -50) {
      navigateWithDirection(1);
    } else if (deltaX > 50) {
      navigateWithDirection(-1);
    } else {
      gsap.to(contentRef.current, {
        x: 0,
        opacity: 1,
        duration: 0.25,
        ease: "power2.out",
      });
    }
  };

  if (!project || typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md sm:p-8"
    >
      {/* Close button — isolated in viewer top-right */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        aria-label="Fechar visualizador"
        className="absolute top-6 right-6 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 font-body text-lg text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 sm:top-8 sm:right-8"
      >
        ×
      </button>

      {/* Previous button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          navigateWithDirection(-1);
        }}
        aria-label="Projecto anterior"
        className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 font-body text-base text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 sm:left-6"
      >
        ←
      </button>

      {/* Next button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          navigateWithDirection(1);
        }}
        aria-label="Próximo projecto"
        className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 font-body text-base text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 sm:right-6"
      >
        →
      </button>

      {/* Expanded image with directional slide & drag */}
      <div
        ref={contentRef}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className="relative flex max-h-[88vh] w-full max-w-5xl touch-pan-y items-center justify-center will-change-transform"
      >
        <div className="relative h-[78vh] w-full sm:h-[82vh]">
          <Image
            src={project.image}
            alt={project.title}
            fill
            sizes="90vw"
            className="pointer-events-none object-contain select-none"
            priority
          />
        </div>
      </div>
    </div>,
    document.body
  );
}
