import React, { useRef, useEffect, useCallback } from "react";

/**
 * Mosaic Waves Background (ReactBits-inspired)
 * Renders a grid of animated tiles that ripple in smooth wave patterns.
 * Includes mouse interaction for an interactive hover glow effect.
 */
export default function MosaicWaves({
  cols = 20,
  rows = 12,
  gap = 2,
  speed = 0.8,
  baseColor = [44, 103, 237],      // --col-blue  #2c67ed
  waveColor = [100, 160, 255],     // lighter blue accent
  accentColor = [120, 40, 200],    // purple pop
  bgColor = "#030712",
  baseOpacity = 0.06,
  waveOpacity = 0.28,
  mouseRadius = 180,
  mouseGlow = 0.55,
  className = "",
  style = {},
}) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const mouseRef = useRef({ x: -9999, y: -9999 });

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let w = canvas.parentElement?.offsetWidth || window.innerWidth;
    let h = canvas.parentElement?.offsetHeight || window.innerHeight;

    const resize = () => {
      w = canvas.parentElement?.offsetWidth || window.innerWidth;
      h = canvas.parentElement?.offsetHeight || window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const handleMouse = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current.x = e.clientX - rect.left;
      mouseRef.current.y = e.clientY - rect.top;
    };
    const handleLeave = () => {
      mouseRef.current.x = -9999;
      mouseRef.current.y = -9999;
    };
    canvas.addEventListener("mousemove", handleMouse);
    canvas.addEventListener("mouseleave", handleLeave);

    let time = 0;

    const draw = () => {
      time += 0.012 * speed;
      ctx.clearRect(0, 0, w, h);

      const tileW = (w - gap * (cols - 1)) / cols;
      const tileH = (h - gap * (rows - 1)) / rows;

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = col * (tileW + gap);
          const y = row * (tileH + gap);
          const cx = x + tileW / 2;
          const cy = y + tileH / 2;

          // Multi-layered wave calculation for organic feel
          const wave1 = Math.sin(col * 0.35 + time * 1.2) * 0.5 + 0.5;
          const wave2 = Math.sin(row * 0.45 + time * 0.9 + 1.5) * 0.5 + 0.5;
          const wave3 = Math.sin((col + row) * 0.22 + time * 1.6) * 0.5 + 0.5;
          const wave4 = Math.sin(col * 0.15 - row * 0.2 + time * 0.7 + 3.0) * 0.5 + 0.5;

          // Combine waves
          const waveVal = (wave1 * 0.35 + wave2 * 0.25 + wave3 * 0.25 + wave4 * 0.15);

          // Mouse proximity glow
          let mouseFactor = 0;
          const mx = mouseRef.current.x;
          const my = mouseRef.current.y;
          if (mx > 0) {
            const dx = cx - mx;
            const dy = cy - my;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < mouseRadius) {
              mouseFactor = (1 - dist / mouseRadius) * mouseGlow;
            }
          }

          // Blend base → wave → accent colors based on wave value
          let r, g, b;
          if (waveVal < 0.5) {
            const t = waveVal * 2;
            r = baseColor[0] + (waveColor[0] - baseColor[0]) * t;
            g = baseColor[1] + (waveColor[1] - baseColor[1]) * t;
            b = baseColor[2] + (waveColor[2] - baseColor[2]) * t;
          } else {
            const t = (waveVal - 0.5) * 2;
            r = waveColor[0] + (accentColor[0] - waveColor[0]) * t;
            g = waveColor[1] + (accentColor[1] - waveColor[1]) * t;
            b = waveColor[2] + (accentColor[2] - waveColor[2]) * t;
          }

          // Mouse influence: brighten toward white
          if (mouseFactor > 0) {
            r = r + (255 - r) * mouseFactor * 0.6;
            g = g + (255 - g) * mouseFactor * 0.5;
            b = b + (255 - b) * mouseFactor * 0.3;
          }

          // Opacity: base + wave contribution + mouse glow
          const alpha = baseOpacity + waveVal * (waveOpacity - baseOpacity) + mouseFactor * 0.35;

          // Tile scale pulse (subtle)
          const scalePulse = 1 + waveVal * 0.04 + mouseFactor * 0.08;
          const drawW = tileW * scalePulse;
          const drawH = tileH * scalePulse;
          const drawX = cx - drawW / 2;
          const drawY = cy - drawH / 2;

          // Corner radius
          const radius = Math.min(drawW, drawH) * 0.18;

          ctx.globalAlpha = Math.min(alpha, 1);
          ctx.fillStyle = `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
          ctx.beginPath();
          ctx.roundRect(drawX, drawY, drawW, drawH, radius);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      animRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", handleMouse);
      canvas.removeEventListener("mouseleave", handleLeave);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [cols, rows, gap, speed, baseColor, waveColor, accentColor, baseOpacity, waveOpacity, mouseRadius, mouseGlow]);

  useEffect(() => {
    const cleanup = animate();
    return cleanup;
  }, [animate]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "auto",
        zIndex: 0,
        ...style,
      }}
      aria-hidden="true"
    />
  );
}

