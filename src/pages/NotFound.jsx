import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#030014] text-white flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-7xl sm:text-9xl font-black text-blue-500 mb-2">404</h1>
      <h2 className="text-2xl sm:text-3xl font-bold mb-4">Oops! Halaman Tidak Ditemukan</h2>
      <p className="text-sm sm:text-base text-zinc-400 max-w-md mb-8">
        Halaman yang Anda cari mungkin telah dipindahkan, dihapus, atau tidak pernah ada.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition-all"
      >
        <Home className="w-4 h-4" />
        <span>Kembali ke Beranda</span>
      </Link>
    </div>
  );
}
