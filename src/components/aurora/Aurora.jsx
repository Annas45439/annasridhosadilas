import React, { useRef, useEffect, useCallback } from "react";
import "./aurora.css";

/**
 * Aurora Background Effect (ReactBits-inspired)
 * Renders flowing, soft northern-lights mesh gradient blobs on a canvas.
 * Uses WebGL-like radial gradient blending with smooth noise movement.
 */
export default function Aurora({
  colorStops = null,
  speed = 0.5,
  blend = 0.6,
  amplitude = 1.0,
  dark = true,
  style = {},
  className = "",
}) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const blobsRef = useRef([]);
  const mouseRef = useRef({ x: -9999, y: -9999 });

  const getColors = useCallback(
    (isDark) => {
      if (colorStops) {
        return colorStops.map((hex) => {
          const r = parseInt(hex.slice(1, 3), 16);
          const g = parseInt(hex.slice(3, 5), 16);
          const b = parseInt(hex.slice(5, 7), 16);
          return { r, g, b, a: 0.15 };
        });
      }
      if (isDark) {
        return [
          { r: 82, g: 39, b: 255, a: 0.22 },  // violet
          { r: 30, g: 80, b: 220, a: 0.18 },   // royal blue
          { r: 0, g: 180, b: 200, a: 0.12 },   // teal
          { r: 120, g: 40, b: 200, a: 0.14 },   // purple
          { r: 10, g: 140, b: 255, a: 0.10 },   // sky blue
        ];
      }
      return [
        { r: 100, g: 160, b: 255, a: 0.08 },  // soft blue
        { r: 200, g: 140, b: 255, a: 0.06 },  // lavender
        { r: 60, g: 200, b: 220, a: 0.05 },   // cyan
        { r: 255, g: 200, b: 130, a: 0.04 },  // warm peach
        { r: 180, g: 220, b: 255, a: 0.05 },  // ice blue
      ];
    },
    [colorStops]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w, h;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.parentElement?.offsetWidth || window.innerWidth;
      h = canvas.parentElement?.offsetHeight || window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    // Initialize blobs
    const colors = getColors(dark);
    blobsRef.current = colors.map((c, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * speed * 0.8,
      vy: (Math.random() - 0.5) * speed * 0.8,
      radius: (180 + Math.random() * 280) * amplitude,
      color: c,
      phase: Math.random() * Math.PI * 2,
      freq: 0.3 + Math.random() * 0.4,
    }));

    const handleMouse = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current.x = e.clientX - rect.left;
      mouseRef.current.y = e.clientY - rect.top;
    };
    const handleMouseLeave = () => {
      mouseRef.current.x = -9999;
      mouseRef.current.y = -9999;
    };
    canvas.addEventListener("mousemove", handleMouse);
    canvas.addEventListener("mouseleave", handleMouseLeave);

    let time = 0;
    const animate = () => {
      time += 0.016;
      ctx.clearRect(0, 0, w, h);

      // Global composite for soft blending
      ctx.globalCompositeOperation = "lighter";

      for (const blob of blobsRef.current) {
        // Oscillating drift movement (aurora-like sway)
        const sway = Math.sin(time * blob.freq + blob.phase) * 1.5 * amplitude;
        blob.x += blob.vx + sway * 0.3;
        blob.y += blob.vy + Math.cos(time * blob.freq * 0.7 + blob.phase) * 0.4;

        // Mouse attraction (subtle)
        if (mouseRef.current.x > 0) {
          const dx = mouseRef.current.x - blob.x;
          const dy = mouseRef.current.y - blob.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 400) {
            blob.x += dx * 0.003 * blend;
            blob.y += dy * 0.003 * blend;
          }
        }

        // Wrap around edges smoothly
        if (blob.x < -blob.radius) blob.x = w + blob.radius * 0.5;
        if (blob.x > w + blob.radius) blob.x = -blob.radius * 0.5;
        if (blob.y < -blob.radius) blob.y = h + blob.radius * 0.5;
        if (blob.y > h + blob.radius) blob.y = -blob.radius * 0.5;

        // Pulsing radius
        const pulseR = blob.radius + Math.sin(time * 0.5 + blob.phase) * 30 * amplitude;

        // Draw radial gradient blob
        const grad = ctx.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, pulseR);
        const { r, g, b, a } = blob.color;
        grad.addColorStop(0, `rgba(${r},${g},${b},${a * blend * 1.2})`);
        grad.addColorStop(0.35, `rgba(${r},${g},${b},${a * blend * 0.7})`);
        grad.addColorStop(0.7, `rgba(${r},${g},${b},${a * blend * 0.2})`);
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`);

        ctx.beginPath();
        ctx.arc(blob.x, blob.y, pulseR, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      ctx.globalCompositeOperation = "source-over";
      animRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", handleMouse);
      canvas.removeEventListener("mouseleave", handleMouseLeave);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [dark, speed, blend, amplitude, getColors]);

  return (
    <canvas
      ref={canvasRef}
      className={`aurora-canvas ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
}
