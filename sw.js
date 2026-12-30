// ============================================================
// sw.js - Akino Store Service Worker
// ============================================================

// 🔥 VERSI - Ganti angka ini setiap kali update
const APP_VERSION = 'v4.9.67';
const CACHE_NAME = `akino-store-${APP_VERSION}`;

// 🖼️ Cache terpisah untuk gambar cover (stale-while-revalidate, maks ~100 entri)
const COVERS_CACHE_NAME = 'akino-covers-v4.9.67';
const COVERS_CACHE_MAX = 100;

// Hapus entri terlama (cache.keys() urut dari yang paling lama dimasukkan)
async function trimCache(cache, maxEntries) {
  const keys = await cache.keys();
  if (keys.length > maxEntries) {
    const excess = keys.slice(0, keys.length - maxEntries);
    await Promise.all(excess.map(key => cache.delete(key)));
  }
}

// 🔥 File yang di-cache (strategi Cache First)
const STATIC_URLS = [
  '/',
  '/index.html',
  '/manga.html',
  '/browse.html',
  '/detail.html',
  '/reader.html',
  '/profile.html',
  '/login.html',
  '/about.html',
  '/privacy.html',
  '/terms.html',
  '/CarParkingMultiplayer.html',
  '/TOE3.html',
  '/SosialMedia.html',
  '/designedit.html',
  '/katalog.html',
  '/mini-landing.html',
  '/template-digital.html',
  '/jastip.html',
  '/stockunlimited.html',
  '/bookmarks.html',
  '/wallpaper.html',
  '/wallpaper-detail.html',
  '/order.html',
  '/microstock.html',
  '/admin.html',
  '/manifest.json',
  '/firebase-init.js'
];

// ============================================================
// INSTALL - Cache semua file statis
// ============================================================
self.addEventListener('install', event => {
  console.log('🔄 SW Install:', APP_VERSION);
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('✅ Caching static files...');
        return Promise.allSettled(STATIC_URLS.map(u => cache.add(u)));
      })
      .then(() => {
        // Skip waiting agar langsung aktif
        return self.skipWaiting();
      })
  );
});

// ============================================================
// ACTIVATE - Hapus cache lama & claim clients
// ============================================================
self.addEventListener('activate', event => {
  console.log('🔄 SW Activate:', APP_VERSION);
  event.waitUntil(
    Promise.all([
      // Hapus cache lama
      caches.keys().then(cacheNames => {
        return Promise.all(
          cacheNames.map(cache => {
            if (cache !== CACHE_NAME && cache !== COVERS_CACHE_NAME && cache.startsWith('akino-')) {
              console.log('🗑️ Deleting old cache:', cache);
              return caches.delete(cache);
            }
          })
        );
      }),
      // Langsung kontrol semua tab
      self.clients.claim()
    ])
  );
});

// ============================================================
// FETCH - Strategi Cerdas (Cache + Network)
// ============================================================
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);

  // 🚫 LEWATI: Request ke domain iklan (JANGAN DI-CACHE)
  // Ini mencegah error "undefined" yang menyebabkan reload loop di PC
  if (url.hostname.includes('effectivecpmnetwork.com') ||
      url.hostname.includes('pl30386775') ||
      url.hostname.includes('pl30387021')) {
    event.respondWith(fetch(request));
    return;
  }

  // 🖼️ COVER: stale-while-revalidate di cache terpisah (maks ~100 entri)
  // Menangkap cover manga via /proxy-image & uploads.mangadex.org.
  // (Ditempatkan SEBELUM blok LEWATI di bawah agar tidak lolos ke fetch langsung.)
  if (request.method === 'GET' &&
      (url.pathname.includes('/proxy-image') ||
       url.hostname.includes('uploads.mangadex.org'))) {
    event.respondWith(
      caches.open(COVERS_CACHE_NAME).then(cache => {
        return cache.match(request).then(cached => {
          const networkPromise = fetch(request).then(networkResponse => {
            if (networkResponse && networkResponse.ok) {
              const copy = networkResponse.clone();
              return cache.put(request, copy)
                .then(() => trimCache(cache, COVERS_CACHE_MAX))
                .then(() => networkResponse);
            }
            return networkResponse;
          });
          if (cached) {
            // Sajikan cache, refresh di background
            networkPromise.catch(() => {});
            return cached;
          }
          return networkPromise;
        });
      })
    );
    return;
  }

  // 🔥 LEWATI: file yang TIDAK perlu di-cache (API, gambar, dll)
  if (url.pathname.includes('firestore') ||
      url.pathname.includes('firebase') ||
      url.pathname.includes('cloudinary') ||
      url.pathname.includes('turnstile') ||
      url.pathname.match(/\.(png|jpg|jpeg|gif|ico|svg|webp|mp4|webm)$/i)) {
    event.respondWith(fetch(request));
    return;
  }

  // HTML/navigasi: Network First agar pembaruan langsung tampil (cache hanya fallback offline)
  if (request.mode === 'navigate' || /\.(html|css|js)$/.test(url.pathname) || url.pathname === '/') {
    event.respondWith(
      fetch(request).then(networkResponse => {
        if (networkResponse && networkResponse.ok) {
          const copy = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return networkResponse;
      }).catch(() => caches.match(request).then(c => c || caches.match('/')))
    );
    return;
  }

  // 🔥 STRATEGI: Cache First dengan Fallback Network
  event.respondWith(
    caches.match(request)
      .then(cachedResponse => {
        // Jika ada di cache, kembalikan (cepat!)
        if (cachedResponse) {
          // 🔥 REVALIDASI: update cache di background (stale-while-revalidate)
          fetch(request)
            .then(networkResponse => {
              if (networkResponse && networkResponse.ok) {
                caches.open(CACHE_NAME)
                  .then(cache => {
                    cache.put(request, networkResponse);
                  });
              }
            })
            .catch(() => {});
          return cachedResponse;
        }

        // Jika tidak ada di cache, ambil dari network
        return fetch(request)
          .then(networkResponse => {
            if (!networkResponse || networkResponse.status !== 200) {
              return networkResponse;
            }
            // Cache response untuk下次
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(request, responseClone);
              });
            return networkResponse;
          })
          .catch(() => {
            // Jika network gagal, coba fallback ke halaman utama
            if (request.mode === 'navigate') {
              return caches.match('/');
            }
          });
      })
  );
});

// ============================================================
// MESSAGE HANDLER - Terima pesan dari client
// ============================================================
self.addEventListener('message', event => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }

  // 🔥 Force refresh semua client jika ada update
  if (event.data === 'refreshAll') {
    self.clients.matchAll().then(clients => {
      clients.forEach(client => {
        client.postMessage('reload');
      });
    });
  }
});

// ============================================================
// 🔥 PUSH NOTIFICATION (Opsional)
// ============================================================
self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { data = {}; }
  const options = {
    body: data.body || 'Ada update baru!',
    icon: 'https://res.cloudinary.com/d39mdjct/image/upload/v1783493763/apk_pgxcmo.png',
    badge: 'https://res.cloudinary.com/d39mdjct/image/upload/v1783493763/apk_pgxcmo.png',
    vibrate: [100, 50, 100],
    tag: 'akino-' + (data.topic || 'update'),
    renotify: true,
    data: {
      // Tujuan klik mengikuti topic: manga -> manga.html, stock -> stockunlimited.html
      url: data.url || (data.topic === 'manga' ? '/manga.html' : data.topic === 'stock' ? '/stockunlimited.html' : '/')
    }
  };
  event.waitUntil(
    self.registration.showNotification(data.title || 'Akino Store', options)
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || '/', self.location.origin);
  const url = target.origin === self.location.origin ? target.href : self.location.origin + '/';
  event.waitUntil((async () => {
    // Klik notif WAJIB menampilkan halaman tujuan (Bos 29 Des 2026: klik
    // notif manga tidak menampilkan apa-apa). Handler lama: win.navigate()
    // yang reject membuat waitUntil gagal total, focus/openWindow tidak
    // pernah jalan. Sekarang: fokus dulu, navigate dibungkus try/catch,
    // gagal apa pun jatuh ke openWindow.
    try {
      const wins = await clients.matchAll({ type: 'window', includeUncontrolled: true });
      const sameOrigin = wins.filter(w => {
        try { return new URL(w.url).origin === self.location.origin; } catch (e) { return false; }
      });
      // Utamakan jendela yang sudah di halaman tujuan, lalu jendela mana pun.
      const win = sameOrigin.find(w => { try { return new URL(w.url).pathname === target.pathname; } catch (e) { return false; } })
        || sameOrigin[0];
      if (win) {
        try { await win.focus(); } catch (e) { /* lanjut navigate */ }
        if (win.url !== url && 'navigate' in win) {
          try {
            const navigated = await win.navigate(url);
            if (navigated) { try { await navigated.focus(); } catch (e) {} return; }
          } catch (e) { /* jatuh ke openWindow di bawah */ }
        } else {
          return; // sudah di tujuan + terfokus
        }
      }
    } catch (e) { /* jatuh ke openWindow */ }
    try { await clients.openWindow(url); } catch (e) { /* tidak ada jalur lain */ }
  })());
});
