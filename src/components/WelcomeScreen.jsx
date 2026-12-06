import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

/**
 * Soft Organic Ambient Ink Shader
 * Renders a subtle, breathing deep-cobalt & midnight-indigo light field that
 * drifts like liquid ink in water and gently bends toward pointer velocity.
 * Avoids harsh geometric rings, grids, or sci-fi HUD tropes.
 */
const AmbientInkCanvas = () => {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, vx: 0, vy: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const isMobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false });
    if (!gl) return undefined;

    const updateSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.25);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    updateSize();

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(canvas);

    const onPointerMove = (e) => {
      const nx = e.clientX / Math.max(1, window.innerWidth);
      const ny = 1.0 - e.clientY / Math.max(1, window.innerHeight);
      pointerRef.current.vx = nx - pointerRef.current.tx;
      pointerRef.current.vy = ny - pointerRef.current.ty;
      pointerRef.current.tx = nx;
      pointerRef.current.ty = ny;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const vsSource = `
      attribute vec2 aPosition;
      void main() {
        gl_Position = vec4(aPosition, 0.0, 1.0);
      }
    `;

    const fsSource = `
      precision mediump float;
      uniform vec2 uRes;
      uniform float uTime;
      uniform vec2 uPointer;

      float hash(vec2 p) {
        p = fract(p * vec2(234.34, 435.345));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.86, 0.5, -0.5, 0.86);
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = rot * p * 1.95 + vec2(4.2, 8.7);
          a *= 0.52;
        }
        return v;
      }

      void main() {
        vec2 uv = (gl_FragCoord.xy - 0.5 * uRes.xy) / min(uRes.x, uRes.y);
        vec2 ptr = (uPointer - 0.5) * 0.55;

        float t = uTime * 0.28;
        vec2 q = vec2(
          fbm(uv * 1.25 + vec2(t * 0.4, -t * 0.25)),
          fbm(uv * 1.25 + vec2(-t * 0.3, t * 0.35) + 3.4)
        );

        vec2 flow = uv - ptr * 0.45 + (q - 0.5) * 0.55;
        float n = fbm(flow * 1.6 - vec2(0.0, t * 0.3));

        // Soft volumetric light folds in deep midnight & royal cobalt
        float fold = smoothstep(0.22, 0.78, n);
        float pointerGlow = exp(-length(uv - ptr) * 2.4) * 0.38;

        vec3 bgDark = vec3(0.012, 0.024, 0.065);
        vec3 deepIndigo = vec3(0.045, 0.095, 0.26);
        vec3 cobalt = vec3(0.17, 0.40, 0.93);
        vec3 softSky = vec3(0.42, 0.72, 0.98);

        vec3 col = mix(bgDark, deepIndigo, fold);
        col = mix(col, cobalt, pow(fold, 2.4) * 0.62 + pointerGlow * 0.55);
        col += softSky * pow(fold, 4.2) * 0.22;

        float vig = smoothstep(1.45, 0.15, length(uv * vec2(0.85, 1.05)));
        col *= vig;

        gl_FragColor = vec4(col, 1.0);
      }
    `;

    const compile = (src, type) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(vsSource, gl.VERTEX_SHADER);
    const fs = compile(fsSource, gl.FRAGMENT_SHADER);
    if (!vs || !fs) return undefined;

    const prog = gl.createProgram();
    if (!prog) return undefined;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return undefined;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(prog, 'aPosition');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uPointer = gl.getUniformLocation(prog, 'uPointer');

    let rafId;
    const t0 = performance.now();

    const render = (now) => {
      updateSize();
      gl.viewport(0, 0, canvas.width, canvas.height);

      pointerRef.current.x += (pointerRef.current.tx - pointerRef.current.x) * 0.045;
      pointerRef.current.y += (pointerRef.current.ty - pointerRef.current.y) * 0.045;

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (now - t0) / 1000);
      gl.uniform2f(uPointer, pointerRef.current.x, pointerRef.current.y);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full block" />;
};

/**
 * Rolling Mechanical Reel Odometer
 * Smooth vertical scrolling digit columns with physical inertia instead of stiff text swaps.
 */
const OdometerCounter = ({ value }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const hundreds = Math.floor(clamped / 100);
  const tens = Math.floor((clamped % 100) / 10);
  const ones = clamped % 10;

  const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

  const renderColumn = (digit, key, showZero = true) => (
    <div
      key={key}
      className="relative h-[1em] overflow-hidden inline-flex flex-col tabular-nums"
      style={{ lineHeight: 1 }}
    >
      <div
        className="flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
        style={{ transform: `translate3d(0, -${digit * 10}%, 0)` }}
      >
        {digits.map((d) => (
          <span
            key={d}
            className="h-[1em] flex items-center justify-center select-none"
            style={{ opacity: !showZero && d === 0 && digit === 0 ? 0 : 1 }}
          >
            {d}
          </span>
        ))}
      </div>
    </div>
  );

  return (
    <div
      className="hero-title-portfolio inline-flex items-baseline text-[4.5rem] sm:text-[6.5rem] md:text-[8rem] tracking-[-0.04em] text-white/95 leading-none select-none"
      aria-label={`${clamped}%`}
    >
      {renderColumn(hundreds, 'h', false)}
      {renderColumn(tens, 't', clamped >= 10)}
      {renderColumn(ones, 'o', true)}
      <span className="ml-1.5 text-lg sm:text-2xl font-sans font-light tracking-normal text-[#38bdf8]/90 self-start mt-2 sm:mt-3">
        %
      </span>
    </div>
  );
};

const TITLE_CHARS = Array.from('PORTFOLIO');
const NAME_WORDS = ['Annas', 'Ridho', 'Sadila'];

export default function WelcomeScreen({ onLoadingComplete }) {
  const [counter, setCounter] = useState(0);
  const [isDone, setIsDone] = useState(false);

  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const primaryPathRef = useRef(null);
  const accentPathRef = useRef(null);
  const charsRef = useRef([]);
  const fillCharsRef = useRef([]);
  const nameWordsRef = useRef([]);
  const signaturePathRef = useRef(null);
  const progressLineRef = useRef(null);
  const counterWrapRef = useRef(null);
  const tlRef = useRef(null);
  const exitingRef = useRef(false);

  useEffect(() => {
    // Warm up Hero critical layers so the curtain lift reveals them with zero pop-in
    const preloadAssets = ['/hero/bg.webp', '/hero/person.webp', '/hero/welcome.webp', '/hero/portfolio.webp'];
    preloadAssets.forEach((src) => {
      const img = new Image();
      img.src = src;
    });

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const ctx = gsap.context(() => {
      // Initial states for SVG morphing liquid curtains (viewBox 0 0 100 100)
      const flatFull = 'M 0 0 L 100 0 L 100 100 Q 50 100 0 100 Z';
      const curvedMidPrimary = 'M 0 0 L 100 0 L 100 18 Q 50 88 0 18 Z';
      const curvedMidAccent = 'M 0 0 L 100 0 L 100 32 Q 50 104 0 32 Z';
      const collapsedTop = 'M 0 0 L 100 0 L 100 0 Q 50 0 0 0 Z';

      gsap.set([primaryPathRef.current, accentPathRef.current], {
        attr: { d: flatFull },
      });

      // Set initial 3D character states
      gsap.set(charsRef.current, {
        yPercent: 120,
        rotateX: -78,
        rotateZ: 5,
        scaleY: 1.28,
        opacity: 0,
        transformOrigin: '50% 100%',
      });

      gsap.set(nameWordsRef.current, {
        yPercent: 115,
        rotate: 4,
        opacity: 0,
      });

      if (signaturePathRef.current) {
        const length = signaturePathRef.current.getTotalLength?.() || 600;
        gsap.set(signaturePathRef.current, {
          strokeDasharray: length,
          strokeDashoffset: length,
        });
      }

      gsap.set(progressLineRef.current, {
        scaleX: 0,
        transformOrigin: '0% 50%',
      });

      gsap.set(counterWrapRef.current, {
        y: 30,
        opacity: 0,
      });

      const progressObj = { value: 0 };

      const playExitReveal = () => {
        if (exitingRef.current) return;
        exitingRef.current = true;

        const exitTl = gsap.timeline({
          onComplete: () => {
            document.body.style.overflow = prevOverflow;
            setIsDone(true);
            onLoadingComplete?.();
          },
        });

        // 1. Characters lift upward in an elastic wave riding the curtain
        exitTl.to(
          charsRef.current,
          {
            yPercent: -125,
            rotateX: 55,
            scaleY: 0.9,
            opacity: 0,
            duration: 0.62,
            stagger: { each: 0.024, from: 'center' },
            ease: 'power3.in',
          },
          0
        );

        exitTl.to(
          [nameWordsRef.current, counterWrapRef.current],
          {
            y: -45,
            opacity: 0,
            duration: 0.48,
            stagger: 0.03,
            ease: 'power3.in',
          },
          0.04
        );

        exitTl.to(
          stageRef.current,
          {
            yPercent: -14,
            opacity: 0,
            duration: 0.68,
            ease: 'power3.inOut',
          },
          0.1
        );

        // 2. Primary dark curtain bends into a deep parabolic liquid arch as it pulls up
        exitTl
          .to(
            primaryPathRef.current,
            {
              attr: { d: curvedMidPrimary },
              duration: 0.52,
              ease: 'power3.in',
            },
            0.14
          )
          .to(
            primaryPathRef.current,
            {
              attr: { d: collapsedTop },
              duration: 0.48,
              ease: 'power4.out',
            },
            0.66
          );

        // 3. Secondary cobalt silk curtain trails right behind for layered depth
        exitTl
          .to(
            accentPathRef.current,
            {
              attr: { d: curvedMidAccent },
              duration: 0.54,
              ease: 'power3.in',
            },
            0.22
          )
          .to(
            accentPathRef.current,
            {
              attr: { d: collapsedTop },
              duration: 0.52,
              ease: 'expo.out',
            },
            0.76
          );
      };

      const tl = gsap.timeline();
      tlRef.current = tl;

      // Act I: Name words & counter glide in + SVG calligraphic arc traces across
      tl.to(
        nameWordsRef.current,
        {
          yPercent: 0,
          rotate: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.07,
          ease: 'expo.out',
        },
        0.12
      );

      tl.to(
        counterWrapRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'expo.out',
        },
        0.18
      );

      if (signaturePathRef.current) {
        tl.to(
          signaturePathRef.current,
          {
            strokeDashoffset: 0,
            duration: 1.9,
            ease: 'power3.inOut',
          },
          0.2
        );
      }

      // Act II: Monumental 3D per-character wave reveal of "PORTFOLIO"
      tl.to(
        charsRef.current,
        {
          yPercent: 0,
          rotateX: 0,
          rotateZ: 0,
          scaleY: 1,
          opacity: 1,
          duration: 1.05,
          stagger: { each: 0.045, from: 'start' },
          ease: 'expo.out',
        },
        0.22
      );

      // Act III: Non-linear organic progress drive (fast launch -> expressive mid breath -> crisp snap to 100)
      tl.to(
        progressObj,
        {
          value: 44,
          duration: 0.85,
          ease: 'power2.out',
          onUpdate: () => setCounter(progressObj.value),
        },
        0.15
      )
        .to(
          progressObj,
          {
            value: 76,
            duration: 0.75,
            ease: 'sine.inOut',
            onUpdate: () => setCounter(progressObj.value),
          },
          1.0
        )
        .to(
          progressObj,
          {
            value: 100,
            duration: 0.65,
            ease: 'expo.out',
            onUpdate: () => setCounter(progressObj.value),
          },
          1.75
        );

      // Synchronize liquid thread line & per-letter luminous fill wave
      tl.to(
        progressLineRef.current,
        {
          scaleX: 1,
          duration: 2.25,
          ease: 'power3.inOut',
        },
        0.15
      );

      tl.fromTo(
        fillCharsRef.current,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.15,
          stagger: { each: 0.065, from: 'start' },
          ease: 'power3.inOut',
        },
        0.65
      );

      // Trigger liquid curtain lift right as 100% settles
      tl.add(() => {
        playExitReveal();
      }, 2.45);
    }, rootRef);

    return () => {
      document.body.style.overflow = prevOverflow;
      ctx.revert();
    };
  }, [onLoadingComplete]);

  // Interactive magnetic hover response on individual letters while loading
  const handleCharEnter = (index) => {
    if (exitingRef.current) return;
    const target = charsRef.current[index];
    if (!target) return;
    gsap.to(target, {
      yPercent: -8,
      scaleY: 1.07,
      duration: 0.35,
      ease: 'back.out(2.2)',
      overwrite: 'auto',
    });
  };

  const handleCharLeave = (index) => {
    if (exitingRef.current) return;
    const target = charsRef.current[index];
    if (!target) return;
    gsap.to(target, {
      yPercent: 0,
      scaleY: 1,
      duration: 0.5,
      ease: 'elastic.out(1, 0.5)',
      overwrite: 'auto',
    });
  };

  const handleInstantEnter = () => {
    if (exitingRef.current) return;
    setCounter(100);
    if (tlRef.current) {
      tlRef.current.timeScale(2.6);
    }
  };

  if (isDone) return null;

  return (
    <div
      ref={rootRef}
      onClick={handleInstantEnter}
      className="fixed inset-0 z-[99999] overflow-hidden select-none cursor-pointer"
      aria-label="Portfolio intro animation"
    >
      {/* ==================== DUAL-LAYER SVG LIQUID BEZIER CURTAINS ==================== */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="splashSilkTrail" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1d4ed8" />
            <stop offset="50%" stopColor="#2c67ed" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>

        {/* Trailing Electric Cobalt Silk Layer */}
        <path ref={accentPathRef} fill="url(#splashSilkTrail)" />

        {/* Primary Deep Midnight Obsidian Curtain */}
        <path ref={primaryPathRef} fill="#030712" />
      </svg>

      {/* ==================== INTERACTIVE STAGE CONTENT ==================== */}
      <div
        ref={stageRef}
        className="relative z-10 w-full h-full flex flex-col justify-between px-6 py-7 sm:px-12 sm:py-10 md:px-16 md:py-12"
      >
        {/* Ambient Liquid Ink Shader Backdrop */}
        <div className="absolute inset-0 -z-20 opacity-85 pointer-events-none">
          <AmbientInkCanvas />
        </div>

        {/* Tactile Analog Film Grain Overlay (Fixed, non-scrolling) */}
        <div
          className="absolute inset-0 -z-10 opacity-[0.045] pointer-events-none mix-blend-overlay"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          }}
        />

        {/* Expressive Calligraphic Orbital Arc SVG (Drawn via GSAP strokeDashoffset) */}
        <svg
          className="absolute inset-0 w-full h-full -z-10 pointer-events-none opacity-40"
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="calligraphicArcGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(44,103,237,0)" />
              <stop offset="45%" stopColor="rgba(56,189,248,0.65)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>
          </defs>
          <path
            ref={signaturePathRef}
            d="M -80 760 C 280 680, 440 160, 760 420 C 1020 630, 1190 210, 1540 110"
            stroke="url(#calligraphicArcGrad)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>

        {/* ==================== TOP ROW: MINIMAL EDITORIAL SIGNATURE ==================== */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            {NAME_WORDS.map((word, idx) => (
              <span key={word} className="inline-block overflow-hidden py-0.5">
                <span
                  ref={(el) => {
                    nameWordsRef.current[idx] = el;
                  }}
                  className="inline-block text-xs sm:text-sm font-medium tracking-[0.18em] uppercase text-white/90"
                >
                  {word}
                </span>
              </span>
            ))}
          </div>

          <span className="text-[11px] sm:text-xs tracking-[0.16em] uppercase text-white/45 hover:text-white/85 transition-colors">
            Click anywhere to enter
          </span>
        </div>

        {/* ==================== CENTERPIECE: 3D SPLIT-CHAR KINETIC TYPOGRAPHY ==================== */}
        <div className="relative my-auto py-8 flex flex-col items-start sm:items-center justify-center">
          <div
            className="flex items-center justify-center flex-wrap sm:flex-nowrap"
            style={{ perspective: '1100px' }}
          >
            {TITLE_CHARS.map((char, index) => (
              <span
                key={`${char}-${index}`}
                onMouseEnter={() => handleCharEnter(index)}
                onMouseLeave={() => handleCharLeave(index)}
                className="relative inline-block overflow-hidden px-[0.015em] py-2"
              >
                <span
                  ref={(el) => {
                    charsRef.current[index] = el;
                  }}
                  className="relative inline-block will-change-transform"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* Base Ghost Stroke Letter */}
                  <span
                    className="hero-title-portfolio block text-[4.8rem] sm:text-[7.8rem] md:text-[10.5rem] lg:text-[13rem] leading-[0.84] tracking-[-0.05em] text-transparent select-none"
                    style={{
                      WebkitTextStroke: '1.5px rgba(255, 255, 255, 0.22)',
                    }}
                  >
                    {char}
                  </span>

                  {/* Liquid Bottom-Up Fill Letter */}
                  <span
                    ref={(el) => {
                      fillCharsRef.current[index] = el;
                    }}
                    aria-hidden="true"
                    className="hero-title-portfolio absolute inset-0 block text-[4.8rem] sm:text-[7.8rem] md:text-[10.5rem] lg:text-[13rem] leading-[0.84] tracking-[-0.05em] bg-gradient-to-b from-white via-white to-[#93c5fd] bg-clip-text text-transparent select-none"
                  >
                    {char}
                  </span>
                </span>
              </span>
            ))}
          </div>
        </div>

        {/* ==================== BOTTOM ROW: THREAD HORIZON & ROLLING ODOMETER ==================== */}
        <div
          ref={counterWrapRef}
          className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"
        >
          {/* Left: Subtle Creative Direction Note & Fluid Progress Thread */}
          <div className="flex flex-col gap-3 max-w-md w-full">
            <div className="flex items-center justify-between text-xs sm:text-sm text-white/60 font-light tracking-wide">
              <span>Creative Developer &amp; Writer</span>
              <span className="text-white/35">Surabaya, ID</span>
            </div>

            {/* Organic Hairline Thread */}
            <div className="relative w-full h-[1px] bg-white/10 overflow-hidden">
              <div
                ref={progressLineRef}
                className="absolute inset-0 bg-gradient-to-r from-[#2c67ed] via-[#38bdf8] to-white origin-left"
              />
            </div>
          </div>

          {/* Right: Rolling Mechanical Reel Odometer */}
          <div className="self-end sm:self-auto">
            <OdometerCounter value={counter} />
          </div>
        </div>
      </div>
    </div>
  );
}
