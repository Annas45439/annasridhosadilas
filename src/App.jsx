import React, { useEffect, useRef, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import WelcomeScreen from './components/WelcomeScreen';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Portfolio from './components/Portfolio';
import PhotoGallery from './components/PhotoGallery';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Aurora from './components/aurora/Aurora.jsx';
import FaultyTerminal from './components/reactbits/FaultyTerminal';
import SmoothScroll from './components/SmoothScroll';
import ProjectDetail from './pages/ProjectDetail';
import NotFound from './pages/NotFound';

function MainPortfolio() {
  const [activePortfolioTab, setActivePortfolioTab] = useState(0);
  const darkAreaRef = useRef(null);
  const [darkAreaVisible, setDarkAreaVisible] = useState(false);
  const portfolioAreaRef = useRef(null);
  const [portfolioAreaVisible, setPortfolioAreaVisible] = useState(false);

  useEffect(() => {
    const area = darkAreaRef.current;
    if (!area) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      setDarkAreaVisible(entry.isIntersecting);
    }, { rootMargin: '100px 0px' });
    observer.observe(area);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const area = portfolioAreaRef.current;
    if (!area) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      setPortfolioAreaVisible(entry.isIntersecting);
    });
    observer.observe(area);

    return () => observer.disconnect();
  }, []);

  return (
    <SmoothScroll>
      <div className="relative min-h-screen bg-[#030712] selection:bg-[#2c67ed] selection:text-white">
        {/* Aurora Background Effect */}
        <Aurora />

        {/* Preloader Welcome Screen */}
        <WelcomeScreen />

        {/* Floating Pill Navbar with Anime Mascot */}
        <Navbar defaultActive="Home" />

        {/* Main Content Sections */}
        <main>
          {/* Parallax Hero Section */}
          <Hero />

          <div ref={darkAreaRef} className="dark-pages">
            <div
              className={`dark-pages__background${darkAreaVisible ? ' is-active' : ''}`}
              aria-hidden="true"
            >
              <FaultyTerminal
                tint="#5294ff"
                glyphs="blocks"
                scale={1.8}
                digitSize={1.2}
                timeScale={0.4}
                brightness={0.65}
                glow={0.55}
                persistence={0.5}
                mouseStrength={0.5}
                mouseGlow={0.6}
                curvature={0.08}
                vignette={0.35}
                clickEffect="glitch"
                pause={!darkAreaVisible}
              />
            </div>

            <div className="dark-pages__content">
              <About onSelectTab={(tabIdx) => setActivePortfolioTab(tabIdx)} />

              <div ref={portfolioAreaRef} className="portfolio-pages">
                <div
                  className={`portfolio-pages__background${portfolioAreaVisible ? ' is-active' : ''}`}
                  aria-hidden="true"
                >
                  <FaultyTerminal
                    tint="#2c67ed"
                    glyphs="blocks"
                    scale={2.0}
                    digitSize={1.1}
                    timeScale={0.3}
                    pageLoadAnimation={false}
                    noiseAmp={2.2}
                    brightness={0.35}
                    glow={0.2}
                    persistence={0.7}
                    mouseStrength={0}
                    mouseGlow={0}
                    curvature={0}
                    vignette={0.3}
                    clickEffect="none"
                    lightMode
                  />
                </div>

                <div className="portfolio-pages__content">
                  <Portfolio
                    activeTab={activePortfolioTab}
                    onTabChange={(tabIdx) => setActivePortfolioTab(tabIdx)}
                  />
                  <PhotoGallery />
                  <Contact />
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </SmoothScroll>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<MainPortfolio />} />
      <Route path="/project/:slug" element={<ProjectDetail />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
