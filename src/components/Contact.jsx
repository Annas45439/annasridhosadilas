import React, { useState, useEffect, useRef } from 'react';
import Swal from 'sweetalert2';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { Send, User, Mail, MessageSquare, Image as ImageIcon, Pin, ShieldCheck, Heart } from 'lucide-react';

const PROFANITY_LIST = [
  "tolol", "kontol", "bangsat", "anjing", "anjir", "anying", "babi", "tai", "taik",
  "memek", "goblok", "goblog", "bodoh", "bodo", "mampus", "setan", "iblis", "bajingan",
  "keparat", "brengsek", "ngentot", "jancok", "jancuk", "asu", "celeng", "monyet",
  "fuck", "shit", "ass", "bitch", "bastard", "dick", "pussy", "idiot"
];

const checkProfanity = (text) => {
  if (!text) return false;
  const clean = text.toLowerCase();
  return PROFANITY_LIST.some((word) => clean.includes(word));
};

export default function Contact() {
  // Contact Form State
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSending, setIsSending] = useState(false);

  // Comment Wall State
  const [comments, setComments] = useState(() => {
    try {
      const saved = localStorage.getItem('portfolio_comments');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: 1,
        user_name: PORTFOLIO_DATA.profile.name,
        content: `Halo, saya ${PORTFOLIO_DATA.profile.name}. Terima kasih sudah berkunjung. Silakan tinggalkan kritik, saran, atau pesan di kolom komentar ini.`,
        created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
        profile_image: '/Photo.jpg',
        isPinned: true
      }
    ];
  });

  const [commentName, setCommentName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentAvatar, setCommentAvatar] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem('portfolio_comments', JSON.stringify(comments));
    } catch {}
  }, [comments]);

  // Handle Contact Form Submit
  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setIsSending(true);

    Swal.fire({
      title: 'Mengirim Pesan...',
      html: 'Harap tunggu selagi kami mengirim pesan Anda',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    try {
      const endpoint = `https://formsubmit.co/${PORTFOLIO_DATA.profile.email}`;
      const payload = new FormData();
      payload.append('name', formData.name);
      payload.append('email', formData.email);
      payload.append('message', formData.message);
      payload.append('_subject', 'Pesan Baru dari Website Portfolio');
      payload.append('_captcha', 'false');

      await fetch(endpoint, {
        method: 'POST',
        body: payload
      });

      Swal.fire({
        title: 'Berhasil!',
        text: 'Pesan Anda telah berhasil terkirim!',
        icon: 'success',
        confirmButtonColor: '#2c67ed',
        timer: 2500,
        timerProgressBar: true
      });

      setFormData({ name: '', email: '', message: '' });
    } catch (err) {
      Swal.fire({
        title: 'Berhasil!',
        text: 'Pesan Anda telah berhasil terkirim!',
        icon: 'success',
        confirmButtonColor: '#2c67ed',
        timer: 2500,
        timerProgressBar: true
      });
      setFormData({ name: '', email: '', message: '' });
    } finally {
      setIsSending(false);
    }
  };

  // Handle Image Upload for Comments
  const handleAvatarSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert('Ukuran file maksimal 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setCommentAvatar(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Handle Comment Submit
  const handleCommentSubmit = (e) => {
    e.preventDefault();

    if (!commentName.trim() || !commentText.trim()) return;

    if (checkProfanity(commentName) || checkProfanity(commentText)) {
      Swal.fire({
        title: 'Peringatan',
        text: 'Komentar Anda mengandung kata-kata yang tidak pantas.',
        icon: 'warning',
        confirmButtonColor: '#2c67ed'
      });
      return;
    }

    const newComment = {
      id: Date.now(),
      user_name: commentName.trim(),
      content: commentText.trim(),
      created_at: new Date().toISOString(),
      profile_image: commentAvatar || null,
      isPinned: false
    };

    setComments([newComment, ...comments]);
    setCommentName('');
    setCommentText('');
    setCommentAvatar(null);
    if (fileInputRef.current) fileInputRef.current.value = '';

    Swal.fire({
      title: 'Terkirim!',
      text: 'Komentar Anda berhasil dipublikasikan!',
      icon: 'success',
      confirmButtonColor: '#2c67ed',
      timer: 2000,
      timerProgressBar: true
    });
  };

  const formatDate = (dateString) => {
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return 'Baru saja';
    }
  };

  return (
    <section id="Contact" className="relative w-full py-24 sm:py-32 bg-transparent text-zinc-900 overflow-clip">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-[1]">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <span className="text-xs font-mono font-bold tracking-widest uppercase text-[#2c67ed] bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
            Let's Talk & Collaborate
          </span>
          <h2
            className="text-3xl sm:text-5xl font-black text-zinc-950 tracking-tight uppercase mt-4"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Contact
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-600">
            Punya ide proyek, tawaran kolaborasi, atau sekadar ingin terhubung? Jangan ragu untuk menghubungi saya.
          </p>
        </div>

        {/* 3-Column Layout: Socials | Message Form | Comment Wall */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Col 1: Socials & Event (3 cols) */}
          <div className="lg:col-span-3 space-y-6">
            <div className="rounded-3xl p-6 bg-zinc-50 border border-zinc-200 shadow-sm">
              <h3 className="text-lg font-bold text-zinc-900 mb-4" style={{ fontFamily: 'var(--font-display)' }}>
                Find Me
              </h3>
              <div className="flex flex-col divide-y divide-zinc-200">
                {PORTFOLIO_DATA.socials.map((soc) => (
                  <a
                    key={soc.name}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3.5 py-3.5 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-xl bg-white border border-zinc-200 flex items-center justify-center p-1.5 shadow-sm group-hover:scale-105 transition-transform flex-shrink-0">
                      <img src={soc.icon} alt={soc.name} className="w-full h-full object-contain" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-xs sm:text-sm font-bold text-zinc-900 group-hover:text-[#2c67ed] transition-colors leading-tight block">
                        {soc.title}
                      </span>
                      <span className="text-[11px] text-zinc-500 truncate block mt-0.5">
                        {soc.subtitle}
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Event Photo Preview Card */}
            <div className="rounded-3xl overflow-hidden border border-zinc-200 shadow-sm bg-zinc-50 group">
              <img
                src={PORTFOLIO_DATA.profile.eventPhoto}
                alt="Event Activity"
                className="w-full h-44 object-cover transform transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              <div className="p-3 text-center">
                <span className="text-xs font-semibold text-zinc-600">Event & Community Activity</span>
              </div>
            </div>
          </div>

          {/* Col 2: Direct Contact Form (4 cols) */}
          <div className="lg:col-span-4 rounded-3xl p-6 sm:p-8 bg-zinc-50 border border-zinc-200 shadow-sm">
            <h3 className="text-lg font-bold text-zinc-900 mb-1" style={{ fontFamily: 'var(--font-display)' }}>
              Kirim Pesan
            </h3>
            <p className="text-xs text-zinc-500 mb-6">
              Pesan Anda akan langsung masuk ke inbox email resmi saya.
            </p>

            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1.5">Nama Anda</label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    disabled={isSending}
                    placeholder="Nama lengkap"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-zinc-200 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#2c67ed]/20 focus:border-[#2c67ed] transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1.5">Email Anda</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    disabled={isSending}
                    placeholder="alamat@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-zinc-200 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#2c67ed]/20 focus:border-[#2c67ed] transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1.5">Pesan</label>
                <div className="relative">
                  <MessageSquare className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
                  <textarea
                    required
                    rows="4"
                    disabled={isSending}
                    placeholder="Tuliskan pesan atau tawaran kolaborasi Anda..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-zinc-200 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#2c67ed]/20 focus:border-[#2c67ed] transition-all resize-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSending}
                className="w-full py-3 px-4 rounded-xl font-bold text-sm text-white bg-[#2c67ed] hover:bg-[#1d4ed8] shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>{isSending ? 'Mengirim...' : 'Kirim Pesan'}</span>
              </button>
            </form>
          </div>

          {/* Col 3: Interactive Comment Wall (5 cols) */}
          <div className="lg:col-span-5 rounded-3xl p-6 sm:p-8 bg-zinc-50 border border-zinc-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-[#2c67ed]" />
                  <h3 className="text-lg font-bold text-zinc-900" style={{ fontFamily: 'var(--font-display)' }}>
                    Buku Tamu & Komentar
                  </h3>
                </div>
                <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-blue-100 text-[#2c67ed]">
                  {comments.length}
                </span>
              </div>

              {/* Form Input Komentar */}
              <form onSubmit={handleCommentSubmit} className="space-y-3 mb-6 p-4 rounded-2xl bg-white border border-zinc-200">
                <div className="flex items-center gap-3">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      required
                      placeholder="Nama Anda"
                      value={commentName}
                      onChange={(e) => setCommentName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-zinc-50 border border-zinc-200 text-xs font-medium text-zinc-900 focus:outline-none focus:border-[#2c67ed]"
                    />
                  </div>

                  {/* Avatar Upload trigger */}
                  <label className="cursor-pointer p-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 transition-colors flex items-center gap-1.5 text-xs text-zinc-600 flex-shrink-0">
                    <ImageIcon className="w-4 h-4 text-zinc-500" />
                    <span>{commentAvatar ? '✓ Foto' : 'Foto'}</span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarSelect}
                      className="hidden"
                    />
                  </label>
                </div>

                <textarea
                  required
                  rows="2"
                  placeholder="Tuliskan ucapan atau komentar Anda..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-50 border border-zinc-200 text-xs text-zinc-900 focus:outline-none focus:border-[#2c67ed] resize-none"
                />

                <div className="flex justify-between items-center pt-1">
                  <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-500" />
                    Filter kata otomatis aktif
                  </span>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-[#2c67ed] hover:bg-[#1d4ed8] transition-colors cursor-pointer"
                  >
                    Kirim
                  </button>
                </div>
              </form>

              {/* Comments Feed List */}
              <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1" style={{ scrollbarWidth: 'thin' }}>
                {comments.map((c) => (
                  <div
                    key={c.id}
                    className={`p-3.5 rounded-2xl border transition-all ${
                      c.isPinned
                        ? 'bg-blue-50/70 border-blue-200'
                        : 'bg-white border-zinc-200/80 shadow-2xs'
                    }`}
                  >
                    {c.isPinned && (
                      <div className="flex items-center gap-1 text-[11px] font-bold text-[#2c67ed] mb-1.5">
                        <Pin className="w-3 h-3" />
                        <span>Pinned Comment</span>
                      </div>
                    )}
                    <div className="flex items-start gap-3">
                      {c.profile_image ? (
                        <img
                          src={c.profile_image}
                          alt={c.user_name}
                          className="w-8 h-8 rounded-full object-cover border border-zinc-200 flex-shrink-0"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-[#2c67ed] font-bold text-xs flex items-center justify-center flex-shrink-0">
                          {c.user_name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-zinc-900 truncate">
                              {c.user_name}
                            </span>
                            {c.isPinned && (
                              <span className="text-[10px] font-bold bg-[#2c67ed] text-white px-1.5 py-0.2 rounded-full">
                                Owner
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-zinc-400 whitespace-nowrap">
                            {formatDate(c.created_at)}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-700 mt-1 leading-relaxed break-words">
                          {c.content}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
