import React, { useState, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import GlassFolder from '@/components/ui/glass-folder-cards';
import CursorMaskPhoto from './CursorMaskPhoto';
import StrokeText from './StrokeText/StrokeText';
import {
  GraduationCap,
  Briefcase,
  Award,
  Sparkles,
  ArrowRight,
  FileText,
  Code2
} from 'lucide-react';

// ============================================================================
// KONFIGURASI HERO ABOUT ME
// Nama dapat diubah di sini kapan saja sesuai kebutuhan
// ============================================================================
export const ABOUT_HERO_CONFIG = {
  name: PORTFOLIO_DATA.profile.name,
  greeting: "Hi, I'm",
  description: PORTFOLIO_DATA.profile.bio,
};

const NAME_STROKE_PROPS = {
  strokeColor: '#2c67ed',
  fillColor: '#ffffff',
  strokeWidth: 1.6,
  drawDuration: 1.05,
  fillDelay: 0.1,
  stagger: 0.035,
  trigger: 'scroll',
  fillMode: 'wipe',
  wipeFrom: 'left',
  fontSize: 64,
  fontWeight: 900,
  letterSpacing: -2,
};

export default function About({ onSelectTab }) {
  const [activeExpIndex, setActiveExpIndex] = useState(0);
  const sectionRef = useRef(null);
  const contentRef = useRef(null);
  const fadeBlackOverlayRef = useRef(null);
  const revealGlowRef = useRef(null);
  const badgeRef = useRef(null);
  const titleRef = useRef(null);
  const nameBlockRef = useRef(null);
  const photoBlockRef = useRef(null);
  const descriptionBlockRef = useRef(null);
  const educationCardRef = useRef(null);
  const experienceCardRef = useRef(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const content = contentRef.current;
    const overlay = fadeBlackOverlayRef.current;
    if (!section || !content || !overlay) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stagedItems = [
      badgeRef.current,
      titleRef.current,
      nameBlockRef.current,
      photoBlockRef.current,
      descriptionBlockRef.current,
      educationCardRef.current,
      experienceCardRef.current,
    ].filter(Boolean);
    const activeTimelines = new Set();
    let directEntryPending = false;
    let directEntryFrame;

    const reveal = (fromHome) => {
      const startValues = reducedMotion
        ? { opacity: 0, y: 0, filter: 'none', scale: 1 }
        : { opacity: 0, y: 18, filter: 'blur(12px)', scale: 1.04 };

      gsap.set(overlay, { opacity: fromHome ? 1 : 0 });
      gsap.set(content, startValues);
      gsap.set(stagedItems, {
        opacity: 0,
        y: reducedMotion ? 0 : 14,
        filter: 'none',
      });
      if (revealGlowRef.current) gsap.set(revealGlowRef.current, { opacity: 0 });

      const timeline = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () => {
          activeTimelines.delete(timeline);
          if (fromHome) {
            window.dispatchEvent(new Event('portfolio:about-reveal-complete'));
          }
        },
      });
      activeTimelines.add(timeline);

      if (reducedMotion) {
        timeline.to(overlay, { opacity: 0, duration: fromHome ? 0.35 : 0 });
        timeline.to(content, { opacity: 1, duration: 0.4 }, '<');
        timeline.to(stagedItems, { opacity: 1, duration: 0.4 }, '<');
        return;
      }

      if (fromHome && revealGlowRef.current) {
        timeline.to(revealGlowRef.current, { opacity: 0.32, duration: 0.1 });
        timeline.to(revealGlowRef.current, { opacity: 0, duration: 0.1 });
      }

      const revealStart = fromHome ? 0.35 : 0;
      if (fromHome) {
        timeline.to(overlay, { opacity: 0, duration: 0.65 }, revealStart);
      }
      timeline.to(
        content,
        { opacity: 1, y: 0, filter: 'blur(0px)', scale: 1, duration: 0.65 },
        revealStart
      );
      timeline.to(badgeRef.current, { opacity: 1, y: 0, duration: 0.32 }, revealStart + 0.02);
      timeline.to(titleRef.current, { opacity: 1, y: 0, duration: 0.32 }, revealStart + 0.08);
      timeline.to(nameBlockRef.current, { opacity: 1, y: 0, duration: 0.36 }, revealStart + 0.16);
      timeline.to(photoBlockRef.current, { opacity: 1, y: 0, duration: 0.36 }, revealStart + 0.22);
      timeline.to(descriptionBlockRef.current, { opacity: 1, y: 0, duration: 0.36 }, revealStart + 0.28);
      timeline.to(educationCardRef.current, { opacity: 1, y: 0, duration: 0.32 }, revealStart + 0.42);
      timeline.to(experienceCardRef.current, { opacity: 1, y: 0, duration: 0.32 }, revealStart + 0.48);
    };

    const sectionTop = section.getBoundingClientRect().top;
    const directAboutUrl = window.location.hash.toLowerCase() === '#about';
    const restoredAtAbout = sectionTop < window.innerHeight * 0.9;
    directEntryPending = directAboutUrl || restoredAtAbout;

    if (directEntryPending) {
      reveal(false);
      directEntryFrame = requestAnimationFrame(() => {
        directEntryPending = false;
      });
    } else {
      gsap.set(content, { opacity: 0 });
      gsap.set(stagedItems, { opacity: 0 });
      gsap.set(overlay, { opacity: 0 });
    }

    const handleHomeBlackReveal = () => {
      if (!directEntryPending) reveal(true);
    };
    window.addEventListener('portfolio:reveal-about', handleHomeBlackReveal);

    return () => {
      window.removeEventListener('portfolio:reveal-about', handleHomeBlackReveal);
      if (directEntryFrame) cancelAnimationFrame(directEntryFrame);
      activeTimelines.forEach((timeline) => timeline.kill());
      activeTimelines.clear();
    };
  }, []);

  const handleFolderClick = (tabIndex) => {
    onSelectTab?.(tabIndex);
    const el = document.getElementById('Portofolio-Content') || document.getElementById('Portofolio');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Keep the configured profile name on two lines.
  const nameParts = ABOUT_HERO_CONFIG.name.split(' ');
  const nameLine1 = nameParts.slice(0, Math.ceil(nameParts.length / 2)).join(' ');
  const nameLine2 = nameParts.slice(Math.ceil(nameParts.length / 2)).join(' ');

  return (
    <section ref={sectionRef} id="About" className="relative w-full py-16 sm:py-24 bg-transparent text-white overflow-clip">
      {/* Layar hitam dari transisi Home yang memudar halus (fade-out) membuka section About */}
      <div
        ref={fadeBlackOverlayRef}
        className="absolute inset-0 bg-[#030712] pointer-events-none z-[3] will-change-opacity"
      />
      <div
        ref={revealGlowRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-[4] opacity-0"
        style={{ background: 'radial-gradient(ellipse at 50% 42%, rgba(44,103,237,0.2), transparent 42%)' }}
      />

      {/* Background ambient glow circles */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none z-[1]" />

      <div ref={contentRef} className="relative z-[5] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 will-change-transform">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <div ref={badgeRef} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Discover My Journey</span>
          </div>
          <h2
            ref={titleRef}
            className="text-3xl sm:text-5xl font-black text-white tracking-tight uppercase"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            About Me
          </h2>
        </div>

        {/* ========================================================================= */}
        {/* HERO 3-KOLOM BARU DI HALAMAN ABOUT */}
        {/* Desktop: Kiri (Nama & View CV), Tengah (Foto Mask Batman), Kanan (Bio & View Projects) */}
        {/* Mobile/Tablet: 1 Kolom berurutan: Foto -> Nama & View CV -> Bio & View Projects */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(320px,400px)_minmax(0,1fr)] items-center gap-8 lg:gap-8 xl:gap-12 mb-20 sm:mb-28">
          {/* Kolom Kiri: Nama & View CV (Desktop: Col 1 | Mobile: Urutan 2) */}
          <div ref={nameBlockRef} className="order-2 lg:order-1 lg:col-span-1 flex flex-col items-center lg:items-start text-center lg:text-left">
            <span className="text-xs sm:text-sm font-semibold tracking-wider text-[#2c67ed] uppercase mb-2">
              {ABOUT_HERO_CONFIG.greeting}
            </span>
            <h3
              className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight uppercase leading-[1.08] mb-6"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <StrokeText text={nameLine1.toUpperCase()} {...NAME_STROKE_PROPS} />
              <StrokeText text={nameLine2.toUpperCase()} {...NAME_STROKE_PROPS} />
            </h3>
            <a
              href="#Contact"
              onClick={(e) => {
                const el = document.getElementById('Contact');
                if (el) {
                  e.preventDefault();
                  el.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#2c67ed] hover:bg-blue-600 text-white font-semibold text-sm transition-all duration-300 shadow-[0_4px_16px_rgba(44,103,237,0.35)] hover:shadow-[0_6px_24px_rgba(44,103,237,0.55)] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>View CV</span>
            </a>
          </div>

          {/* Kolom Tengah: Foto dengan Cursor Mask Effect (Desktop: Col 2 | Mobile: Urutan 1) */}
          <div ref={photoBlockRef} className="order-1 lg:order-2 lg:col-span-1 flex justify-center w-full">
            <CursorMaskPhoto />
          </div>

          {/* Kolom Kanan: Paragraf & View Projects (Desktop: Col 3 | Mobile: Urutan 3) */}
          <div ref={descriptionBlockRef} className="order-3 lg:order-3 lg:col-span-1 flex flex-col items-center lg:items-start text-center lg:text-left">
            <p className="text-sm sm:text-base lg:text-lg text-zinc-300 leading-relaxed text-left mb-6 font-normal">
              {ABOUT_HERO_CONFIG.description}
            </p>
            <button
              type="button"
              onClick={() => handleFolderClick(0)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#2c67ed] hover:bg-blue-600 text-white font-semibold text-sm transition-all duration-300 shadow-[0_4px_16px_rgba(44,103,237,0.35)] hover:shadow-[0_6px_24px_rgba(44,103,237,0.55)] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <Code2 className="w-4 h-4" />
              <span>View Projects</span>
            </button>
          </div>
        </div>

        {/* 2-Column: Education & Experience */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
          {/* Left Column: Education */}
          <div ref={educationCardRef} className="rounded-3xl p-6 sm:p-8 bg-white/[0.03] border border-white/10 backdrop-blur-md shadow-2xl">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Education</h3>
                <p className="text-xs text-zinc-400">Academic Background & Studies</p>
              </div>
            </div>

            <div className="space-y-6">
              {PORTFOLIO_DATA.education.map((edu, idx) => (
                <div
                  key={edu.id}
                  className="relative p-5 rounded-2xl bg-white/[0.02] border border-white/10 hover:border-blue-500/30 hover:bg-white/[0.04] transition-all duration-300"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center flex-shrink-0 overflow-hidden p-2">
                      {edu.logo ? (
                        <img
                          src={edu.logo}
                          alt={edu.school}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <GraduationCap className="w-6 h-6 text-blue-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-base font-bold text-white truncate">
                          {edu.school}
                        </h4>
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 font-semibold whitespace-nowrap">
                          {edu.year}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-zinc-300 mt-1">
                        {edu.degree}
                      </p>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        {edu.faculty}
                      </p>
                      {edu.desc && (
                        <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                          {edu.desc}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Experience */}
          <div ref={experienceCardRef} className="rounded-3xl p-6 sm:p-8 bg-white/[0.03] border border-white/10 backdrop-blur-md shadow-2xl">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Experience</h3>
                <p className="text-xs text-zinc-400">Career & Internships</p>
              </div>
            </div>

            <div className="space-y-4">
              {PORTFOLIO_DATA.experience.map((exp, idx) => (
                <div
                  key={exp.id}
                  onClick={() => setActiveExpIndex(idx)}
                  className={`p-4 rounded-2xl border transition-all duration-300 cursor-pointer ${
                    activeExpIndex === idx
                      ? 'bg-blue-500/10 border-blue-500/40 shadow-lg shadow-blue-500/5'
                      : 'bg-white/[0.02] border-white/10 hover:border-white/20 hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-white">{exp.role}</h4>
                      <p className="text-xs text-blue-400 font-medium">{exp.company}</p>
                    </div>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-400 whitespace-nowrap">
                      {exp.period}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-2 leading-relaxed line-clamp-2">
                    {exp.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Glass Folder Cards Section */}
        <div className="mt-16 sm:mt-24 pt-12 border-t border-white/10">
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-4">
              <Award className="w-3.5 h-3.5" />
              <span>Interactive Archives</span>
            </div>
            <h3
              className="text-2xl sm:text-4xl font-black text-white tracking-tight uppercase"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Curated Showcase
            </h3>
            <p className="mt-3 text-xs sm:text-sm text-zinc-400">
              Klik salah satu folder di bawah untuk membuka arsip interaktif dan langsung menjelajahi detailnya di portofolio.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Projects Glass Folder */}
            <div className="flex flex-col items-center">
              <GlassFolder
                label="Projects"
                meta={`${PORTFOLIO_DATA.projects.length} Items`}
                art="aurora"
                seed={42}
                tone="dark"
                action="more"
                appearDelay={0}
                files={PORTFOLIO_DATA.projects.map((proj) => ({
                  name: proj.title || 'Project',
                  meta: proj.category || 'Tech',
                  image: proj.img
                }))}
                menu={[
                  { label: "Open in Portfolio", onSelect: () => handleFolderClick(0) }
                ]}
                onFileSelect={() => handleFolderClick(0)}
              />
              <button
                type="button"
                onClick={() => handleFolderClick(0)}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors cursor-pointer group"
              >
                <span>Explore All Projects</span>
                <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {/* Certificates Glass Folder */}
            <div className="flex flex-col items-center">
              <GlassFolder
                label="Certificates"
                meta={`${PORTFOLIO_DATA.certificates.length} Files`}
                art="glacier"
                seed={12}
                tone="dark"
                action="more"
                appearDelay={140}
                files={PORTFOLIO_DATA.certificates.map((cert) => ({
                  name: cert.title || 'Certificate',
                  meta: cert.category || 'Skill',
                  image: cert.img
                }))}
                menu={[
                  { label: "Open in Portfolio", onSelect: () => handleFolderClick(1) }
                ]}
                onFileSelect={() => handleFolderClick(1)}
              />
              <button
                type="button"
                onClick={() => handleFolderClick(1)}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors cursor-pointer group"
              >
                <span>Explore All Certificates</span>
                <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {/* Awards Glass Folder */}
            <div className="flex flex-col items-center">
              <GlassFolder
                label="Awards"
                meta={`${PORTFOLIO_DATA.awards.length} Honors`}
                art="ember"
                seed={23}
                tone="dark"
                action="more"
                appearDelay={280}
                files={PORTFOLIO_DATA.awards.map((award) => ({
                  name: award.title || 'Award',
                  meta: award.category || 'Prestasi',
                  image: award.img
                }))}
                menu={[
                  { label: "Open in Portfolio", onSelect: () => handleFolderClick(2) }
                ]}
                onFileSelect={() => handleFolderClick(2)}
              />
              <button
                type="button"
                onClick={() => handleFolderClick(2)}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors cursor-pointer group"
              >
                <span>Explore All Awards</span>
                <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
