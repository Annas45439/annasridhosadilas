# Master Prompt & Spesifikasi Redesign Splash Screen (`WelcomeScreen.jsx`)
> **Gunakan file `.md` ini sebagai prompt langsung untuk AI Agent Anda** jika ingin memodifikasi, mengembangkan ulang, atau mengkustomisasi animasi preloader/splash screen agar terasa **organik, fluid, sinematik (kelas studio kreatif seperti Lusion / Studio Freight / Dennis Snellenberg)** dan **100% bebas dari kesan kaku atau "AI-slop"**.

---

## Mengapa Desain Sebelumnya Terlihat Kaku & "Seperti AI"? (Anti-Patterns yang Dilarang)
Saat membuat atau memodifikasi `src/components/WelcomeScreen.jsx`, **JANGAN PERNAH** menggunakan elemen klise buatan AI berikut:
1. **Dilarang memakai teks HUD Sci-Fi Palsu**: Jangan gunakan `SYS.01`, `CALIBRATING VISUAL ENGINE`, `ESTABLISHING NEURAL HORIZON`, koordinat GPS palsu (`07°39'S`), atau istilah pseudo-teknis.
2. **Dilarang memakai Pill Badge Generik di Tengah**: Jangan taruh badge kapsul `CREATIVE PORTFOLIO EXPERIENCE` dengan titik lampu berkedip di atas judul.
3. **Dilarang memakai Lingkaran Putar Dashed SVG (Astrolabe/Radar Kaku)**: Lingkaran garis putus-putus yang berputar konstan di belakang teks membuat tampilan terlihat seperti template AI generik.
4. **Dilarang memakai Transisi Balok Kaku (`grid-cols-5`)**: Tirai kolom vertikal yang bergeser naik-turun secara kaku memotong layar secara mekanis dan tidak menyatu dengan foto Hero di bawahnya.

---

## Arsitektur Desain Baru (Organic, Fluid & Kinetic)

Komponen `src/components/WelcomeScreen.jsx` menggunakan **GSAP Timeline (`gsap.context`)**, **3D Split-Character Kinetic Typography**, **Mechanical Reel Odometer**, serta **Dual-Layer SVG Morphing Bezier Liquid Curtain**:

### 1. Dual-Layer Morphing SVG Liquid Bezier Curtain (Transisi Pembuka Cair)
Alih-alih menggunakan kolom kotak-kotak atau sekadar `opacity: 0`, latar belakang splash screen dibungkus dalam `<svg viewBox="0 0 100 100" preserveAspectRatio="none">` dengan dua `<path>` berlapis:
- **Path Utama (`#030712` Obsidian)** dan **Path Aksen (`#2c67ed` → `#38bdf8` Cobalt Silk Trail)**.
- **State Awal (Menutup Layar)**:
  ```
  M 0 0 L 100 0 L 100 100 Q 50 100 0 100 Z
  ```
- **State Tarikan Tengah (Melengkung Elastis seperti Kain Sutra / Cairan)**:
  ```
  M 0 0 L 100 0 L 100 18 Q 50 88 0 18 Z
  ```
- **State Akhir (Terbuka Penuh ke Atas Menyingkap Hero)**:
  ```
  M 0 0 L 100 0 L 100 0 Q 50 0 0 0 Z
  ```
- Path kedua (`accentPathRef`) bergerak dengan jeda `~0.08s` di belakang path utama sehingga menghasilkan efek sapuan pita cahaya biru elektrik yang organik saat membuka foto Hero (`/hero/person.webp`).

### 2. 3D Split-Character Kinetic Typography (`PORTFOLIO`)
- Setiap huruf dari kata `PORTFOLIO` (`font-family: 'Extenda 40 Hecto'`) dipecah menjadi elemen karakter independen di dalam mask `overflow-hidden` dengan `perspective: 1100px`.
- **Animasi Masuk (GSAP Stagger)**:
  - Mulai dari `yPercent: 120, rotateX: -78, rotateZ: 5, scaleY: 1.28, opacity: 0`
  - Meluncur masuk ke `yPercent: 0, rotateX: 0, rotateZ: 0, scaleY: 1, opacity: 1` menggunakan `ease: 'expo.out'` dan `stagger: { each: 0.045, from: 'start' }`.
- **Dual-Layer Liquid Fill per Karakter**:
  - Layer belakang: outline tipis transparan (`-webkit-text-stroke: 1.5px rgba(255,255,255,0.22)`).
  - Layer depan: teks putih-biru yang terisi mengalir dari bawah ke atas per huruf (`clipPath: inset(100% 0% 0% 0%)` → `inset(0% 0% 0% 0%)`) secara bergelombang.
- **Interaksi Hover Magnetik**:
  - Saat kursor menyentuh huruf mana pun selama loading, huruf tersebut melompat halus (`yPercent: -8, scaleY: 1.07, ease: 'back.out(2.2)'`) dan memantul kembali dengan `elastic.out(1, 0.5)`.
- **Animasi Keluar (Riding the Wave)**:
  - Saat mencapai 100%, huruf-huruf terangkat ke atas dari tengah ke tepi (`yPercent: -125, rotateX: 55, stagger: { each: 0.024, from: 'center' }`) seirama dengan tarikan tirai SVG.

### 3. Rolling Mechanical Reel Odometer (`0` → `100%`)
- Menggantikan angka statis `Math.floor(progress)` dengan **3 kolom silinder angka vertikal (`0–9`)** yang bergulir secara fisik menggunakan `transform: translate3d(0, -${digit * 10}%, 0)` dan kurva `cubic-bezier(0.16, 1, 0.3, 1)`.
- Pergerakan angka dikendalikan oleh timeline GSAP non-linear (akselerasi cepat di awal `0 -> 44`, napas melambat di tengah `44 -> 76`, lalu akselerasi tajam ke `100` dengan `expo.out`).

### 4. Ambient Liquid Ink WebGL Canvas & Calligraphic Stroke
- Menggunakan shader WebGL FBM (Fractional Brownian Motion) lembut tanpa ring kaku atau garis grid, dipadukan dengan tekstur analog film grain tipis (`opacity: 0.045`) dan satu kurva kaligrafi SVG diagonal yang menggambar dirinya sendiri (`strokeDashoffset` → `0`).
- Preload otomatis untuk `/hero/bg.webp`, `/hero/person.webp`, `/hero/welcome.webp`, dan `/hero/portfolio.webp` agar begitu tirai cairan terangkat, section Hero langsung tampil mulus tanpa *flicker*.

---

## Prompt Siap Pakai (Copy-Paste ke AI Agent Anda)

Jika Anda ingin meminta AI Agent Anda memodifikasi komponen ini lebih lanjut, salin prompt di bawah ini:

```markdown
Tolong buka `src/components/WelcomeScreen.jsx`. Pertahankan arsitektur animasi organik berbasis GSAP yang sudah ada (Dual-Layer SVG Morphing Bezier Curtain, 3D Split-Character Kinetic Typography pada kata "PORTFOLIO", Rolling Mechanical Reel Odometer 3-digit, dan AmbientInkCanvas WebGL).

Aturan ketat desain:
1. JANGAN gunakan elemen klise AI seperti teks HUD sci-fi (`SYS.01`, koordinat GPS, status sistem palsu), pill badge generik di tengah layar, lingkaran SVG dashed yang berputar, atau transisi shutter kolom kotak-kotak.
2. Pastikan semua kurva gerak menggunakan GSAP (`expo.out`, `power3.inOut`, `elastic.out`) agar terasa luwes, cair, dan hidup.
3. Pastikan transisi keluar selalu menggunakan morphing path SVG Bezier (`Q 50 88 0 18`) yang menyingkap section `Hero` di bawahnya secara mulus.
```
