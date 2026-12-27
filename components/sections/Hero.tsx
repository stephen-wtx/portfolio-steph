"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Home,Mail, Phone } from "lucide-react";
import { gsap } from "@/lib/animations/gsap";
import { DesignGallery } from "@/components/sections/design/DesignGallery";
import { WebGallery } from "@/components/sections/web/WebGallery";

type HeroMode = "hero" | "design" | "web";

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const roleRef = useRef<HTMLParagraphElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const navWrapperRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const dropdownContainerRef = useRef<HTMLDivElement>(null);
  const doorRef = useRef<HTMLDivElement>(null);
  const isTransitioningRef = useRef(false);

  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<HeroMode>("hero");

  // 1. Sequential entrance & subtle background zoom (runs when returning to hero)
  useEffect(() => {
    if (mode !== "hero") return;

    const ctx = gsap.context(() => {
      if (bgRef.current) {
        gsap.fromTo(
          bgRef.current,
          { scale: 1 },
          {
            scale: 1.03,
            duration: 18,
            ease: "none",
            repeat: -1,
            yoyo: true,
          }
        );
      }

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      // 01 — Name: Word by Word (PATRICK -> MINAYO)
      const words = wordRefs.current.filter(Boolean);
      if (words.length > 0) {
        tl.fromTo(
          words,
          { y: 36, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9, stagger: 0.18 }
        );
      }

      // 02 — Role: Subtle entrance
      if (roleRef.current) {
        tl.fromTo(
          roleRef.current,
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7 },
          "-=0.4"
        );
      }

      // 03 — Description: Line Reveal via clip-path + translateY (preserves natural width)
      if (descRef.current) {
        tl.fromTo(
          descRef.current,
          {
            clipPath: "inset(0% 0% 100% 0%)",
            y: 20,
            opacity: 0,
          },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            y: 0,
            opacity: 1,
            duration: 0.85,
          },
          "-=0.35"
        );
      }

      // 04 — Navigation: Smooth entrance
      if (navWrapperRef.current) {
        tl.fromTo(
          navWrapperRef.current,
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7 },
          "-=0.3"
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [mode]);

  // 2. Dropdown upward GSAP animation
  useEffect(() => {
    const panel = dropdownRef.current;
    if (!panel) return;

    gsap.killTweensOf(panel);

    if (isOpen) {
      gsap.set(panel, { display: "block" });
      gsap.fromTo(
        panel,
        { opacity: 0, y: 8, scaleY: 0.92 },
        {
          opacity: 1,
          y: 0,
          scaleY: 1,
          duration: 0.3,
          ease: "power3.out",
          transformOrigin: "bottom center",
        }
      );
    } else {
      gsap.to(panel, {
        opacity: 0,
        y: 8,
        scaleY: 0.92,
        duration: 0.22,
        ease: "power2.in",
        transformOrigin: "bottom center",
        onComplete: () => {
          gsap.set(panel, { display: "none" });
        },
      });
    }
  }, [isOpen]);

  // 3. Close dropdown on Escape or outside click
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (
        dropdownContainerRef.current &&
        !dropdownContainerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen]);

  // 4. Door transition (Right -> Left) between HOME, DESIGN, and WEB
  const transitionToMode = (nextMode: HeroMode) => {
    setIsOpen(false);

    if (mode === nextMode || isTransitioningRef.current) return;

    const door = doorRef.current;
    if (!door) {
      setMode(nextMode);
      return;
    }

    isTransitioningRef.current = true;

    const tl = gsap.timeline({
      onComplete: () => {
        isTransitioningRef.current = false;
      },
    });

    tl.set(door, { display: "block", xPercent: 100 })
      .to(door, {
        xPercent: 0,
        duration: 0.55,
        ease: "power3.inOut",
      })
      .call(() => {
        setMode(nextMode);
      })
      .to(door, {
        xPercent: -100,
        duration: 0.55,
        ease: "power3.inOut",
        delay: 0.08,
      })
      .set(door, { display: "none" });
  };

  const isProjectsActive = mode === "design" || mode === "web";

  return (
    <section
      ref={sectionRef}
      className="relative h-[100svh] w-full overflow-hidden select-none"
      aria-label="Introdução"
    >
      {/* Background: HERO image or DESIGN/WEB video */}
      <div
        ref={bgRef}
        className="absolute inset-0 will-change-transform"
        aria-hidden="true"
      >
        {mode === "hero" && (
          <Image
            src="/images/hero.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        )}

        {mode === "design" && (
          <video
            key="design-video"
            src="/videos/design.webm"
            autoPlay
            muted
            loop
            playsInline
            className="h-full w-full object-cover object-center"
          />
        )}

        {mode === "web" && (
          <video
            key="web-video"
            src="/videos/web.webm"
            autoPlay
            muted
            loop
            playsInline
            className="h-full w-full object-cover object-center"
          />
        )}
      </div>

      {/* HOME state: Editorial content positioned in the upper blue sky area */}
      {mode === "hero" && (
        <div className="relative z-10 flex h-full w-full flex-col items-center justify-start px-6 pt-14 text-center sm:px-10 sm:pt-8 md:px-16 md:pt-6 lg:pt-6">
          {/* Name container: unrestricted width, clear vertical breathing */}
          <div className="w-fit max-w-none">
            <h1 className="flex flex-col items-center gap-2 font-display text-6xl leading-[0.94] text-white sm:gap-2 sm:text-6xl md:text-[4.75rem] lg:text-[5.75rem] xl:text-[6.25rem]">
              <span
                ref={(el) => {
                  wordRefs.current[0] = el;
                }}
                className="block opacity-0"
              >
                STEFEEN
              </span>
              <span
                ref={(el) => {
                  wordRefs.current[1] = el;
                }}
                className="block opacity-0"
              >
                EUGÉNIO
              </span>
            </h1>
          </div>

          {/* Role container */}
          <div className="mt-4 sm:mt-3">
            <p
              ref={roleRef}
              className="text-center font-body text-sm font-light tracking-wide text-white/90 opacity-0 sm:text-sm md:text-base md:whitespace-nowrap"
            >
              Designer Grafico | Desenvolvedor web
            </p>
          </div>

          {/* Description container: centered, compact width in blue sky */}
          <div className="mx-auto mt-3.5 w-[min(100%,540px)] sm:mt-3">
            <p
              ref={descRef}
              className="text-center font-body text-sm leading-relaxed text-white/85 opacity-0 sm:text-sm"
            >
              Gosto de criar ideias funcionais e visualmente impactantes,
              <br />e projetos que não são apenas bonitos, mas que também fazem a
              diferença.
            </p>
          </div>
        </div>
      )}

      {/* DESIGN state: Editorial 3/3 Gallery */}
      {mode === "design" && <DesignGallery />}

      {/* WEB state: Editorial 3/3 Gallery */}
      {mode === "web" && <WebGallery />}

      {/* Top contacts & INÍCIO: left in hero, right in design/web */}
<div
        aria-label="Contactos directos"
        className="absolute top-6 left-6 z-30 flex items-center gap-2 sm:top-10 sm:left-10"
      >
        <a
          href="https://wa.me/258850244716"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp 850244716"
          title="WhatsApp: 850244716"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
        <a
          href="mailto:stefeeneugenio@gmail.com"
          aria-label="Email stefeeneugenio@gmail.com"
          title="Email: stefeeneugenio@gmail.com"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      {/* DESIGN / WEB: INÍCIO button no canto superior direito */}
      {mode !== "hero" && (
        <div className="absolute top-6 right-6 z-30 sm:top-10 sm:right-10">
          <button
            type="button"
            onClick={() => transitionToMode("hero")}
            aria-label="Início"
            title="Início"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Persistent PROJECTOS navigation (with upward dropdown) */}
      <nav
        ref={dropdownContainerRef}
        aria-label="Navegação principal"
        className="absolute bottom-6 left-1/2 z-20 -translate-x-1/2 sm:bottom-8"
      >
        <div ref={navWrapperRef} className="relative">
          <div
            id="hero-projects-menu"
            ref={dropdownRef}
            role="menu"
            aria-label="Categorias de projectos"
            className="absolute bottom-full left-1/2 mb-2.5 hidden w-36 -translate-x-1/2 overflow-hidden rounded-2xl border border-white/25 bg-white/15 backdrop-blur-md"
          >
            <div className="flex flex-col py-1.5">
              <button
                type="button"
                role="menuitem"
                onClick={() => transitionToMode("design")}
                className="w-full px-4 py-2 text-center font-body text-xs tracking-[0.2em] text-white transition-colors hover:bg-white/15 focus-visible:bg-white/15 focus-visible:outline-none"
              >
                DESIGN
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => transitionToMode("web")}
                className="w-full px-4 py-2 text-center font-body text-xs tracking-[0.2em] text-white transition-colors hover:bg-white/15 focus-visible:bg-white/15 focus-visible:outline-none"
              >
                WEB
              </button>
            </div>
          </div>

          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls="hero-projects-menu"
            aria-current={isProjectsActive ? "page" : undefined}
            onClick={() => setIsOpen((prev) => !prev)}
            className={`rounded-full border px-4 py-1.5 font-body text-[10px] tracking-[0.2em] text-white backdrop-blur-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
              isProjectsActive
                ? "border-white/50 bg-white/25"
                : "border-white/25 bg-white/15 hover:bg-white/25"
            }`}
          >
            PROJECTOS
          </button>
        </div>
      </nav>

      {/* Door transition overlay (Right -> Left) */}
      <div
        ref={doorRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 hidden bg-neutral-950 will-change-transform"
      />
    </section>
  );
}