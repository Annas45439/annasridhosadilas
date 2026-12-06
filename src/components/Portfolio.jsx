import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Code2,
  FileCheck2,
  Trophy,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ExternalLink,
  Eye,
  X
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export default function Portfolio({ activeTab = 0, onTabChange }) {
  const [currentTab, setCurrentTab] = useState(activeTab);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const carouselRef = useRef(null);

  const transitionRef = useRef(null);
  const textRef = useRef(null);
  const letterFRef = useRef(null);
  const whiteCoverRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    setCurrentTab(activeTab);
  }, [activeTab]);

  const handleTabClick = (index) => {
    setCurrentTab(index);
    onTabChange?.(index);
    if (carouselRef.current) {
      carouselRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  // Close lightbox on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedCertificate(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Scroll carousel left / right
  const scrollCarousel = (direction) => {
    if (!carouselRef.current) return;
    const scrollAmount = 360;
    carouselRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth'
    });
  };

  // GSAP ScrollTrigger Pinned Deep Zoom:
  // The typography aims ("membidik") directly into the letter 'F' (Images 1 - 8)
  // until the letter 'F' completely fills 100% of the screen with solid white,
  // and ONLY THEN reveals the portfolio showcase content (Image 9).
  useEffect(() => {
    let cancelled = false;
    let ctx;

    document.fonts.ready.then(() => {
      if (cancelled) return;

      ctx = gsap.context(() => {
      // Aim at the center of the vertical stem of letter 'F'.
      const getAimTarget = () => {
        if (!textRef.current || !letterFRef.current) {
          return { originX: '54%', originY: '36%', deltaX: 0, deltaY: 0 };
        }
        gsap.set(textRef.current, { clearProps: 'transform' });

        const textRect = textRef.current.getBoundingClientRect();
        const fRect = letterFRef.current.getBoundingClientRect();

        // Keep the zoom centered on the upright stroke, away from the top bar.
        const originX = (fRect.left - textRect.left) + fRect.width * 0.16;
        const originY = (fRect.top - textRect.top) + fRect.height * 0.65;

        // Current screen position of the letter 'F' target point
        const screenF_X = fRect.left + fRect.width * 0.16;
        const screenF_Y = fRect.top + fRect.height * 0.65;

        // Delta required to lock letter 'F' into the EXACT dead-center crosshairs of the screen
        const deltaX = (window.innerWidth * 0.5) - screenF_X;
        const deltaY = (window.innerHeight * 0.5) - screenF_Y;

        return { originX: `${originX}px`, originY: `${originY}px`, deltaX, deltaY };
      };

      const { originX, originY, deltaX, deltaY } = getAimTarget();

      if (textRef.current) {
        textRef.current.style.transformOrigin = `${originX} ${originY}`;
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: transitionRef.current,
          start: 'top top',
          end: '+=280%',
          pin: true,
          scrub: 1.1,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (self.progress >= 0.88) {
              document.documentElement.dataset.portfolioWhite = 'true';
            } else {
              delete document.documentElement.dataset.portfolioWhite;
            }
            if (self.progress >= 0.88) {
              document.documentElement.dataset.portfolioLightBackground = 'true';
            } else {
              delete document.documentElement.dataset.portfolioLightBackground;
            }
          }
        }
      });

      // 1. Text PORTOFOLIO aims directly into letter 'F' and zooms in deeply
      tl.to(
        textRef.current,
        {
          scale: 360,
          x: deltaX,
          y: deltaY,
          force3D: false,
          ease: 'power2.in',
          duration: 0.86
        },
        0
      );

      // 2. Keep the F locked in view until the zoom completes, then fade the text away.
      tl.to(
        textRef.current,
        {
          opacity: 0,
          ease: 'power1.out',
          duration: 0.1
        },
        0.88
      );

      tl.to(
        whiteCoverRef.current,
        {
          opacity: 1,
          ease: 'power1.out',
          duration: 0.06
        },
        0.86
      );

      // 3. Reveal the next page only after the zoomed text has fully disappeared.
      tl.fromTo(
        contentRef.current,
        {
          opacity: 0,
          y: 20
        },
        {
          opacity: 1,
          y: 0,
          ease: 'power2.out',
          duration: 0.12,
          onStart: () => {
            if (contentRef.current) {
              contentRef.current.style.pointerEvents = 'auto';
            }
          },
          onReverseComplete: () => {
            if (contentRef.current) {
              contentRef.current.style.pointerEvents = 'none';
            }
          }
        },
        0.98
      );

      tl.to(
        whiteCoverRef.current,
        {
          opacity: 0,
          ease: 'power1.out',
          duration: 0.12
        },
        0.98
      );
      }, transitionRef.current);
      ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      ctx?.revert();
      delete document.documentElement.dataset.portfolioWhite;
      delete document.documentElement.dataset.portfolioLightBackground;
    };
  }, []);

  const TABS = [
    { label: 'Projects', icon: Code2, count: PORTFOLIO_DATA.projects.length },
    { label: 'Certificates', icon: FileCheck2, count: PORTFOLIO_DATA.certificates.length },
    { label: 'Awards', icon: Trophy, count: PORTFOLIO_DATA.awards.length }
  ];

  return (
    <>
      {/* ========================================================================= */}
      {/* PINNED SECTION: Text Zooms into Letter 'F' -> Solid White -> Content (1-9) */}
      {/* ========================================================================= */}
      <section
        ref={transitionRef}
        id="Portofolio"
        className="relative w-full h-screen bg-transparent select-none overflow-hidden"
      >
        <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
          {/* Layer 2: The Text "PORTOFOLIO" itself aiming directly into letter 'F' */}
          <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
            <h2
              ref={textRef}
              className="text-6xl sm:text-8xl md:text-9xl lg:text-[11vw] font-black tracking-tight text-white uppercase leading-none select-none inline-block"
              style={{
                fontFamily: 'var(--font-display)',
                WebkitFontSmoothing: 'antialiased',
                textRendering: 'geometricPrecision'
              }}
            >
              <span>PORTO</span>
              <span ref={letterFRef} className="inline-block">F</span>
              <span>OLIO</span>
            </h2>
          </div>

          <div
            ref={whiteCoverRef}
            aria-hidden="true"
            className="absolute inset-0 z-[25] bg-white opacity-0 pointer-events-none"
          />

          {/* Layer 3: Portfolio Content revealed cleanly once the letter 'F' covers the screen */}
          <div
            ref={contentRef}
            id="Portofolio-Content"
            className="absolute inset-0 z-30 w-full h-full bg-transparent flex flex-col justify-center items-center py-6 px-4 sm:px-8 opacity-0 pointer-events-none overflow-hidden"
          >
            <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col items-center">
              {/* Header */}
              <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8">
                <h2
                  className="text-3xl sm:text-5xl font-black text-zinc-950 tracking-tight uppercase"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Portofolio
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-zinc-500 max-w-xl mx-auto">
                  Jelajahi kumpulan karya, proyek perangkat lunak, sertifikasi keahlian, dan penghargaan kompetisi.
                </p>
              </div>

              {/* Capsule Tab Switcher */}
              <div className="flex justify-center mb-8 sm:mb-10">
                <div className="inline-flex p-1.5 rounded-2xl bg-white border border-zinc-200/90 shadow-[0_4px_20px_rgba(0,0,0,0.06)]">
                  {TABS.map((tab, idx) => {
                    const Icon = tab.icon;
                    const isActive = currentTab === idx;

                    return (
                      <button
                        key={tab.label}
                        onClick={() => handleTabClick(idx)}
                        className={`relative flex items-center gap-2 px-4 sm:px-7 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                          isActive ? 'text-white' : 'text-zinc-600 hover:text-zinc-950'
                        }`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="active-portfolio-tab-pill"
                            className="absolute inset-0 rounded-xl bg-[#2c67ed] shadow-[0_6px_20px_rgba(44,103,237,0.35)]"
                            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                          />
                        )}
                        <Icon className="w-4 h-4 relative z-10" />
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Horizontal Card Carousel with Left & Right Circular Blue Buttons */}
              <div className="relative w-full">
                {/* Left Button */}
                <button
                  onClick={() => scrollCarousel('left')}
                  aria-label="Scroll left"
                  className="absolute -left-2 sm:-left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#2c67ed] hover:bg-[#1d4ed8] text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5 text-white stroke-[2.5]" />
                </button>

                {/* Right Button */}
                <button
                  onClick={() => scrollCarousel('right')}
                  aria-label="Scroll right"
                  className="absolute -right-2 sm:-right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#2c67ed] hover:bg-[#1d4ed8] text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5 text-white stroke-[2.5]" />
                </button>

                {/* Carousel Container */}
                <div
                  ref={carouselRef}
                  className="flex gap-5 sm:gap-6 overflow-x-auto scroll-smooth px-2 sm:px-6 py-2 select-none"
                  style={{
                    scrollbarWidth: 'none',
                    msOverflowStyle: 'none'
                  }}
                >
                  {/* TAB 0: PROJECTS */}
                  {currentTab === 0 &&
                    PORTFOLIO_DATA.projects.map((proj) => (
                      <div
                        key={proj.id}
                        className="w-[270px] sm:w-[310px] md:w-[330px] flex-shrink-0 rounded-2xl bg-white border border-zinc-200/90 shadow-[0_4px_16px_rgba(0,0,0,0.05)] hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden p-4 group"
                      >
                        <div>
                          {/* Image */}
                          <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-zinc-100">
                            <img
                              src={proj.img}
                              alt={proj.title}
                              className="w-full h-full object-cover transform transition-transform duration-500 ease-out group-hover:scale-105"
                              loading="lazy"
                            />
                            <div className="absolute top-2 right-2">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-900/80 backdrop-blur-md text-white border border-white/10">
                                {proj.tech_stack[0] || 'App'}
                              </span>
                            </div>
                          </div>

                          {/* Content */}
                          <h3 className="text-base sm:text-lg font-bold text-zinc-900 group-hover:text-[#2c67ed] transition-colors mt-3 truncate">
                            {proj.title}
                          </h3>
                          <p className="text-zinc-500 text-xs sm:text-sm mt-1 line-clamp-2 leading-relaxed">
                            {proj.description}
                          </p>
                        </div>

                        {/* Bottom Action */}
                        <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between">
                          <Link
                            to={`/project/${proj.slug}`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#2c67ed] hover:bg-[#1d4ed8] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
                          >
                            <span>Details</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>

                          {proj.link ? (
                            <a
                              href={proj.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500 hover:text-zinc-900 transition-colors"
                            >
                              <span>Live Demo</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span className="text-[11px] text-zinc-400">Internal</span>
                          )}
                        </div>
                      </div>
                    ))}

                  {/* TAB 1: CERTIFICATES */}
                  {currentTab === 1 &&
                    PORTFOLIO_DATA.certificates.map((cert) => (
                      <div
                        key={cert.id}
                        onClick={() => setSelectedCertificate(cert)}
                        className="w-[270px] sm:w-[310px] md:w-[330px] flex-shrink-0 rounded-2xl bg-white border border-zinc-200/90 shadow-[0_4px_16px_rgba(0,0,0,0.05)] hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden p-4 group cursor-pointer"
                      >
                        <div>
                          {/* Image */}
                          <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-zinc-900">
                            <img
                              src={cert.img}
                              alt={cert.title || 'Certificate'}
                              className="w-full h-full object-cover transform transition-transform duration-500 group-hover:scale-105"
                              loading="lazy"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-zinc-950 text-xs font-bold shadow-md">
                                <Eye className="w-3.5 h-3.5 text-[#2c67ed]" />
                                <span>Lihat Sertifikat</span>
                              </div>
                            </div>
                          </div>

                          {/* Content */}
                          <h3 className="text-base sm:text-lg font-bold text-zinc-900 group-hover:text-[#2c67ed] transition-colors mt-3 truncate">
                            {cert.title || 'Keahlian Certificate'}
                          </h3>
                          <span className="text-[11px] text-[#2c67ed] font-semibold uppercase tracking-wider mt-1 block">
                            {cert.category}
                          </span>
                        </div>

                        {/* Bottom Action */}
                        <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between">
                          <button
                            type="button"
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#2c67ed] hover:bg-[#1d4ed8] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
                          >
                            <span>Details</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs text-zinc-400">Sertifikat Resmi</span>
                        </div>
                      </div>
                    ))}

                  {/* TAB 2: AWARDS */}
                  {currentTab === 2 &&
                    PORTFOLIO_DATA.awards.map((award) => (
                      <div
                        key={award.id}
                        onClick={() => setSelectedCertificate(award)}
                        className="w-[270px] sm:w-[310px] md:w-[330px] flex-shrink-0 rounded-2xl bg-white border border-zinc-200/90 shadow-[0_4px_16px_rgba(0,0,0,0.05)] hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden p-4 group cursor-pointer"
                      >
                        <div>
                          {/* Image */}
                          <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-zinc-900">
                            <img
                              src={award.img}
                              alt={award.title || 'Award'}
                              className="w-full h-full object-cover transform transition-transform duration-500 group-hover:scale-105"
                              loading="lazy"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-zinc-950 text-xs font-bold shadow-md">
                                <Trophy className="w-3.5 h-3.5 text-amber-500" />
                                <span>Lihat Penghargaan</span>
                              </div>
                            </div>
                          </div>

                          {/* Content */}
                          <h3 className="text-base sm:text-lg font-bold text-zinc-900 group-hover:text-[#2c67ed] transition-colors mt-3 truncate">
                            {award.title || 'Penghargaan Prestasi'}
                          </h3>
                          <span className="text-[11px] text-amber-600 font-semibold uppercase tracking-wider mt-1 block">
                            {award.category}
                          </span>
                        </div>

                        {/* Bottom Action */}
                        <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between">
                          <button
                            type="button"
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#2c67ed] hover:bg-[#1d4ed8] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
                          >
                            <span>Details</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs text-amber-600 font-semibold">Prestasi</span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Certificate / Award Fullscreen Lightbox Modal */}
        <AnimatePresence>
          {selectedCertificate && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCertificate(null)}
              className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-4xl w-full max-h-[90vh] flex flex-col items-center"
              >
                {/* Close Button */}
                <button
                  onClick={() => setSelectedCertificate(null)}
                  className="absolute -top-12 right-0 p-2 text-white hover:text-zinc-300 transition-colors cursor-pointer"
                >
                  <X className="w-6 h-6" />
                </button>

                <img
                  src={selectedCertificate.img}
                  alt={selectedCertificate.title || 'Preview'}
                  className="max-h-[80vh] w-auto max-w-full rounded-2xl shadow-2xl object-contain border border-white/20"
                />

                {selectedCertificate.title && (
                  <p className="mt-4 text-sm font-medium text-white/90 text-center">
                    {selectedCertificate.title}
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </>
  );
}
