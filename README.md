# Portofolio Eka Wahyu Maulidan - Clone Project

Website portofolio interaktif dan modern yang dibangun dengan React, Tailwind CSS, Framer Motion, GSAP, dan WebGL Shader.

---

## 🚀 Fitur Utama

- **⚡ WebGL Electric Beam Preloader Screen:** Animasi shader canvas elektrik dengan loading bar dinamis 0-100% dan transisi blur.
- **🐱 Floating Pill Navbar & Anime Mascot:** Navbar adaptif dengan maskot anime interaktif yang berkedip, tersenyum, dan bereaksi pada interaksi mouse.
- **🏔️ Multi-Layer GSAP ScrollTrigger Parallax:** Efek paralaks 2.5D berlapis (langit & bulan, pegunungan, karakter, dan kanopi hutan) dengan tipografi tegas.
- **📂 3D Interactive Glass Folders:** Kartu folder kaca 3D dengan efek *tilt*, pantulan cahaya (*sheen*), dan preview lembaran dokumen di dalamnya.
- **💼 Tabbed Portfolio & Lightbox:**
  - Tab *Projects*, *Certificates*, dan *Awards*.
  - Modal fullscreen image lightbox untuk sertifikat.
  - Halaman detail proyek dinamis di `/project/:slug`.
- **📸 3D Perspective Photo Gallery:** Galeri foto kegiatan dengan gerakan perspektif sinematik mengikuti scroll.
- **💬 Contact & Interactive Comment Wall:**
  - Kartu sosial media (*LinkedIn*, *Instagram*, *GitHub*, *TikTok*) & dokumentasi foto kegiatan.
  - Formulir pesan terintegrasi email dengan notifikasi SweetAlert2.
  - Buku tamu / komentar interaktif dengan filter kata kasar (*profanity filter*), upload foto avatar, dan sistem *pinned comment*.

---

## 📁 Struktur Direktori

```
EkaWahyu-Portfolio-Project/
├── _analysis_data/           # Data hasil reverse engineering & backup aset
└── portfolio-web/            # Source code proyek web lengkap
    ├── public/
    │   ├── uploads/          # Gambar proyek, sertifikat, & profil
    │   ├── img10.svg         # Parallax Layer 1 (Sky & Moon)
    │   ├── img20.svg         # Parallax Layer 2 (Mountain)
    │   ├── img30.svg         # Parallax Layer 3 (Character)
    │   └── hutan.svg         # Parallax Layer 4 (Forest Foreground)
    ├── src/
    │   ├── components/
    │   │   ├── WelcomeScreen.jsx   # Preloader WebGL Canvas
    │   │   ├── Navbar.jsx          # Floating Pill Navbar + Mascot
    │   │   ├── Hero.jsx            # GSAP Parallax Hero
    │   │   ├── About.jsx           # Education, Experience & Folders
    │   │   ├── GlassFolder.jsx     # 3D Interactive Glass Folder
    │   │   ├── Portfolio.jsx       # Tabbed Projects & Lightbox
    │   │   ├── PhotoGallery.jsx    # 3D Perspective Photo Gallery
    │   │   ├── Contact.jsx         # Socials, Form & Comment Wall
    │   │   └── Footer.jsx          # Footer
    │   ├── data/
    │   │   └── portfolioData.js    # Data teks, proyek, sertifikat, dll.
    │   ├── pages/
    │   │   ├── ProjectDetail.jsx   # Halaman detail proyek
    │   │   └── NotFound.jsx        # Halaman 404
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
```

---

## 💻 Cara Menjalankan Project

1. Buka terminal di folder `portfolio-web`:
   ```bash
   cd "C:\Users\idoyy\Downloads\EkaWahyu-Portfolio-Project\portfolio-web"
   ```

2. Jalankan development server:
   ```bash
   npm run dev
   ```

3. Buka browser di:
   ```
   http://localhost:3000
   ```

---

## 🎨 Cara Kustomisasi Data

Semua data (nama, bio, sosial media, riwayat pendidikan, pengalaman, proyek, dan sertifikat) tersimpan rapi dan terpusat di satu file:
`src/data/portfolioData.js`.

Anda cukup mengedit file tersebut untuk mengubah teks, menambahkan proyek baru, atau mengganti tautan profil.
