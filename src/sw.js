// Service worker minimal: hanya agar notifikasi bisa dipakai. Tidak menyimpan cache.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
