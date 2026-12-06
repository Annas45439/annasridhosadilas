import React, { useRef, useEffect } from "react";

/**
 * GridMotion Background (ReactBits Grid-Motion inspired)
 * Subtle animated grid dots that react to mouse proximity.
 */
export default function GridMotion({
  rows = 12,
  cols = 20,
  dotSize = 2,
  color = "rgba(44,103,237,0.25)",
  hoverColor = "rgba(44,103,237,0.7)",
  hoverRadius = 80,
  className = "",
  style = {},
}) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const mouseRef = useRef({ x: -9999, y: -9999 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w, h;

    const resize = () => {
      w = canvas.parentElement?.offsetWidth || window.innerWidth;
      h = canvas.parentElement?.offsetHeight || window.innerHeight;
      canvas.width = w;
      canvas.height = h;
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

    const animate = () => {
      time += 0.016;
      ctx.clearRect(0, 0, w, h);

      const spacingX = w / (cols + 1);
      const spacingY = h / (rows + 1);

      for (let row = 1; row <= rows; row++) {
        for (let col = 1; col <= cols; col++) {
          const baseX = col * spacingX;
          const baseY = row * spacingY;

          // Subtle wave displacement
          const wave = Math.sin(time * 1.2 + col * 0.3 + row * 0.2) * 3;
          const x = baseX + wave;
          const y = baseY + Math.cos(time * 0.8 + row * 0.4) * 2;

          // Mouse proximity
          const dx = mouseRef.current.x - x;
          const dy = mouseRef.current.y - y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const influence = Math.max(0, 1 - dist / hoverRadius);

          // Scale and color based on proximity
          const r = dotSize + influence * 4;
          const alpha = 0.15 + influence * 0.85;

          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fillStyle = influence > 0.1 ? hoverColor : color;
          ctx.globalAlpha = alpha;
          ctx.fill();

          // Draw subtle connecting lines to neighbors on hover
          if (influence > 0.3) {
            ctx.strokeStyle = hoverColor;
            ctx.lineWidth = 0.5;
            ctx.globalAlpha = influence * 0.3;
            // Right neighbor
            if (col < cols) {
              const nx = (col + 1) * spacingX + Math.sin(time * 1.2 + (col + 1) * 0.3 + row * 0.2) * 3;
              const ny = row * spacingY + Math.cos(time * 0.8 + row * 0.4) * 2;
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineTo(nx, ny);
              ctx.stroke();
            }
            // Bottom neighbor
            if (row < rows) {
              const nx = col * spacingX + Math.sin(time * 1.2 + col * 0.3 + (row + 1) * 0.2) * 3;
              const ny = (row + 1) * spacingY + Math.cos(time * 0.8 + (row + 1) * 0.4) * 2;
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineTo(nx, ny);
              ctx.stroke();
            }
          }
        }
      }

      ctx.globalAlpha = 1;
      animRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", handleMouse);
      canvas.removeEventListener("mouseleave", handleLeave);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [rows, cols, dotSize, color, hoverColor, hoverRadius]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 0,
        ...style,
      }}
      aria-hidden="true"
    />
  );
}
