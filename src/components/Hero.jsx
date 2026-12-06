import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// ============================================================================
// KONFIGURASI HERO SCROLL-DRIVEN & CINEMATIC SWIPE-UP
// ============================================================================
export const HERO_CONFIG = {
  // Total tinggi section Hero (210vh = alur scroll pas, cepat, dan tanpa jeda kosong)
  totalHeight: 'h-[210vh]',

  // Keep the full Home composition readable even during fast scroll gestures.
  scrub: 2.8,
  compositionGateProgress: 0.8,

  // Ayunan melayang ikon (idle loop, tidak bergantung scroll)
  floating: {
    yOffset: 8,
    duration: 3.6,
    ease: 'sine.inOut',
  },
};

export default function Hero() {
  const sectionRef = useRef(null);
  const visualsRef = useRef(null);
  const layersContainerRef = useRef(null);
  const bgRef = useRef(null);
  const welcomeRef = useRef(null);
  const portfolioRef = useRef(null);
  const personRef = useRef(null);
  const iconsRef = useRef(null);
  const iconsFloatRef = useRef(null);
  const sweepVeilRef = useRef(null);
  const fadeOverlayRef = useRef(null);
  const returnCoverRef = useRef(null);

  useEffect(() => {
    const isMobile = window.matchMedia('(max-width: 767px)').matches;

    let hasReachedBlack = false;
    let returnCoverActive = false;
    let returnFadeStarted = false;
    let returnFadeTween;
    let autoAboutStarted = false;
    let homeBlackCoverStarted = false;
    let compositionGatePending = false;
    let compositionGatePassed = false;
    let skipAutoAbout = Boolean(
      window.location.hash && window.location.hash.toLowerCase() !== '#home'
    ) || window.scrollY > 2;

    const handleNavigationIntent = (event) => {
      const link = event.target instanceof Element
        ? event.target.closest('a[href^="#"]')
        : null;
      if (!link) return;
      skipAutoAbout = !['#about', '#home'].includes(link.getAttribute('href').toLowerCase());
    };

    document.addEventListener('click', handleNavigationIntent, true);

    const revealHome = () => {
      if (!returnCoverActive || returnFadeStarted) return;
      returnFadeStarted = true;
      returnFadeTween = gsap.to(returnCoverRef.current, {
        opacity: 0,
        duration: 0.45,
        ease: 'power3.out',
        onComplete: () => {
          returnCoverActive = false;
          returnFadeStarted = false;
          hasReachedBlack = false;
          autoAboutStarted = false;
        },
      });
    };

    const clearReturnCover = () => {
      returnFadeTween?.kill();
      gsap.set(returnCoverRef.current, { opacity: 0 });
      returnCoverActive = false;
      returnFadeStarted = false;
      hasReachedBlack = false;
    };

    const handleHeroScrubComplete = (self) => {
      if (
        compositionGatePending
        && self.progress < 0.99
      ) {
        compositionGatePending = false;
        compositionGatePassed = true;
        window.dispatchEvent(new Event('portfolio:home-composition-gate-complete'));
      }

      if (
        homeBlackCoverStarted
        && self.progress >= 0.99
        && !autoAboutStarted
        && !skipAutoAbout
      ) {
        autoAboutStarted = true;
        window.dispatchEvent(new Event('portfolio:home-black-cover'));
        window.dispatchEvent(new Event('portfolio:reveal-about'));
        window.dispatchEvent(new Event('portfolio:scroll-to-about'));
      }
    };

    const ctx = gsap.context(() => {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Jika prefers-reduced-motion aktif: langsung tampilkan komposisi tanpa animasi scroll
      if (prefersReducedMotion) {
        gsap.set(
          [personRef.current, iconsRef.current, welcomeRef.current, portfolioRef.current],
          { opacity: 1, y: 0, scale: 1, filter: 'none' }
        );
        return;
      }

      // 1. Kondisi Awal (Scroll = 0):
      // FOTO ORANG & BACKGROUND LANGSUNG MUNCUL (tidak kosong) sebagai jangkar
      gsap.set(personRef.current, {
        opacity: 1,
        y: isMobile ? 18 : 0,
        scale: isMobile ? 0.82 : 1,
        filter: 'blur(0px)',
      });

      // Elemen yang akan muncul mengikuti scroll: Ikon, Welcome, Portfolio
      gsap.set(iconsRef.current, {
        opacity: 0,
        scale: isMobile ? 0.62 : 0.7,
        y: isMobile ? 30 : 50,
        filter: 'blur(0px)',
      });

      gsap.set(welcomeRef.current, {
        opacity: 0,
        y: isMobile ? -30 : -60,
      });

      gsap.set(portfolioRef.current, {
        opacity: 0,
        scale: isMobile ? 1.05 : 0.95,
        y: isMobile ? 26 : 70,
      });

      // Tirai horizon sweep veil standby di bawah layar
      gsap.set(sweepVeilRef.current, {
        yPercent: 100,
      });

      // 2. Idle floating loop untuk ikon di inner wrapper (tidak mengganggu scroll)
      if (iconsFloatRef.current) {
        gsap.to(iconsFloatRef.current, {
          y: -HERO_CONFIG.floating.yOffset,
          duration: HERO_CONFIG.floating.duration,
          repeat: -1,
          yoyo: true,
          ease: HERO_CONFIG.floating.ease,
        });
      }

      // 3. Timeline Scroll-Driven Utama (0.00 -> 1.00)
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: HERO_CONFIG.scrub,
          onScrubComplete: handleHeroScrubComplete,
          onUpdate: (self) => {
            if (self.direction > 0 && self.progress >= 0.98) {
              hasReachedBlack = true;
            }

            if (
              self.direction > 0
              && self.progress >= HERO_CONFIG.compositionGateProgress
              && !compositionGatePassed
              && !compositionGatePending
              && !skipAutoAbout
            ) {
              compositionGatePending = true;
              window.dispatchEvent(new CustomEvent('portfolio:home-composition-gate', {
                detail: {
                  progress: HERO_CONFIG.compositionGateProgress,
                  scrubSeconds: HERO_CONFIG.scrub,
                },
              }));
            }

            if (
              self.direction > 0
              && self.progress >= 0.999
              && compositionGatePassed
              && !homeBlackCoverStarted
              && !skipAutoAbout
            ) {
              homeBlackCoverStarted = true;
              window.dispatchEvent(new Event('portfolio:home-scroll-lock'));
            }

            if (self.direction < 0 && hasReachedBlack && self.progress < 0.98) {
              if (!returnCoverActive) {
                returnCoverActive = true;
                gsap.set(returnCoverRef.current, { opacity: 1 });
              }

              if (self.progress <= 0.015) revealHome();
            }

            if (self.direction > 0 && returnCoverActive) clearReturnCover();
          },
          onLeave: () => {
            skipAutoAbout = false;
          },
          onLeaveBack: () => {
            revealHome();
            autoAboutStarted = false;
            homeBlackCoverStarted = false;
            compositionGatePending = false;
            compositionGatePassed = false;
            skipAutoAbout = false;
          },
        },
      });

      // Parallax sangat halus pada foto orang sebagai jangkar
      tl.to(
        personRef.current,
        {
          y: isMobile ? 10 : 6,
          scale: isMobile ? 0.84 : 1,
          ease: 'none',
          duration: 0.78,
        },
        0.0
      );

      // --- TAHAP 1 (0.00 -> 0.30): IKON TEKNOLOGI MUNCUL DI SEKITAR ORANG ---
      tl.to(
        iconsRef.current,
        {
          opacity: 1,
          scale: isMobile ? 0.78 : 1,
          y: isMobile ? 8 : 0,
          ease: 'power2.out',
          duration: 0.30,
        },
        0.0
      );

      // --- TAHAP 2 (0.30 -> 0.55): "WELCOME MY" MELUNCUR TURUN DARI ATAS ---
      tl.to(
        welcomeRef.current,
        {
          opacity: 1,
          y: 0,
          ease: 'power2.out',
          duration: isMobile ? 0.18 : 0.25,
        },
        0.30
      );

      // --- TAHAP 3 (0.55 -> 0.78): "PORTFOLIO" MUNCUL DARI BAWAH DI BELAKANG KEPALA ---
      tl.to(
        portfolioRef.current,
        {
          opacity: 1,
          scale: isMobile ? 0.92 : 1.2,
          y: 0,
          ease: 'power2.out',
          duration: isMobile ? 0.18 : 0.23,
        },
        0.55
      );

      // --- TAHAP 4 (0.78 -> 0.85): HOLD JEDA KOMPOSISI LENGKAP ---
      // (Scroll di rentang ini memberi waktu menikmati komposisi penuh)

      // --- TAHAP 5 (0.85 -> 0.98): CINEMATIC PARALLAX SWIPE-UP KE LAYAR HITAM ---
      // A. Luminous Horizon Sweep Veil naik ke atas membawa garis cahaya estetik
      tl.to(
        sweepVeilRef.current,
        {
          yPercent: 0,
          ease: 'power2.inOut',
          duration: 0.13,
        },
        0.85
      );

      // B. Multi-plane Parallax Depth:
      // Ikon melayang naik paling cepat & de-focus
      tl.to(
        iconsRef.current,
        {
          y: isMobile ? -80 : -140,
          scale: isMobile ? 0.7 : 0.88,
          opacity: 0,
          filter: 'blur(8px)',
          ease: 'power2.in',
          duration: 0.11,
        },
        0.85
      );

      // Teks WELCOME MY bergeser naik & memudar
      tl.to(
        welcomeRef.current,
        {
          y: -110,
          opacity: 0,
          ease: 'power2.in',
          duration: 0.10,
        },
        0.86
      );

      // Teks PORTFOLIO bergeser naik & memudar
      tl.to(
        portfolioRef.current,
        {
          y: -90,
          opacity: 0,
          ease: 'power2.in',
          duration: 0.10,
        },
        0.86
      );

      // Person: efek kamera push-in halus sebelum terselimuti kegelapan
      tl.to(
        personRef.current,
        {
          y: isMobile ? -18 : -40,
          scale: isMobile ? 0.9 : 1.04,
          opacity: 0,
          filter: 'blur(4px)',
          ease: 'power2.in',
          duration: 0.12,
        },
        0.86
      );

      // Background bergeser sangat halus
      tl.to(
        bgRef.current,
        {
          y: -30,
          opacity: 0,
          ease: 'power1.in',
          duration: 0.11,
        },
        0.87
      );

      // C. Fade overlay mengunci layar ke hitam pekat (#030712) tepat sebelum transisi memudar ke About
      tl.to(
        fadeOverlayRef.current,
        {
          opacity: 1,
          ease: 'power1.in',
          duration: 0.06,
        },
        0.92
      );
    }, sectionRef.current);

    ScrollTrigger.refresh();

    return () => {
      returnFadeTween?.kill();
      document.removeEventListener('click', handleNavigationIntent, true);
      ctx.revert();
    };
  }, []);

  // Style seragam untuk SEMUA layer agar 100% pas dan tidak ada pergeseran
  const uniformLayerStyle =
    'absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none';

  return (
    <section
      ref={sectionRef}
      id="Home"
      className={`relative w-full ${HERO_CONFIG.totalHeight} bg-[#030712] z-[10]`}
    >
      {/* Sticky Viewport: Menempel di layar selama rentang scroll Home berlangsung */}
      <div
        ref={visualsRef}
        className="sticky top-0 w-full h-screen h-[100svh] overflow-hidden select-none bg-[#030712]"
      >
        {/* Kanvas utama semua layer gambar */}
        <div
          ref={layersContainerRef}
          className="absolute inset-0 w-full h-full flex items-center justify-center overflow-hidden pointer-events-none will-change-transform"
        >
          {/* Layer 0: Background (z-0) - Selalu tampil */}
          <div
            ref={bgRef}
            className="absolute inset-0 w-full h-full will-change-[transform,opacity] z-[0]"
          >
            <picture className="w-full h-full block">
              <source srcSet="/hero/bg.webp" type="image/webp" />
              <img
                src="/hero/bg.png"
                alt="Background"
                className={uniformLayerStyle}
                loading="eager"
                decoding="async"
                draggable={false}
              />
            </picture>
          </div>

          {/* Layer 1: "WELCOME MY" (z-1) - Muncul saat scroll */}
          <div
            ref={welcomeRef}
            className="absolute inset-0 w-full h-full will-change-[transform,opacity] z-[10] md:z-[1]"
          >
            <picture className="hidden md:block w-full h-full">
              <source srcSet="/hero/welcome.webp" type="image/webp" />
              <img
                src="/hero/welcome.png"
                alt="Welcome My"
                className={uniformLayerStyle}
                loading="eager"
                decoding="async"
                draggable={false}
              />
            </picture>
            <span className="hero-title-welcome absolute inset-x-0 top-[12%] px-3 text-center text-[1.8rem] sm:text-[2.3rem] text-white md:hidden">
              WELCOME MY
            </span>
          </div>

          {/* Layer 2: "PORTFOLIO" (z-2) - Muncul saat scroll tepat di belakang kepala orang */}
          <div
            ref={portfolioRef}
            className="absolute inset-0 w-full h-full will-change-[transform,opacity] z-[11] md:z-[2]"
          >
            <picture className="hidden md:block w-full h-full">
              <source srcSet="/hero/portfolio.webp" type="image/webp" />
              <img
                src="/hero/portfolio.png"
                alt="Portfolio"
                className="absolute inset-0 w-full h-full object-contain object-center pointer-events-none select-none"
                loading="eager"
                decoding="async"
                draggable={false}
              />
            </picture>
            <span className="hero-title-portfolio absolute inset-x-0 top-[34%] px-2 text-center text-[2.45rem] sm:text-[3.5rem] text-white whitespace-nowrap md:hidden">
              PORTFOLIO
            </span>
          </div>

          {/* Layer 3: Person (z-3) - LANGSUNG TAMPIL SEJAK AWAL (tidak kosong) */}
          <div
            ref={personRef}
            className="absolute inset-0 w-full h-full will-change-[transform,opacity,filter] z-[3] md:z-[3]"
          >
            <picture className="w-full h-full block">
              <source srcSet="/hero/person.webp" type="image/webp" />
              <img
                src="/hero/person.png"
                alt="Annas Ridho Sadila"
                className={uniformLayerStyle}
                loading="eager"
                decoding="async"
                draggable={false}
              />
            </picture>
          </div>

          {/* Layer 4: Icons (z-4) - Muncul saat scroll melayang di sekitar orang */}
          <div
            ref={iconsRef}
            className="absolute inset-0 w-full h-full will-change-[transform,opacity,filter] z-[4]"
          >
            {/* Inner wrapper khusus untuk animasi melayang independen (loop) */}
            <div ref={iconsFloatRef} className="w-full h-full will-change-transform">
              <picture className="w-full h-full block">
                <source srcSet="/hero/icons.webp" type="image/webp" />
                <img
                  src="/hero/icons.png"
                  alt="Technology Icons"
                  className={uniformLayerStyle}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                />
              </picture>
            </div>
          </div>
        </div>

        {/* Luminous Horizon Sweep Veil: Tirai estetik dengan garis aksen cahaya neon yang menyapu ke atas */}
        <div
          ref={sweepVeilRef}
          className="absolute inset-0 w-full h-full pointer-events-none z-[15] will-change-transform"
        >
          {/* Garis batas cahaya tipis presisi tinggi (luminous horizon) */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#38bdf8]/80 via-[#2c67ed] to-transparent shadow-[0_0_20px_rgba(56,189,248,0.7),0_0_8px_rgba(44,103,237,0.8)]" />
          {/* Haze gradasi lembut di bawah garis cahaya */}
          <div className="absolute top-0 left-0 right-0 h-48 bg-gradient-to-b from-[#2c67ed]/15 via-[#030712]/80 to-[#030712]" />
          {/* Badan solid gelap obsidian */}
          <div className="absolute top-48 inset-x-0 bottom-0 bg-[#030712]" />
        </div>

        {/* Overlay hitam penutup total menuju section About */}
        <div
          ref={fadeOverlayRef}
          className="absolute inset-0 bg-[#030712] pointer-events-none z-[20] opacity-0 will-change-opacity"
        />
        <div
          ref={returnCoverRef}
          aria-hidden="true"
          className="absolute inset-0 bg-[#030712] pointer-events-none z-[21] opacity-0 will-change-opacity"
        />
      </div>
    </section>
  );
}
