# Cấu trúc dự án

## Cây thư mục

```
CLAUDE.md                   quy tắc làm việc, đọc trước tiên
huong-dan/
  cau-truc.md               file này
  du-lieu.md                định dạng dữ liệu, cách thêm từ / bài mới
  ma-truy-cap.md            mã truy cập gia sư AI, trang /quan-tri/, KV, hạn mức
tools/
  kiem-tra-tach.mjs         script kiểm tra (xem mục Kiểm tra)
  thu-ma-truy-cap.mjs       chạy thử mã truy cập: _worker.js thật với KV giả
  .goc/index.html           bản index.html gốc trước khi tách — chỉ có trên máy, không commit
gia-su-ielts/
  .dev.vars                 (tự tạo, không commit) khóa để chạy thử AI bằng wrangler
  public/                   ← THƯ MỤC OUTPUT CỦA CLOUDFLARE PAGES (chỉ thư mục này được deploy)
    index.html              chỉ có <head>, khung <body>, các thẻ <link> và <script src>
    app.css                 toàn bộ giao diện (màu, sáng/tối, khung trang, thành phần)
    data/
      tu-vung.js            TOPICS, WORD_LISTS
      chi-tiet-tu.js        WORD_DETAILS
      phat-am.js            IPA_CHART, MINIMAL_PAIRS, ENDING_WORDS, FINAL_SOUNDS,
                            STRESS_WORDS, LINKING, INTONATION, PRON_LESSONS
      nhap-mon.js           ALPHABET, SPELL_WORDS, SENTENCE_FRAMES, PLACEMENT, GLOSSARY
    js/
      loi.js                lõi: hằng số (LEVELS, ROADMAP, TASKS, ROTATION…), lưu trữ (KEY,
                            DEFAULTS, S), giọng đọc, micro, gia sư AI, giao diện chung (ICON,
                            toast, modal), điều hướng (PAGES, ACT, render), bộ câu hỏi (launch, Q)
      trang-chu.js          PAGES.home, PAGES.practice
      phat-am.js            PAGES.pron và các tab (lộ trình, IPA, cặp âm, âm cuối, trọng âm, nghe đoán)
      tu-vung.js            PAGES.vocab (Danh sách, Ôn tập, Từ mới, Đặt câu), ACT.lv
      nhap-mon.js           PAGES.start, starterCard, showOnboard (hướng dẫn lần đầu)
      tien-do.js            PAGES.progress, sổ lỗi
      tai-lieu.js           PAGES.docs
      cai-dat.js            PAGES.settings, maCard (ô nhập mã truy cập gia sư AI)
      khoi-dong.js          vẽ giao diện lần đầu, kiểm tra AI, hướng dẫn lần đầu, register('/sw.js')
    sw.js                   service worker (cache để chạy offline)
    _worker.js              Cloudflare Pages: /api/ai, mã truy cập (/api/ma), trang /quan-tri/,
                            trả file tĩnh qua env.ASSETS
    manifest.webmanifest    thông tin cài app (PWA)
    icon.svg                biểu tượng
```

## Deploy (Cloudflare Pages kết nối GitHub)

- Project Cloudflare `gia-su-iels` kết nối repo này. **Gộp vào `main` là tự deploy production.**
- Mỗi nhánh hoặc PR có bản xem trước tại `https://<tên-nhánh>.gia-su-iels.pages.dev` (bot Cloudflare ghi link trong PR).
- Cài đặt build trên Cloudflare: Build command **để trống**, Build output directory = **`gia-su-ielts/public`**, Root directory **để trống**. Không có bước build: Cloudflare đưa nguyên thư mục này lên.
- **Đổi tên hoặc chuyển thư mục `gia-su-ielts/public/`** thì phải sửa Build output directory trên Cloudflare **ngay lúc gộp**, nếu không trang sẽ 404.
- Chỉ `gia-su-ielts/public/` được deploy. `huong-dan/`, `tools/`, `CLAUDE.md` nằm ngoài nên không lên web.
- **Không tạo project Cloudflare mới**: tên miền đổi thì người dùng mất tiến độ, vì localStorage gắn với tên miền.
- **Trước khi gộp PR**: mở link xem trước, thử trên trình duyệt thật.
- **Sau mỗi lần deploy** (xem trước hoặc production), kiểm tra:
  - `/` mở được app;
  - `/api/ai` trả `ready: true` (và `student`);
  - `/quan-tri/` hiện ô mật khẩu quản trị;
  - `/CLAUDE.md` **không** hiện nội dung file (trả về trang app là đúng);
  - `/gia_su_ielts/` chuyển về `/`.

### Binding và secret trên Cloudflare

Chỉ ghi **tên**, không bao giờ ghi giá trị.

| Tên | Loại | Dùng cho |
|---|---|---|
| `AI` | Workers AI | Gia sư AI (`/api/ai`) |
| `GROQ_API_KEY` | Secret | Gia sư AI, nguồn dự phòng Groq |
| `DEVICES` | KV (namespace `gia-su-ielts-devices`) | Mã truy cập gia sư AI: mã, thiết bị, đếm lần sai |
| `ADMIN_PASSWORD` | Secret | Mật khẩu trang quản trị `/quan-tri/` |
| `SECRET` | Secret | Ký cookie mã truy cập (`gs_auth`, `gs_admin`) |

- `_worker.js` dùng `env.AI`, `env.GROQ_API_KEY`, `env.DEVICES`, `env.SECRET`, `env.ADMIN_PASSWORD` và `env.ASSETS` (Pages tự có). Chi tiết mã truy cập: `huong-dan/ma-truy-cap.md`.
- Thêm binding hoặc secret mới thì thêm cho **cả Production và Preview**, rồi cập nhật bảng này và `CLAUDE.md`.
- Tên binding không được trùng tên biến.

## Thứ tự nạp script (bắt buộc)

`index.html` nạp 13 file bằng `<script src>` thường (**không** `type="module"`), theo đúng thứ tự:

| # | File | Cần có trước |
|---|---|---|
| 1 | `/data/tu-vung.js` | — |
| 2 | `/data/chi-tiet-tu.js` | — |
| 3 | `/data/phat-am.js` | — |
| 4 | `/data/nhap-mon.js` | — |
| 5 | `/js/loi.js` | `WORD_LISTS`, `WORD_DETAILS` (dựng `WORDS`, `DMAP` ngay khi nạp) |
| 6 | `/js/trang-chu.js` | `PAGES` (loi.js) |
| 7 | `/js/phat-am.js` | `PAGES`, `ACT`, `IPA_CHART` (dựng `IPA_FLAT` ngay khi nạp) |
| 8 | `/js/tu-vung.js` | `PAGES`, `ACT` |
| 9 | `/js/nhap-mon.js` | `PAGES`, `ACT`, `WORDS` (dựng `PRE_WORDS` ngay khi nạp) |
| 10 | `/js/tien-do.js` | `PAGES`, `ACT` |
| 11 | `/js/tai-lieu.js` | `PAGES` |
| 12 | `/js/cai-dat.js` | `PAGES`, `ACT` |
| 13 | `/js/khoi-dong.js` | **tất cả** — phải nạp cuối cùng |

Vì sao chạy được khi tách thành nhiều file:

- `const`/`let`/`function` ở cấp ngoài cùng của script thường nằm chung một phạm vi toàn cục, nên file sau dùng được tên của file trước.
- Một file chỉ được **dùng ngay lúc nạp** những tên của file nạp **trước** nó. Bên trong hàm hoặc sự kiện (chạy sau, khi người dùng bấm) thì dùng được tên ở bất kỳ file nào.
- Trùng tên `const` giữa hai file sẽ gây lỗi, nên mỗi tên chỉ khai báo ở một file.

### Những chỗ gọi chéo giữa các file trang

- `starterCard()` khai báo ở `nhap-mon.js` nhưng được `trang-chu.js` (nạp trước) gọi bên trong `PAGES.home`, tức là lúc vẽ trang chứ không phải lúc nạp, nên vẫn chạy đúng.
- `ACT.lv` nằm ở `tu-vung.js` (vì nó đặt bộ lọc `VL` của Danh sách từ) nhưng được gọi từ các nút "Từ vựng →" trong bảng lộ trình ở trang **Tài liệu** (`tai-lieu.js`).
- `loi.js` không dùng tên nào của các file trang.
- Các nút trong giao diện gọi hàm qua `data-act="tên"` → `ACT['tên']`. Hành động dùng chung nằm ở `loi.js`, hành động riêng của trang nằm ở file trang đó.

### Thêm một file script mới

1. Đặt thẻ `<script src="/js/ten-file.js"></script>` đúng chỗ trong `index.html` (trước `khoi-dong.js`).
2. Thêm `'/js/ten-file.js'` vào `SHELL` trong `sw.js` và tăng `CACHE`.
3. Dòng đầu file: 1–2 dòng chú thích tiếng Việt nói file chứa gì.
4. Chạy `node tools/kiem-tra-tach.mjs --cau-truc`.
5. Cập nhật bảng ở trên.

## Service worker (`public/sw.js`)

- `CACHE` (hiện là `gia-su-ielts-v6`): khi activate, xóa mọi cache có tên khác.
- `SHELL`: các file lưu sẵn lúc cài, đường dẫn tuyệt đối. Phải khớp các `<link>`/`<script src>` trong `index.html` cộng `/`, `/index.html`.
- Trang chính (navigate): ưu tiên mạng nhưng **chờ tối đa 3 giây**. Quá 3 giây hoặc mất mạng thì trả `/index.html` đã lưu; fetch vẫn chạy tiếp ở nền (`e.waitUntil`) để cập nhật bản lưu. Chưa có bản lưu (lần đầu mở) thì tiếp tục chờ mạng. **Chỉ lưu vào `/index.html` khi đường dẫn là `/` hoặc `/index.html`** và tải thành công.
- File khác cùng nguồn (css, js, icon, data…): **có bản lưu thì trả ngay**, đồng thời tải bản mới ở nền và cập nhật bản lưu khi `res.ok` (`e.waitUntil`). Chưa có bản lưu thì lấy từ mạng. Nhờ vậy mạng yếu app vẫn mở nhanh.
- **Đánh đổi**: sau khi deploy, người dùng thấy css/js/dữ liệu mới **từ lần mở thứ hai** (lần đầu dùng bản đã lưu, đồng thời tải bản mới về). Muốn mọi người nhận bản mới ngay thì **tăng `CACHE`**: service worker mới cài lại toàn bộ `SHELL` từ mạng cùng lúc và xóa cache cũ, nên mọi file đổi đồng bộ, không bị nửa cũ nửa mới. (Trang đang mở lúc service worker mới cài vẫn chạy code đã nạp; bản mới có hiệu lực từ lần mở hoặc tải lại kế tiếp.)
- `/api/`, `/quan-tri/` và mọi request không phải GET: không đi qua service worker, không lưu cache.
- **Thêm, đổi, xóa file** hoặc **sửa logic sw.js** thì cập nhật `SHELL` và tăng `CACHE`.

## Gia sư AI (`public/_worker.js`)

- `GET /api/ai` → `{ ready, providers, student }`. `POST /api/ai { prompt }` → `{ text }` hoặc `{ error }` (thông báo tiếng Việt).
- **`POST /api/ai` cần mã truy cập** (hoặc phiên quản trị); không có thì trả 401. Mã, thiết bị, trang `/quan-tri/`: xem `huong-dan/ma-truy-cap.md`.
- Thứ tự: Cloudflare Workers AI (binding `AI`) trước, lỗi hoặc hết lượt thì chuyển sang Groq (secret `GROQ_API_KEY`). Prompt tối đa 8000 ký tự.
- Đường dẫn bắt đầu bằng `/gia_su_ielts` (địa chỉ cũ, trước khi tách file app nằm ở `/gia_su_ielts/`): trả **301 về `/`**. Bước này nằm ở đầu hàm xử lý.
- Mọi đường dẫn khác: `env.ASSETS.fetch(request)` trả file tĩnh trong `public/`. Cloudflare không phục vụ chính file `_worker.js` cho người xem.

### Chạy thử AI trên máy bằng wrangler (tùy chọn)

1. Tự tạo file `gia-su-ielts/.dev.vars` (ngoài `public/`, đã có trong `.gitignore`), nội dung một dòng `GROQ_API_KEY=...`. Không dán khóa vào chat hay commit.
2. Kiểm tra file đã bị git bỏ qua: `git check-ignore -v gia-su-ielts/.dev.vars`.
3. Chạy từ thư mục `gia-su-ielts/`: `npx wrangler pages dev public --ai AI --port 8788` (Workers AI cần `npx wrangler login` và tính vào hạn mức của tài khoản). Nếu chỉ thử Groq thì bỏ `--ai AI`.
4. Mở `http://127.0.0.1:8788/api/ai`: `providers` phải có nguồn AI tương ứng.

## Kiểm tra

- `node --check <file>.js`: kiểm tra cú pháp từng file.
- `node tools/thu-ma-truy-cap.mjs`: chạy thử mã truy cập (KV giả), phải báo ĐẠT. Chạy sau mỗi lần sửa `_worker.js`.
- `node tools/kiem-tra-tach.mjs --cau-truc`: chạy sau mỗi lần thêm hay đổi file.
  - Bước 4: `SHELL` khớp `index.html`, mọi file đều có.
  - Bước 5: `public/` không có `.md`, `.dev.vars`, `.env`, `.wrangler`, và có `_worker.js` ở gốc.
- `node tools/kiem-tra-tach.mjs` (đủ 5 bước, cần `tools/.goc/index.html`): bước 1–3 so với bản gốc trước khi tách, chỉ có ý nghĩa cho lần tách file. Sau khi đã sửa code hay dữ liệu thì các bước này sẽ báo khác, đó là điều bình thường.
- Thử trên máy: `npx http-server gia-su-ielts/public -p 8765 -a 127.0.0.1 -c-1` rồi mở `http://127.0.0.1:8765`.
