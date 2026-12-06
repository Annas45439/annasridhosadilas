import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const NAV_ITEMS = [
  { name: 'Home', url: '#Home' },
  { name: 'About', url: '#About' },
  { name: 'Portfolio', url: '#Portofolio' },
  { name: 'Contact', url: '#Contact' }
];

export default function Navbar({ defaultActive = 'Home' }) {
  const [mounted, setMounted] = useState(false);
  const [hoveredTab, setHoveredTab] = useState(null);
  const [activeTab, setActiveTab] = useState(defaultActive);
  const [isLightMode, setIsLightMode] = useState(false);
  const isClickingRef = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let ticking = 0;
    const handleScroll = () => {
      ticking = 0;
      const gallery = document.getElementById('Portofolio-Gallery');
      let light = false;

      if (document.documentElement.dataset.portfolioWhite === 'true') {
        light = true;
      }
      if (gallery) {
        const galRect = gallery.getBoundingClientRect();
        if (galRect.top <= 120 && galRect.bottom >= 80) {
          light = false;
        }
      }
      setIsLightMode(light);

      if (isClickingRef.current) return;

      const triggerY = window.innerHeight * 0.38;
      let currentSection = NAV_ITEMS[0].name;

      for (const item of NAV_ITEMS) {
        const el = document.querySelector(item.url);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY) {
          currentSection = item.name;
        }
      }
      setActiveTab(currentSection);
    };

    const onScroll = () => {
      if (!ticking) ticking = requestAnimationFrame(handleScroll);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    handleScroll();

    return () => {
      if (ticking) cancelAnimationFrame(ticking);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handleNavClick = (e, url, name) => {
    e.preventDefault();
    const el = document.querySelector(url);
    if (el) {
      isClickingRef.current = true;
      setActiveTab(name);
      const aboutSection = document.getElementById('About');
      const aboutBounds = aboutSection?.getBoundingClientRect();
      const aboutIsVisible = aboutBounds
        && aboutBounds.top < window.innerHeight
        && aboutBounds.bottom > 0;

      if (name === 'Home' && aboutIsVisible) {
        window.dispatchEvent(new Event('portfolio:about-to-home'));
      } else {
        const offset = (url === '#Portofolio' || url === '#Home') ? 0 : 40;
        const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset);
        window.scrollTo({ top, behavior: 'smooth' });
      }
      setTimeout(() => {
        isClickingRef.current = false;
      }, 900);
    }
  };

  if (!mounted) return null;

  return (
    <div className="fixed top-3 md:top-5 left-0 right-0 z-[9999] pointer-events-none">
      <div className="flex justify-center pt-4 md:pt-6">
        <motion.nav
          className={`pointer-events-auto flex items-center gap-1 sm:gap-2 py-1.5 px-2 rounded-full relative backdrop-blur-md transition-[background-color,box-shadow] duration-300 ${
            isLightMode
              ? 'bg-white/80 border border-black/10 shadow-[0_12px_28px_rgba(15,23,42,0.12),0_2px_8px_rgba(15,23,42,0.06)]'
              : 'bg-slate-950/50 border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.15),0_8px_24px_rgba(0,0,0,0.35)]'
          }`}
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.name;
            const isHovered = hoveredTab === item.name;

            return (
              <a
                key={item.name}
                href={item.url}
                onClick={(e) => handleNavClick(e, item.url, item.name)}
                onMouseEnter={() => setHoveredTab(item.name)}
                onMouseLeave={() => setHoveredTab(null)}
                className={`relative cursor-pointer text-xs md:text-sm font-semibold px-3.5 py-1.5 md:px-5 md:py-2 rounded-full transition-colors duration-200 select-none ${
                  isActive
                    ? 'text-white'
                    : isLightMode
                    ? 'text-zinc-700 hover:text-zinc-950'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                {/* Active Pill Background */}
                {isActive && (
                  <motion.div
                    layoutId="active-nav-pill"
                    className="absolute inset-0 rounded-full -z-10 bg-[#2c67ed] shadow-[0_4px_16px_rgba(44,103,237,0.45)]"
                    transition={{ type: 'spring', stiffness: 340, damping: 30 }}
                  />
                )}

                <span className="relative z-10">{item.name}</span>

                {/* Hover Glow Background */}
                <AnimatePresence>
                  {isHovered && !isActive && (
                    <motion.div
                      layoutId="hover-nav-pill"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className={`absolute inset-0 rounded-full -z-10 ${
                        isLightMode ? 'bg-zinc-900/10' : 'bg-white/15'
                      }`}
                    />
                  )}
                </AnimatePresence>

                {/* Perched Mascot on Active Pill */}
                {isActive && (
                  <motion.div
                    layoutId="anime-mascot"
                    className="absolute -top-11 left-1/2 -translate-x-1/2 pointer-events-none"
                    style={{ filter: 'drop-shadow(0 3px 6px rgba(15, 23, 42, 0.25))' }}
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                  >
                    <div className="relative w-11 h-11">
                      {/* Head */}
                      <motion.div
                        className="absolute w-9 h-9 bg-white rounded-full left-1/2 -translate-x-1/2 shadow-inner"
                        animate={
                          hoveredTab
                            ? { scale: [1, 1.15, 1], rotate: [0, -6, 6, 0] }
                            : { y: [0, -3, 0] }
                        }
                        transition={
                          hoveredTab
                            ? { duration: 0.45, ease: 'easeInOut' }
                            : { duration: 2, repeat: Infinity, ease: 'easeInOut' }
                        }
                      >
                        {/* Left Eye */}
                        <motion.div
                          className="absolute w-2 h-2 bg-zinc-900 rounded-full"
                          animate={hoveredTab ? { scaleY: [1, 0.1, 1] } : {}}
                          transition={{ duration: 0.25 }}
                          style={{ left: '26%', top: '40%' }}
                        />
                        {/* Right Eye */}
                        <motion.div
                          className="absolute w-2 h-2 bg-zinc-900 rounded-full"
                          animate={hoveredTab ? { scaleY: [1, 0.1, 1] } : {}}
                          transition={{ duration: 0.25 }}
                          style={{ right: '26%', top: '40%' }}
                        />
                        {/* Cheeks */}
                        <div
                          className="absolute w-2 h-1.5 bg-pink-300 rounded-full opacity-80"
                          style={{ left: '16%', top: '56%' }}
                        />
                        <div
                          className="absolute w-2 h-1.5 bg-pink-300 rounded-full opacity-80"
                          style={{ right: '16%', top: '56%' }}
                        />
                        {/* Mouth */}
                        <motion.div
                          className="absolute w-3.5 h-1.5 border-b-2 border-zinc-900 rounded-full"
                          animate={hoveredTab ? { scaleY: 1.6, y: -0.5 } : { scaleY: 1, y: 0 }}
                          style={{ left: '30%', top: '62%' }}
                        />
                      </motion.div>

                      {/* Mascot bottom tip/arrow */}
                      <motion.div
                        className="absolute -bottom-0.5 left-1/2 w-3.5 h-3.5 -translate-x-1/2"
                        animate={
                          hoveredTab
                            ? { y: [0, -3, 0] }
                            : { y: [0, 1.5, 0] }
                        }
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                      >
                        <div className="w-full h-full bg-white rotate-45 transform origin-center rounded-sm" />
                      </motion.div>
                    </div>
                  </motion.div>
                )}
              </a>
            );
          })}
        </motion.nav>
      </div>
    </div>
  );
}
