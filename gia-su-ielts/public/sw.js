// Service worker: mở được khi mất mạng; riêng /api/ và /quan-tri/ luôn đi qua mạng, không lưu cache.
// Thêm, đổi tên hay xóa file trong public/ thì cập nhật SHELL và tăng số phiên bản CACHE.
const CACHE = 'gia-su-ielts-v11';
const SHELL = [
  '/',
  '/index.html',
  '/app.css',
  '/data/tu-vung.js',
  '/data/chi-tiet-tu.js',
  '/data/phat-am.js',
  '/data/nhap-mon.js',
  '/data/nn1.js',
  '/data/nn1-u1.js',
  '/data/nn1-u2.js',
  '/data/nn1-u3.js',
  '/data/nn1-u4.js',
  '/data/nn1-u5.js',
  '/data/nn1-y.js',
  '/js/loi.js',
  '/js/trang-chu.js',
  '/js/phat-am.js',
  '/js/tu-vung.js',
  '/js/nhap-mon.js',
  '/js/tien-do.js',
  '/js/tai-lieu.js',
  '/js/cai-dat.js',
  '/js/nn1.js',
  '/js/nn1-nghe.js',
  '/js/nn1-noi.js',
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

  // Trang chính: ưu tiên mạng nhưng chỉ chờ tối đa 3 giây. Quá 3 giây hoặc mất mạng thì dùng
  // /index.html đã lưu; fetch vẫn chạy tiếp ở nền để cập nhật bản lưu cho lần mở sau.
  // Chỉ lưu làm /index.html khi đúng là trang chính (/ hoặc /index.html) và tải thành công.
  if (req.mode === 'navigate') {
    const trangChinh = url.pathname === '/' || url.pathname === '/index.html';
    const net = fetch(req).then((res) => {
      if (trangChinh && res.ok) {
        const copy = res.clone(); // sao chép ngay, trước khi trình duyệt đọc res
        e.waitUntil(caches.open(CACHE).then((c) => c.put('/index.html', copy)));
      }
      return res;
    });
    e.waitUntil(net.catch(() => {})); // giữ service worker sống tới khi fetch xong
    const quaGio = new Promise((_, reject) => setTimeout(() => reject(new Error('quá 3 giây')), 3000));
    e.respondWith(
      Promise.race([net, quaGio])
        // Chưa có bản lưu (lần đầu mở) thì tiếp tục chờ mạng.
        .catch(() => caches.match('/index.html').then((hit) => hit || net))
    );
    return;
  }

  // Các file khác (css, js, icon, data…): có bản lưu thì trả ngay, đồng thời tải bản mới ở nền
  // và cập nhật bản lưu khi res.ok. Chưa có bản lưu thì lấy từ mạng.
  // Đánh đổi: sau khi deploy, người dùng thấy dữ liệu mới từ lần mở thứ hai.
  const net = fetch(req).then((res) => {
    if (res.ok) {
      const copy = res.clone(); // sao chép ngay, trước khi trình duyệt đọc res
      e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy)));
    }
    return res;
  });
  e.waitUntil(net.catch(() => {})); // tải nền không làm lỗi khi mất mạng
  e.respondWith(
    caches.match(req).then((hit) => hit || net.catch(() => Response.error()))
  );
});
