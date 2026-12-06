import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Folder, ArrowRight, ExternalLink } from 'lucide-react';

export default function GlassFolder({
  label = 'Folder',
  meta = 0,
  files = [],
  actionLabel = 'Explore All',
  onSelect
}) {
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setRotateX(-y * 0.08);
    setRotateY(x * 0.08);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      onClick={onSelect}
      className="relative cursor-pointer select-none group w-full max-w-[340px] perspective-[1000px]"
    >
      <motion.div
        animate={{
          rotateX,
          rotateY,
          scale: isHovered ? 1.03 : 1
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative rounded-3xl p-6 bg-gradient-to-b from-white/[0.12] to-white/[0.03] border border-white/20 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden"
      >
        {/* Dynamic glossy sheen overlay */}
        <div
          className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{ transform: `translate(${rotateY * 2}px, ${rotateX * 2}px)` }}
        />

        {/* Top Folder Tab Shape Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-all duration-300">
              <Folder className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">
                {label}
              </h3>
              <p className="text-xs text-zinc-400 font-medium">Interactive Folder</p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-white/10 text-white/90 border border-white/15">
            {meta} {label === 'Projects' ? 'Items' : 'Files'}
          </span>
        </div>

        {/* Floating Paper Preview Sheets Inside */}
        <div className="relative h-28 my-2 flex items-center justify-center">
          {/* Sheet 1 (Back) */}
          <motion.div
            animate={{
              y: isHovered ? -16 : 0,
              rotate: isHovered ? -8 : -3,
              scale: isHovered ? 0.96 : 0.92
            }}
            transition={{ type: 'spring', stiffness: 280, damping: 20 }}
            className="absolute w-44 h-24 rounded-xl bg-gradient-to-br from-zinc-700 to-zinc-900 border border-white/10 shadow-lg opacity-60 overflow-hidden"
          />

          {/* Sheet 2 (Middle) */}
          <motion.div
            animate={{
              y: isHovered ? -10 : 0,
              rotate: isHovered ? 6 : 2,
              scale: isHovered ? 0.98 : 0.95
            }}
            transition={{ type: 'spring', stiffness: 280, damping: 20 }}
            className="absolute w-48 h-24 rounded-xl bg-gradient-to-br from-zinc-800 to-zinc-950 border border-white/15 shadow-xl opacity-80 overflow-hidden"
          />

          {/* Sheet 3 (Front / Cover) */}
          <motion.div
            animate={{
              y: isHovered ? -4 : 0,
              rotate: isHovered ? 0 : 0,
              scale: isHovered ? 1.02 : 1
            }}
            transition={{ type: 'spring', stiffness: 280, damping: 20 }}
            className="absolute w-52 h-26 rounded-xl bg-[#090d16] border border-blue-500/30 p-2.5 shadow-2xl flex flex-col justify-between overflow-hidden"
          >
            {files[0]?.img ? (
              <img
                src={files[0].img}
                alt={files[0].title || 'preview'}
                className="w-full h-14 object-cover rounded-lg opacity-85"
              />
            ) : (
              <div className="w-full h-14 bg-white/5 rounded-lg flex items-center justify-center text-xs text-zinc-500 font-mono">
                DOCUMENT
              </div>
            )}
            <div className="flex items-center justify-between text-[11px] text-zinc-300 font-medium px-1">
              <span className="truncate max-w-[120px]">
                {files[0]?.title || 'Preview File'}
              </span>
              <span className="text-blue-400 text-[10px]">Open</span>
            </div>
          </motion.div>
        </div>

        {/* Bottom Action Footer */}
        <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-zinc-300 group-hover:text-white transition-colors">
          <span>{actionLabel}</span>
          <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform text-blue-400" />
        </div>
      </motion.div>
    </div>
  );
}
