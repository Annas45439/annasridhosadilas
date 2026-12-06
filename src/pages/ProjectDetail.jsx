import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { ArrowLeft, ChevronRight, CodeXml, Globe, ExternalLink, Layers } from 'lucide-react';

export default function ProjectDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const found = PORTFOLIO_DATA.projects.find(
      (p) => p.slug === slug || p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') === slug
    );
    setProject(found || null);
  }, [slug]);

  if (!project) {
    return (
      <div className="min-h-screen bg-[#030014] flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">Project Tidak Ditemukan</h2>
        <p className="text-sm text-zinc-400 mb-6">Proyek yang Anda cari mungkin tidak ada atau telah dipindahkan.</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>
    );
  }

  const isLongDescription = project.description && project.description.length > 250;

  return (
    <div className="min-h-screen bg-[#030014] text-white relative overflow-hidden">
      {/* Ambient background glowing blobs */}
      <div className="fixed inset-0 pointer-events-none opacity-25">
        <div className="absolute top-0 -left-10 w-96 h-96 bg-cyan-500 rounded-full mix-blend-screen filter blur-[120px] animate-blob" />
        <div className="absolute top-1/4 -right-10 w-96 h-96 bg-blue-600 rounded-full mix-blend-screen filter blur-[140px] animate-blob animation-delay-2000" />
        <div className="absolute -bottom-10 left-1/3 w-96 h-96 bg-indigo-500 rounded-full mix-blend-screen filter blur-[130px] animate-blob animation-delay-4000" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center space-x-2 sm:space-x-4 mb-10 text-sm text-white/60">
          <button
            onClick={() => navigate(-1)}
            className="group inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white font-semibold transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Back</span>
          </button>
          <span>/</span>
          <Link to="/" className="hover:text-white transition-colors">
            Projects
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-white font-medium truncate max-w-[200px] sm:max-w-md">
            {project.title}
          </span>
        </div>

        {/* 2-Column Content Layout */}
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          {/* Left Column: Details */}
          <div className="space-y-8">
            <div>
              <span className="text-xs font-mono font-bold tracking-widest uppercase text-blue-400 bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">
                Featured Case Study
              </span>
              <h1 className="text-3xl sm:text-5xl font-black text-white mt-4 leading-tight">
                {project.title}
              </h1>
            </div>

            {/* Description */}
            <div className="space-y-3">
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed whitespace-pre-line">
                {isLongDescription && !isExpanded
                  ? `${project.description.slice(0, 250)}...`
                  : project.description}
              </p>
              {isLongDescription && (
                <button
                  type="button"
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
                >
                  {isExpanded ? 'Tampilkan lebih sedikit' : 'Lihat selengkapnya'}
                </button>
              )}
            </div>

            {/* Tech Stack List */}
            <div className="space-y-4">
              <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                <CodeXml className="w-4 h-4 text-blue-400" />
                <span>Technologies Used</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {project.tech_stack.map((tech, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs sm:text-sm font-medium text-white/90"
                  >
                    <Layers className="w-3.5 h-3.5 text-blue-400" />
                    <span>{tech}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 flex items-center gap-4">
              {project.link ? (
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/25 transition-all"
                >
                  <Globe className="w-4 h-4" />
                  <span>Open Live Demo</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <div className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 text-zinc-400 font-semibold text-sm cursor-not-allowed">
                  <span>Live Demo Not Public</span>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: High-Res Image Preview */}
          <div className="rounded-3xl overflow-hidden border border-white/15 bg-white/5 shadow-2xl group">
            <img
              src={project.img}
              alt={project.title}
              className="w-full h-auto object-cover transform transition-transform duration-700 group-hover:scale-105"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
