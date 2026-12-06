import { useEffect, useRef } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { CheckmarkBadge01Icon, FingerPrintIcon } from '@hugeicons/core-free-icons';
import './ReflectiveCard.css';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function parseTint(value) {
  const hex = String(value || '#ffffff').replace('#', '');
  const full = hex.length === 3 ? [...hex].map((digit) => digit + digit).join('') : hex;
  const color = Number.parseInt(full.slice(0, 6), 16);
  return Number.isNaN(color) ? [255, 255, 255] : [(color >> 16) & 255, (color >> 8) & 255, color & 255];
}

export default function ReflectiveCard({
  name = 'Alexander Doe',
  role = 'Senior Developer',
  badge = 'Verified',
  status = 'Active',
  statusColor = '#22c55e',
  idLabel = 'ID number',
  idValue = '8901 2345 6789',
  children,
  theme = 'dark',
  videoSrc,
  webcam = false,
  onWebcamError,
  tint = '#ffffff',
  metalness = 1,
  roughness = 0.3,
  blurStrength = 6,
  grayscale = 1,
  warp = 0.6,
  warpScale = 1,
  shine = 1,
  bevel = 3,
  glare = 0.5,
  enableTilt = true,
  tiltStrength = 12,
  intro = true,
  width = 400,
  height = 500,
  radius = 24,
  className = '',
  style,
}) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const cameraRef = useRef(null);
  const callbackRef = useRef(onWebcamError);
  const settingsRef = useRef({ tint, metalness, roughness, blurStrength, grayscale, warp, warpScale, shine, bevel, glare, theme, intro });
  settingsRef.current = { tint, metalness, roughness, blurStrength, grayscale, warp, warpScale, shine, bevel, glare, theme, intro };
  callbackRef.current = onWebcamError;

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!root || !canvas) return undefined;
    const context = canvas.getContext('2d');
    if (!context) return undefined;

    const pointer = { x: 0.5, y: 0.5, active: false };
    const tiltX = { position: 0, velocity: 0, target: 0 };
    const tiltY = { position: 0, velocity: 0, target: 0 };
    let frame = 0;
    let disposed = false;
    let startTime = performance.now();
    let previousFrameTime = startTime;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const bounds = root.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(bounds.width * ratio));
      canvas.height = Math.max(1, Math.round(bounds.height * ratio));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (now) => {
      frame = 0;
      if (disposed) return;
      const deltaTime = clamp((now - previousFrameTime) / 1000, 0, 0.05);
      previousFrameTime = now;
      const stiffness = 48;
      const damping = 13;
      for (const axis of [tiltX, tiltY]) {
        axis.velocity += (stiffness * (axis.target - axis.position) - damping * axis.velocity) * deltaTime;
        axis.position += axis.velocity * deltaTime;
      }
      root.style.setProperty('--rc-rotate-x', `${tiltX.position.toFixed(3)}deg`);
      root.style.setProperty('--rc-rotate-y', `${tiltY.position.toFixed(3)}deg`);
      const bounds = root.getBoundingClientRect();
      const settings = settingsRef.current;
      const [red, green, blue] = parseTint(settings.tint);
      const motion = reducedMotion ? 0 : (now - startTime) / 1000;
      const px = pointer.x * bounds.width;
      const py = pointer.y * bounds.height;
      context.clearRect(0, 0, bounds.width, bounds.height);
      context.save();
      context.beginPath();
      context.roundRect(0, 0, bounds.width, bounds.height, radius);
      context.clip();

      if (video?.readyState >= 2 && video.videoWidth) {
        const scale = Math.max(bounds.width / video.videoWidth, bounds.height / video.videoHeight);
        const drawWidth = video.videoWidth * scale;
        const drawHeight = video.videoHeight * scale;
        context.filter = `blur(${Math.max(0, settings.blurStrength)}px) grayscale(${clamp(settings.grayscale, 0, 1)})`;
        context.drawImage(video, (bounds.width - drawWidth) / 2, (bounds.height - drawHeight) / 2, drawWidth, drawHeight);
        context.filter = 'none';
        context.fillStyle = `rgba(${red}, ${green}, ${blue}, ${0.34 + 0.18 * (1 - settings.metalness)})`;
        context.fillRect(0, 0, bounds.width, bounds.height);
      } else {
        const studio = context.createLinearGradient(0, 0, bounds.width, bounds.height);
        studio.addColorStop(0, `rgb(${Math.round(red * 0.14)}, ${Math.round(green * 0.15)}, ${Math.round(blue * 0.18)})`);
        studio.addColorStop(0.2, `rgb(${Math.round(red * 0.34)}, ${Math.round(green * 0.35)}, ${Math.round(blue * 0.38)})`);
        studio.addColorStop(0.38, `rgb(${Math.round(red * 0.13)}, ${Math.round(green * 0.14)}, ${Math.round(blue * 0.17)})`);
        studio.addColorStop(0.62, `rgb(${Math.round(red * 0.08)}, ${Math.round(green * 0.09)}, ${Math.round(blue * 0.12)})`);
        studio.addColorStop(0.78, `rgb(${Math.round(red * 0.3)}, ${Math.round(green * 0.31)}, ${Math.round(blue * 0.34)})`);
        studio.addColorStop(1, `rgb(${Math.round(red * 0.1)}, ${Math.round(green * 0.11)}, ${Math.round(blue * 0.14)})`);
        context.fillStyle = studio;
        context.fillRect(0, 0, bounds.width, bounds.height);
        context.save();
        context.globalCompositeOperation = 'screen';
        context.filter = `blur(${Math.max(4, settings.blurStrength * 1.5 + settings.roughness * 8)}px)`;
        context.translate(bounds.width * 0.5, bounds.height * 0.5);
        context.rotate(0.58 + Math.sin(motion * 0.35) * 0.025);
        const bandHeight = bounds.height * 0.26;
        const band = context.createLinearGradient(0, -bandHeight * 0.5, 0, bandHeight * 0.5);
        band.addColorStop(0, 'rgba(255,255,255,0)');
        band.addColorStop(0.22, `rgba(255,255,255,${0.08 * settings.metalness})`);
        band.addColorStop(0.5, `rgba(255,255,255,${0.38 * settings.metalness})`);
        band.addColorStop(0.78, `rgba(255,255,255,${0.1 * settings.metalness})`);
        band.addColorStop(1, 'rgba(255,255,255,0)');
        context.fillStyle = band;
        context.fillRect(-bounds.width * 1.3, -bandHeight * 0.5, bounds.width * 2.6, bandHeight);
        context.restore();
        const softbox = context.createRadialGradient(bounds.width * 0.18, bounds.height * 0.16, 0, bounds.width * 0.18, bounds.height * 0.16, bounds.width * 0.9);
        softbox.addColorStop(0, `rgba(255,255,255,${0.12 * settings.metalness})`);
        softbox.addColorStop(1, 'rgba(255,255,255,0)');
        context.fillStyle = softbox;
        context.fillRect(0, 0, bounds.width, bounds.height);
      }

      const glint = context.createRadialGradient(px, py, 0, px, py, Math.max(bounds.width, bounds.height) * 0.75);
      glint.addColorStop(0, `rgba(255,255,255,${clamp(settings.glare * 0.38, 0, 0.38)})`);
      glint.addColorStop(1, 'rgba(255,255,255,0)');
      context.globalCompositeOperation = 'screen';
      context.fillStyle = glint;
      context.fillRect(0, 0, bounds.width, bounds.height);
      context.restore();

      const settling = Math.abs(tiltX.target - tiltX.position) > 0.002
        || Math.abs(tiltY.target - tiltY.position) > 0.002
        || Math.abs(tiltX.velocity) > 0.002
        || Math.abs(tiltY.velocity) > 0.002;
      if (!reducedMotion && (intro && now - startTime < 1450 || settling || video?.readyState >= 2 && !video.paused)) {
        frame = requestAnimationFrame(draw);
      }
    };

    const wake = () => {
      if (!frame && !disposed) frame = requestAnimationFrame(draw);
    };
    const onPointerMove = (event) => {
      const bounds = root.getBoundingClientRect();
      pointer.x = clamp((event.clientX - bounds.left) / bounds.width, 0, 1);
      pointer.y = clamp((event.clientY - bounds.top) / bounds.height, 0, 1);
      pointer.active = true;
      root.style.setProperty('--rc-glare-x', `${pointer.x * 100}%`);
      root.style.setProperty('--rc-glare-y', `${pointer.y * 100}%`);
      if (enableTilt && !reducedMotion) {
        tiltX.target = (0.5 - pointer.y) * tiltStrength;
        tiltY.target = (pointer.x - 0.5) * tiltStrength;
      }
      wake();
    };
    const onPointerLeave = () => {
      pointer.active = false;
      tiltX.target = 0;
      tiltY.target = 0;
      wake();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    root.addEventListener('pointermove', onPointerMove);
    root.addEventListener('pointerleave', onPointerLeave);
    if (video) {
      video.addEventListener('loadeddata', wake);
      video.addEventListener('error', wake);
      video.src = videoSrc || '';
      if (videoSrc) video.play().catch(() => {});
    }
    wake();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      root.removeEventListener('pointermove', onPointerMove);
      root.removeEventListener('pointerleave', onPointerLeave);
      video?.removeEventListener('loadeddata', wake);
      video?.removeEventListener('error', wake);
      video?.pause();
    };
  }, [videoSrc, enableTilt, tiltStrength, radius, intro]);

  useEffect(() => {
    if (!webcam) return undefined;
    const camera = cameraRef.current;
    if (!camera || !navigator.mediaDevices?.getUserMedia) {
      callbackRef.current?.(new Error('Camera access is not available in this browser.'));
      return undefined;
    }
    let stream;
    let cancelled = false;
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      .then((result) => {
        if (cancelled) return result.getTracks().forEach((track) => track.stop());
        stream = result;
        camera.srcObject = result;
        camera.play().catch(() => {});
      })
      .catch((error) => callbackRef.current?.(error));
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((track) => track.stop());
      if (camera) camera.srcObject = null;
    };
  }, [webcam]);

  const cardStyle = {
    '--rc-width': typeof width === 'number' ? `${width}px` : width,
    '--rc-height': typeof height === 'number' ? `${height}px` : height,
    '--rc-radius': `${radius}px`,
    '--rc-metalness': clamp(metalness, 0, 1),
    '--rc-roughness': clamp(roughness, 0, 1),
    '--rc-shine': clamp(shine, 0, 3),
    '--rc-bevel': `${clamp(bevel, 0, 16)}px`,
    '--rc-status': statusColor,
    ...style,
  };

  return (
    <div ref={rootRef} className={`reflective-card reflective-card--${theme === 'light' ? 'light' : 'dark'} ${className}`.trim()} style={cardStyle}>
      <div className="reflective-card__body">
        <canvas ref={canvasRef} className="reflective-card__canvas" aria-hidden="true" />
        <div className={`reflective-card__content${children ? ' reflective-card__content--custom' : ''}`}>
          {children ?? (
            <>
              <div className="reflective-card__header">
                <span className="reflective-card__badge"><HugeiconsIcon icon={CheckmarkBadge01Icon} size={16} />{badge}</span>
                <span className="reflective-card__status"><span className="reflective-card__dot" />{status}</span>
              </div>
              <div className="reflective-card__identity">
                <h3 className="reflective-card__name">{name}</h3>
                <p className="reflective-card__role">{role}</p>
              </div>
              <div className="reflective-card__footer">
                <div className="reflective-card__id"><span className="reflective-card__label">{idLabel}</span><span className="reflective-card__value">{idValue}</span></div>
                <span className="reflective-card__tile"><HugeiconsIcon icon={FingerPrintIcon} size={22} /></span>
              </div>
            </>
          )}
        </div>
        <span className="reflective-card__rim" />
      </div>
      <video ref={videoRef} className="reflective-card__media" muted loop playsInline aria-hidden="true" />
      <video ref={cameraRef} className="reflective-card__media" muted playsInline aria-hidden="true" />
    </div>
  );
}