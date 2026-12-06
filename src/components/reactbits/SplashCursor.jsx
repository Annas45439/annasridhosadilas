import { useEffect, useRef } from 'react';
import './SplashCursor.css';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const toRgba = (color, alpha) => {
  const hex = color.replace('#', '');
  const expanded = hex.length === 3 ? [...hex].map((character) => character + character).join('') : hex;
  const value = Number.parseInt(expanded.slice(0, 6), 16);
  if (Number.isNaN(value)) return `rgba(255, 255, 255, ${alpha})`;
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
};

export default function SplashCursor({
  colors = ['#4f8cff', '#2dd4bf', '#ffd166'],
  rainbow = true,
  intensity = 0.42,
  size = 0.7,
  force = 0.8,
  swirl = 3,
  trail = 0.9,
  clickSplash = true,
  contained = true,
  theme = 'dark',
  zIndex = 4,
  className = '',
  style,
}) {
  const canvasRef = useRef(null);
  const settingsRef = useRef({ colors, rainbow, intensity, size, force, swirl, trail, clickSplash, theme });
  settingsRef.current = { colors, rainbow, intensity, size, force, swirl, trail, clickSplash, theme };

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    const context = canvas?.getContext('2d');
    if (!canvas || !parent || !context) return undefined;

    const particles = [];
    const pointer = { x: 0, y: 0, hue: 0, active: false };
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let disposed = false;

    const resize = () => {
      const bounds = parent.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(bounds.width * pixelRatio));
      canvas.height = Math.max(1, Math.round(bounds.height * pixelRatio));
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const addParticle = (x, y, velocityX, velocityY, hue, scale = 1) => {
      const settings = settingsRef.current;
      const angle = Math.random() * Math.PI * 2;
      const drift = Math.random() * 1.8;
      particles.push({
        x,
        y,
        vx: velocityX * 0.12 + Math.cos(angle) * drift,
        vy: velocityY * 0.12 + Math.sin(angle) * drift,
        hue,
        radius: (12 + Math.random() * 18) * settings.size * scale,
        life: 1,
        decay: 1 / (65 * Math.max(0.25, settings.trail)),
        curl: Math.random() * Math.PI * 2,
      });
    };

    const scheduleFrame = () => {
      if (!frame && !disposed) frame = requestAnimationFrame(draw);
    };

    const draw = () => {
      frame = 0;
      if (disposed) return;
      const bounds = parent.getBoundingClientRect();
      context.clearRect(0, 0, bounds.width, bounds.height);
      context.globalCompositeOperation = settingsRef.current.theme === 'light' ? 'multiply' : 'screen';

      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index];
        particle.curl += 0.035 * settingsRef.current.swirl;
        particle.vx += Math.cos(particle.curl) * 0.025;
        particle.vy += Math.sin(particle.curl) * 0.025;
        particle.x += particle.vx * settingsRef.current.force;
        particle.y += particle.vy * settingsRef.current.force;
        particle.vx *= 0.985;
        particle.vy *= 0.985;
        particle.life -= particle.decay;

        if (particle.life <= 0) {
          particles.splice(index, 1);
          continue;
        }

        const radius = particle.radius * (0.72 + (1 - particle.life) * 0.35);
        const alpha = clamp(particle.life * settingsRef.current.intensity, 0, 0.55);
        const gradient = context.createRadialGradient(particle.x, particle.y, 0, particle.x, particle.y, radius);
        const centerColor = settingsRef.current.rainbow
          ? `hsla(${particle.hue}, 100%, 70%, ${alpha})`
          : toRgba(settingsRef.current.colors[0] || '#ffffff', alpha);
        const midColor = settingsRef.current.rainbow
          ? `hsla(${particle.hue}, 100%, 58%, ${alpha * 0.55})`
          : toRgba(settingsRef.current.colors[0] || '#ffffff', alpha * 0.55);
        gradient.addColorStop(0, centerColor);
        gradient.addColorStop(0.35, midColor);
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        context.fillStyle = gradient;
        context.beginPath();
        context.arc(particle.x, particle.y, radius, 0, Math.PI * 2);
        context.fill();
      }

      context.globalCompositeOperation = 'source-over';
      if (particles.length) scheduleFrame();
    };

    const getPoint = (event) => {
      const bounds = canvas.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      if (!bounds.width || !bounds.height || (contained && (x < 0 || y < 0 || x > bounds.width || y > bounds.height))) return null;
      return { x, y };
    };

    const onPointerMove = (event) => {
      if (reducedMotion) return;
      const point = getPoint(event);
      if (!point) {
        pointer.active = false;
        return;
      }

      const previousX = pointer.x;
      const previousY = pointer.y;
      const distance = pointer.active ? Math.hypot(point.x - previousX, point.y - previousY) : 0;
      const steps = clamp(Math.ceil(distance / 9), 1, 7);
      const hue = settingsRef.current.rainbow
        ? (pointer.hue + Math.max(24, distance * 1.7)) % 360
        : pointer.hue;
      pointer.hue = hue;

      for (let step = 1; step <= steps; step += 1) {
        const progress = step / steps;
        const x = previousX + (point.x - previousX) * progress;
        const y = previousY + (point.y - previousY) * progress;
        addParticle(x, y, point.x - previousX, point.y - previousY, hue + step * 7);
        if (distance > 4) addParticle(x, y, point.x - previousX, point.y - previousY, hue - step * 8, 0.68);
      }

      pointer.x = point.x;
      pointer.y = point.y;
      pointer.active = true;
      scheduleFrame();
    };

    const onPointerDown = (event) => {
      if (reducedMotion || !settingsRef.current.clickSplash) return;
      const point = getPoint(event);
      if (!point) return;
      const hue = pointer.hue;
      for (let index = 0; index < 18; index += 1) {
        const angle = (index / 18) * Math.PI * 2;
        addParticle(point.x, point.y, Math.cos(angle) * 10, Math.sin(angle) * 10, hue + index * 12, 1.2);
      }
      scheduleFrame();
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(parent);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [contained]);

  return (
    <div
      className={`splash-cursor ${className}`.trim()}
      style={{ zIndex, ...style }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="splash-cursor__canvas" />
    </div>
  );
}