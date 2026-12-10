// Service worker: mở được khi mất mạng; riêng /api/ và /quan-tri/ luôn đi qua mạng, không lưu cache.
// Thêm, đổi tên hay xóa file trong public/ thì cập nhật SHELL và tăng số phiên bản CACHE.
const CACHE = 'gia-su-ielts-v5';
const SHELL = [
  '/',
  '/index.html',
  '/app.css',
  '/data/tu-vung.js',
  '/data/chi-tiet-tu.js',
  '/data/phat-am.js',
  '/data/nhap-mon.js',
  '/js/loi.js',
  '/js/trang-chu.js',
  '/js/phat-am.js',
  '/js/tu-vung.js',
  '/js/nhap-mon.js',
  '/js/tien-do.js',
  '/js/tai-lieu.js',
  '/js/cai-dat.js',
  '/js/khoi-dong.js',
  '/manifest.webmanifest',
  '/icon.svg',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  // Trang quản trị: không đi qua service worker, không lưu cache.
  if (url.pathname === '/quan-tri' || url.pathname.startsWith('/quan-tri/')) return;

  // Trang chính: ưu tiên mạng để luôn có bản mới, mất mạng thì dùng bản đã lưu.
  // Chỉ lưu làm /index.html khi đúng là trang chính (/ hoặc /index.html) và tải thành công.
  if (req.mode === 'navigate') {
    const trangChinh = url.pathname === '/' || url.pathname === '/index.html';
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (trangChinh && res.ok) {
            const copy = res.clone(); // sao chép ngay, trước khi trình duyệt đọc res
            caches.open(CACHE).then((c) => c.put('/index.html', copy));
          }
          return res;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Các file khác (css, js, icon…): cũng ưu tiên mạng để sửa dữ liệu xong là nhận bản mới ngay.
  // Tải được thì cập nhật bản lưu; mất mạng thì dùng bản đã lưu.
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || Response.error()))
  );
});
