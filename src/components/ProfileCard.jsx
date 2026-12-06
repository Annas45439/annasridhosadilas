import React, { useRef, useState } from 'react';
import './ProfileCard.css';
import SplashCursor from './reactbits/SplashCursor';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const EMPTY_CURSOR_MASK = 'radial-gradient(circle at 50% 50%, transparent 0, transparent 0)';

export default function ProfileCard({
  avatarUrl,
  revealUrl,
  alt = '',
  tiltStrength = 8,
  radius = 16,
  enableTilt = true,
  theme = 'dark',
  className = '',
}) {
  const cardRef = useRef(null);
  const tileRef = useRef(null);
  const pendingPointerRef = useRef(null);
  const frameRef = useRef(0);
  const [isRevealed, setIsRevealed] = useState(false);

  const updatePointer = (event) => {
    pendingPointerRef.current = { clientX: event.clientX, clientY: event.clientY };
    if (frameRef.current) return;

    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0;
      const position = pendingPointerRef.current;
      const card = cardRef.current;
      const tile = tileRef.current;
      if (!position || !card || !tile) return;

      const cardRect = card.getBoundingClientRect();
      const tileRect = tile.getBoundingClientRect();
      if (!cardRect.width || !cardRect.height || !tileRect.width || !tileRect.height) return;

      const x = ((position.clientX - cardRect.left) / cardRect.width) * 100;
      const y = ((position.clientY - cardRect.top) / cardRect.height) * 100;
      const revealX = ((position.clientX - tileRect.left) / tileRect.width) * 100;
      const revealY = ((position.clientY - tileRect.top) / tileRect.height) * 100;
      const normalizedX = (x / 50) - 1;
      const normalizedY = (y / 50) - 1;

      const boundedX = clamp(revealX, 0, 100);
      const boundedY = clamp(revealY, 0, 100);
      card.style.setProperty('--pc-frame-pointer-x', `${clamp(x, 0, 100)}%`);
      card.style.setProperty('--pc-frame-pointer-y', `${clamp(y, 0, 100)}%`);
      const maskRadius = Math.min(104, Math.max(64, tileRect.width * 0.3));
      tile.style.setProperty('--pc-pointer-x', `${boundedX}%`);
      tile.style.setProperty('--pc-pointer-y', `${boundedY}%`);
      tile.style.setProperty(
        '--pc-cursor-mask',
        `radial-gradient(circle ${maskRadius}px at ${boundedX}% ${boundedY}%, #000 62%, rgba(0, 0, 0, 0.82) 75%, rgba(0, 0, 0, 0.35) 88%, transparent 100%)`
      );
      card.style.setProperty('--pc-rotate-x', `${enableTilt ? clamp(normalizedY * -tiltStrength, -tiltStrength, tiltStrength) : 0}deg`);
      card.style.setProperty('--pc-rotate-y', `${enableTilt ? clamp(normalizedX * tiltStrength, -tiltStrength, tiltStrength) : 0}deg`);
      setIsRevealed(true);
    });
  };

  const resetPointer = () => {
    pendingPointerRef.current = null;
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    frameRef.current = 0;
    tileRef.current?.style.setProperty('--pc-cursor-mask', EMPTY_CURSOR_MASK);
    cardRef.current?.style.setProperty('--pc-rotate-x', '0deg');
    cardRef.current?.style.setProperty('--pc-rotate-y', '0deg');
    cardRef.current?.style.setProperty('--pc-frame-pointer-x', '50%');
    cardRef.current?.style.setProperty('--pc-frame-pointer-y', '50%');
    setIsRevealed(false);
  };

  return (
    <div
      ref={cardRef}
      className={`profile-card profile-card--${theme === 'light' ? 'light' : 'dark'} ${className}`.trim()}
      onPointerEnter={updatePointer}
      onPointerMove={updatePointer}
      onPointerLeave={resetPointer}
      style={{
        '--pc-pointer-x': '50%',
        '--pc-pointer-y': '50%',
        '--pc-frame-pointer-x': '50%',
        '--pc-frame-pointer-y': '50%',
        '--pc-cursor-mask': EMPTY_CURSOR_MASK,
        '--pc-rotate-x': '0deg',
        '--pc-rotate-y': '0deg',
        '--pc-radius': `${Math.max(0, radius)}px`,
      }}
    >
      <div className="profile-card__body">
        <div ref={tileRef} className="profile-card__tile">
          <img className="profile-card__photo" src={avatarUrl} alt={alt} draggable="false" />
          <div
            className={`profile-card__reveal${isRevealed ? ' is-visible' : ''}`}
            aria-hidden="true"
          >
            <img src={revealUrl} alt="" draggable="false" />
          </div>
          <SplashCursor
            colors={['#ffffff']}
            rainbow={false}
            size={0.55}
            intensity={0.28}
            force={0.65}
            swirl={3}
            trail={0.7}
            clickSplash
            contained
            theme="dark"
            zIndex={4}
          />
          <span
            className={`profile-card__lens${isRevealed ? ' is-visible' : ''}`}
            aria-hidden="true"
          />
          <span className="profile-card__tile-rim" aria-hidden="true" />
        </div>
        <span className="profile-card__rim" aria-hidden="true" />
      </div>
    </div>
  );
}