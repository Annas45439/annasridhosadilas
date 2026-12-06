import React from 'react';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 bg-[#030712] py-8 border-t border-white/10 text-center text-xs text-zinc-500">
      <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p>
          © {year}{' '}
          <a
            href="#Home"
            className="font-semibold text-zinc-300 hover:text-blue-400 transition-colors"
          >
            Annas Ridho Sadila
          </a>
          . All Rights Reserved.
        </p>

        <p className="text-[11px] text-zinc-600">
          Designed & Built with React, Tailwind CSS, Framer Motion & GSAP
        </p>
      </div>
    </footer>
  );
}
