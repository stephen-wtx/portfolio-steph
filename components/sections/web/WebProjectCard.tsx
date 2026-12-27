"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap } from "@/lib/animations/gsap";
import type { WebProject } from "@/lib/data/webProjects";

interface WebProjectCardProps {
  project: WebProject;
  className?: string;
}

export function WebProjectCard({
  project,
  className = "",
}: WebProjectCardProps) {
  const imageRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    if (imageRef.current) {
      gsap.to(imageRef.current, {
        scale: 1.03,
        y: -2,
        duration: 0.45,
        ease: "power2.out",
      });
    }
    if (overlayRef.current) {
      gsap.to(overlayRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.35,
        ease: "power2.out",
      });
    }
  };

  const handleMouseLeave = () => {
    if (imageRef.current) {
      gsap.to(imageRef.current, {
        scale: 1,
        y: 0,
        duration: 0.45,
        ease: "power2.out",
      });
    }
    if (overlayRef.current) {
      gsap.to(overlayRef.current, {
        opacity: 0,
        y: 6,
        duration: 0.3,
        ease: "power2.in",
      });
    }
  };

  return (
    <a
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`group relative block w-full cursor-pointer overflow-hidden rounded-xl border border-white/15 bg-black/20 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${className}`}
      aria-label={`${project.title} — ${project.description}`}
    >
      <div
        ref={imageRef}
        className="relative h-full w-full will-change-transform"
      >
        <Image
          src={project.image}
          alt={`${project.title}: ${project.description}`}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover object-center"
        />
      </div>

      {/* Subtle hover overlay with mini description and discreet link cue */}
      <div
        ref={overlayRef}
        className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/30 to-transparent p-4 opacity-0 sm:p-5"
      >
        <div className="flex items-end justify-between gap-3">
          <div>
            <span className="font-display text-sm tracking-wider text-white sm:text-base">
              {project.title}
            </span>
            <p className="mt-1 font-body text-xs leading-snug text-white/85 sm:text-sm">
              {project.description}
            </p>
          </div>
          <span className="shrink-0 font-body text-[10px] tracking-[0.2em] text-white/80">
            VER PROJECTO →
          </span>
        </div>
      </div>
    </a>
  );
}
