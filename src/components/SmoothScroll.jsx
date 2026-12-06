import React, { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll({ children }) {
  const homeTransitionOverlayRef = useRef(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
    });

    // Connect Lenis to GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);
    let resumeAfterAboutReveal;
    let homeTransitionTimeline;
    let homeBlackRevealTween;
    let homeCompositionUnlockTimeout;
    let isReturningHome = false;
    let scrollInputLocked = false;
    let homeCompositionGateActive = false;
    let lastTouchY = 0;

    const blockScrollInput = (event) => {
      if (!scrollInputLocked) return false;
      event.preventDefault();
      event.stopImmediatePropagation();
      return true;
    };

    const clampUpwardScrollAtAbout = (event, scrollDelta) => {
      if (blockScrollInput(event) || scrollDelta >= 0) return;

      const homeSection = document.getElementById('Home');
      if (homeSection) {
        const homeStart = homeSection.getBoundingClientRect().top + window.scrollY;
        const distanceFromHomeStart = lenis.animatedScroll - homeStart;
        if (distanceFromHomeStart <= Math.abs(scrollDelta) + 2) {
          event.preventDefault();
          event.stopImmediatePropagation();
          lenis.scrollTo(homeSection, { immediate: true, force: true });
          return;
        }
      }

      const aboutSection = document.getElementById('About');
      if (!aboutSection) return;

      const aboutStart = aboutSection.getBoundingClientRect().top + window.scrollY;
      const distanceFromAboutStart = lenis.animatedScroll - aboutStart;
      if (distanceFromAboutStart > Math.abs(scrollDelta) + 2) return;

      event.preventDefault();
      event.stopImmediatePropagation();
      window.dispatchEvent(new Event('portfolio:about-to-home'));
    };

    const handleWheel = (event) => clampUpwardScrollAtAbout(event, event.deltaY);
    const handleTouchStart = (event) => {
      lastTouchY = event.touches[0]?.clientY ?? 0;
    };
    const handleTouchMove = (event) => {
      const currentTouchY = event.touches[0]?.clientY ?? lastTouchY;
      const scrollDelta = lastTouchY - currentTouchY;
      lastTouchY = currentTouchY;
      clampUpwardScrollAtAbout(event, scrollDelta);
    };
    const handleScrollKey = (event) => {
      const scrollsUp = ['ArrowUp', 'PageUp', 'Home'].includes(event.key)
        || (event.key === ' ' && event.shiftKey);
      const scrollsDown = ['ArrowDown', 'PageDown', 'End'].includes(event.key)
        || (event.key === ' ' && !event.shiftKey);
      if (scrollInputLocked && (scrollsUp || scrollsDown)) {
        blockScrollInput(event);
        return;
      }

      const aboutSection = document.getElementById('About');
      if (!scrollsUp) return;

      const homeSection = document.getElementById('Home');
      if (homeSection) {
        const homeStart = homeSection.getBoundingClientRect().top + window.scrollY;
        if (lenis.animatedScroll - homeStart <= 2) {
          event.preventDefault();
          event.stopImmediatePropagation();
          lenis.scrollTo(homeSection, { immediate: true, force: true });
          return;
        }
      }

      if (!aboutSection) return;

      const aboutStart = aboutSection.getBoundingClientRect().top + window.scrollY;
      if (lenis.animatedScroll - aboutStart > 2) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      window.dispatchEvent(new Event('portfolio:about-to-home'));
    };

    window.addEventListener('wheel', handleWheel, { capture: true, passive: false });
    window.addEventListener('touchstart', handleTouchStart, { capture: true, passive: true });
    window.addEventListener('touchmove', handleTouchMove, { capture: true, passive: false });
    window.addEventListener('keydown', handleScrollKey, true);

    const scrollToAbout = () => {
      const aboutSection = document.getElementById('About');
      if (!aboutSection) return;
      window.clearTimeout(homeCompositionUnlockTimeout);
      homeCompositionGateActive = false;
      scrollInputLocked = true;
      lenis.stop();
      lenis.scrollTo(aboutSection, { immediate: true, force: true });
      window.clearTimeout(resumeAfterAboutReveal);
      resumeAfterAboutReveal = window.setTimeout(() => {
        scrollInputLocked = false;
        lenis.start();
      }, 2300);
    };
    const resumeAfterReveal = () => {
      window.clearTimeout(resumeAfterAboutReveal);
      window.clearTimeout(homeCompositionUnlockTimeout);
      homeCompositionGateActive = false;
      scrollInputLocked = false;
      lenis.start();
    };
    const lockHomeEndpoint = () => {
      scrollInputLocked = true;
      const homeSection = document.getElementById('Home');
      if (!homeSection) return;

      const homeEnd = homeSection.getBoundingClientRect().bottom
        + window.scrollY
        - window.innerHeight
        - 4;
      lenis.scrollTo(Math.max(0, homeEnd), { immediate: true, force: true });
    };
    const lockHomeComposition = (event) => {
      const homeSection = document.getElementById('Home');
      if (!homeSection || homeCompositionGateActive) return;

      homeCompositionGateActive = true;
      scrollInputLocked = true;
      const progress = event.detail?.progress ?? 0.8;
      const homeStart = homeSection.getBoundingClientRect().top + window.scrollY;
      const homeScrollRange = homeSection.getBoundingClientRect().height - window.innerHeight;
      const gatePosition = homeStart + Math.max(0, homeScrollRange) * progress;
      const scrubMs = Math.max(1000, (event.detail?.scrubSeconds ?? 4) * 1000 + 250);

      homeCompositionUnlockTimeout = window.setTimeout(unlockHomeComposition, scrubMs);
      lenis.scrollTo(gatePosition, { immediate: true, force: true });
    };
    const unlockHomeComposition = () => {
      window.clearTimeout(homeCompositionUnlockTimeout);
      homeCompositionUnlockTimeout = null;
      homeCompositionGateActive = false;
      scrollInputLocked = false;
    };
    const coverHomeEndpoint = () => {
      scrollInputLocked = true;
      gsap.killTweensOf(homeTransitionOverlayRef.current);
      gsap.set(homeTransitionOverlayRef.current, { opacity: 1 });
    };
    const revealAboutFromBlack = () => {
      gsap.killTweensOf(homeTransitionOverlayRef.current);
      homeBlackRevealTween = gsap.to(homeTransitionOverlayRef.current, {
        opacity: 0,
        delay: 0.35,
        duration: 0.65,
        ease: 'power3.out',
      });
    };
    const returnToHome = () => {
      const homeSection = document.getElementById('Home');
      const overlay = homeTransitionOverlayRef.current;
      if (!homeSection || !overlay || isReturningHome) return;

      isReturningHome = true;
      scrollInputLocked = true;
      window.clearTimeout(resumeAfterAboutReveal);
      window.clearTimeout(homeCompositionUnlockTimeout);
      homeCompositionGateActive = false;
      lenis.stop();
      gsap.killTweensOf(overlay);
      gsap.set(overlay, { opacity: 0 });
      homeTransitionTimeline = gsap.timeline({
        onComplete: () => {
          isReturningHome = false;
          scrollInputLocked = false;
          lenis.start();
        },
      });
      homeTransitionTimeline
        .to(overlay, { opacity: 1, duration: 0.28, ease: 'power3.out' })
        .add(() => {
          lenis.scrollTo(homeSection, { immediate: true, force: true });
          ScrollTrigger.update();
        })
        .to(overlay, { opacity: 0, duration: 0.48, ease: 'power3.out' });
    };

    window.addEventListener('portfolio:scroll-to-about', scrollToAbout);
    window.addEventListener('portfolio:about-reveal-complete', resumeAfterReveal);
    window.addEventListener('portfolio:home-composition-gate', lockHomeComposition);
    window.addEventListener('portfolio:home-composition-gate-complete', unlockHomeComposition);
    window.addEventListener('portfolio:home-scroll-lock', lockHomeEndpoint);
    window.addEventListener('portfolio:home-black-cover', coverHomeEndpoint);
    window.addEventListener('portfolio:reveal-about', revealAboutFromBlack);
    window.addEventListener('portfolio:about-to-home', returnToHome);

    const updateTicker = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateTicker);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateTicker);
      window.removeEventListener('portfolio:scroll-to-about', scrollToAbout);
      window.removeEventListener('portfolio:about-reveal-complete', resumeAfterReveal);
      window.removeEventListener('portfolio:home-composition-gate', lockHomeComposition);
      window.removeEventListener('portfolio:home-composition-gate-complete', unlockHomeComposition);
      window.removeEventListener('portfolio:home-scroll-lock', lockHomeEndpoint);
      window.removeEventListener('portfolio:home-black-cover', coverHomeEndpoint);
      window.removeEventListener('portfolio:reveal-about', revealAboutFromBlack);
      window.removeEventListener('portfolio:about-to-home', returnToHome);
      window.removeEventListener('wheel', handleWheel, true);
      window.removeEventListener('touchstart', handleTouchStart, true);
      window.removeEventListener('touchmove', handleTouchMove, true);
      window.removeEventListener('keydown', handleScrollKey, true);
      window.clearTimeout(resumeAfterAboutReveal);
      window.clearTimeout(homeCompositionUnlockTimeout);
      homeBlackRevealTween?.kill();
      homeTransitionTimeline?.kill();
      if (isReturningHome) lenis.start();
      lenis.destroy();
    };
  }, []);

  return (
    <>
      {children}
      <div
        ref={homeTransitionOverlayRef}
        aria-hidden="true"
        className="fixed inset-0 z-[10000] bg-[#030712] pointer-events-none opacity-0"
      />
    </>
  );
}

