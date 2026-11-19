# Memoria del proyecto

- 2026-11-19: Dominio canónico del sitio: `akinoch.my.id` (antes `akinocpm.my.id`); canonical, robots y sitemap ya están unificados.
- 2026-11-19: MetaStock/MicroStock es herramienta privada: solo se enlaza desde `admin.html`; no aparece en sitemap ni menús públicos.
- 2026-11-19: Home `index.html` muestra pilihan Design/Wallpaper y sección de portafolio con miniaturas en `assets/preview/`.
- 2026-11-19: Imágenes del proyecto optimizadas con `pngquant` + `optipng` (y `jpegoptim` en JPG): 26 MB → 8,4 MB. Miniaturas WebP ~192 KB.
- 2026-11-19: Menu hamburger/service unificado en 11 páginas mediante `assets/nav.css` + `assets/nav.js`: panel móvil, submenú al toque, hover en escritorio y cierre por clic externo/Escape.
- 2026-11-19: Fix táctil: el submenú Service ya no se oculta por `:hover` pegajoso en móvil; el toque alterna aunque el ancho sea >768 px y haya puntero grueso. Recursos con `?v=2` para forzar recarga en el teléfono.
- 2026-11-19: Thumbnail wallpaper di home sekarang diambil dari koleksi Firestore `wallpapers` asli (Northern Lights Serenade, Sunset Peaks Silhouette, Midnight Glow), bukan gambar jasa lain.
- 2026-11-19: Home disusun sebagai hub 3 pintu (Layanan / Katalog / Informasi) via `assets/site.css?v=1`; pola kartu 4:3, badge, deskripsi 1 kalimat, CTA. Hero CTA diramping jadi "Pilih Pintu" + WhatsApp.
- 2026-11-19: Footer disamakan di 17 halaman (6 kolom: brand, layanan, katalog, informasi, legal, follow) dan memakai `assets/site.css` supaya grid/kolom konsisten di mobile & desktop.
- 2026-11-19: Perapian UI: aksen utama kuning `#FFDD57` (dark) / `#9A6700` (light), ungu/biru/hijau hanya untuk badge & gradasi kartu. Font disatukan ke Space Grotesk + DM Sans, spacing shared components pakai token `--space-1..6`, dan ada focus ring 2px untuk keyboard.
- 2026-11-19: Theme disatukan lewat `assets/theme-sync.js?v=1`: `body.light-theme` dan `html[data-theme="light"]` selalu sinkron; `--muted` light gauge #5A5A70.
- 2026-11-19: Klik "Katalog" di home sekarang membuka `katalog.html` (halaman pemilih) berisi 3 pintu: Wallpaper, Manga, Stok Mobil. Link "Semua Katalog" ditambahkan di footer 18 halaman dan entri baru di sitemap.
- 2026-11-19: Thumbnail ditambahkan ke 5 kartu jasa di home, 3 kartu hub, dan 3 kartu di `katalog.html`; aset WebP baru di `assets/preview/` (service-*.webp, catalog-manga.webp, catalog-stockmobil.webp, info-banner.webp). CSS thumb ada di `assets/site.css?v=3`.
- 2026-11-19: Thumbnail sekarang diambil dari screenshot halaman aslinya (hefesto_pagina + crop), bukan stok umum: CPM dari slider `CarParkingMultiplayer.html`, sosmed dari `SosialMedia.html`, design dari `designedit.html`, Jastip dari `jastip.html`, manga dari `manga.html`, stok mobil dari `stockmobil.html`, info dari `about.html`. Semua pakai `?v=2`.
- 2026-11-19: Layanan CPM `Spek Brake Boost` dan 4 varian `Akun King` ditandai tidak tersedia di `CarParkingMultiplayer.html` dan `order.html`; deskripsi Unlock Premium Car tidak lagi menawarkan brake boost, caption admin juga disesuaikan.
