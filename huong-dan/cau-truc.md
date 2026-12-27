# Cấu trúc dự án

## Cây thư mục

```
CLAUDE.md                   quy tắc làm việc, đọc trước tiên
huong-dan/
  cau-truc.md               file này
  du-lieu.md                định dạng dữ liệu, cách thêm từ / bài mới
  ma-truy-cap.md            mã truy cập gia sư AI, trang /quan-tri/, KV, hạn mức
  deploy.md                 deploy Cloudflare, kiểm tra sau deploy, binding/secret
  on-thi-nn1.md             trang Ôn thi NN: học phần Anh 1–6, đề cương, file, định dạng dữ liệu, tiến độ S.nn1
  de-xuat-cham-phat-am.md   đề xuất chấm phát âm thật (so dịch vụ, chi phí, việc cần làm); chưa làm
tools/
  kiem-tra-tach.mjs         script kiểm tra (xem mục Kiểm tra)
  thu-ma-truy-cap.mjs       chạy thử mã truy cập: _worker.js thật với KV giả
  kiem-tra-nn1.mjs          kiểm tra dữ liệu Ôn thi NN1 (định dạng, giải thích, số lượng)
  thu-micro.mjs             giả lập micro: listen(), ACT.mic, ACT.check với SpeechRecognition giả, đồng hồ giả
  thu-cham.mjs              giả lập chấm "Nói thử": 3 mức, cặp âm, độ dài câu báo
  thu-an-top.mjs            giả lập cuộn: thanh trên ẩn/hiện (khoi-dong.js)
  gia-micro.mjs             makeEnv() dùng chung cho thu-micro.mjs và thu-cham.mjs (micro giả, đồng hồ giả)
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
      nn1.js                Ôn thi NN1: NN1_EXAM_URL/NAME, NN1_UNITS, NN1_U, NN1_PLAN, NN1_PHRASES, NN1_MOCK
      nn1-u1.js … nn1-u5.js NN1_U[n]: ngữ pháp, đọc, nghe, phát âm, nói của từng Unit
      nn1-y.js              NN1_MED: thuật ngữ Y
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
      cai-dat.js            PAGES.settings, maCard (ô nhập mã truy cập gia sư AI), tải bản sao và khôi phục tiến độ (dungBanSao kiểm tra file; đổi định dạng S thì sửa theo)
      nn1.js                NN_HP, HP (học phần đang mở), PAGES.nn1… (Ôn thi NN), tiến độ S.nn1…, nút thi thử, nn1Home, nn1Quiz
      nn1-nghe.js           NN1_TAB.nghe, PRON.nn1… (Phát âm theo Unit)
      nn1-noi.js            NN1_TAB.noi (tình huống, câu nối, thi nói thử)
      khoi-dong.js          vẽ giao diện lần đầu, kiểm tra AI, hướng dẫn lần đầu, register('/sw.js'); nhớ vị trí cuộn khi Back (`history.state`, `sessionStorage` khóa `giaSu.cuon`)
    sw.js                   service worker (cache để chạy offline)
    _worker.js              Cloudflare Pages: /api/ai, mã truy cập (/api/ma), trang /quan-tri/,
                            trả file tĩnh qua env.ASSETS
    manifest.webmanifest    thông tin cài app (PWA)
    icon.svg                biểu tượng
    icon-180.png            biểu tượng cho iOS (apple-touch-icon, 180×180, nền đục)
```

## Deploy

Deploy, cài đặt Cloudflare, binding/secret, kiểm tra sau deploy: xem `huong-dan/deploy.md`.

## Thứ tự nạp script (bắt buộc)

`index.html` nạp 23 file bằng `<script src>` thường (**không** `type="module"`), theo đúng thứ tự:

| # | File | Cần có trước |
|---|---|---|
| 1 | `/data/tu-vung.js` | — |
| 2 | `/data/chi-tiet-tu.js` | — |
| 3 | `/data/phat-am.js` | — |
| 4 | `/data/nhap-mon.js` | — |
| 5 | `/data/nn1.js` | — |
| 6 | `/data/nn1-u1.js` | `NN1_U` (data/nn1.js) |
| 7 | `/data/nn1-u2.js` | `NN1_U` |
| 8 | `/data/nn1-u3.js` | `NN1_U` |
| 9 | `/data/nn1-u4.js` | `NN1_U` |
| 10 | `/data/nn1-u5.js` | `NN1_U` |
| 11 | `/data/nn1-y.js` | — |
| 12 | `/js/loi.js` | `WORD_LISTS`, `WORD_DETAILS` (dựng `WORDS`, `DMAP` ngay khi nạp) |
| 13 | `/js/trang-chu.js` | `PAGES` (loi.js) |
| 14 | `/js/phat-am.js` | `PAGES`, `ACT`, `IPA_CHART` (dựng `IPA_FLAT` ngay khi nạp) |
| 15 | `/js/tu-vung.js` | `PAGES`, `ACT` |
| 16 | `/js/nhap-mon.js` | `PAGES`, `ACT`, `WORDS` (dựng `PRE_WORDS` ngay khi nạp) |
| 17 | `/js/tien-do.js` | `PAGES`, `ACT` |
| 18 | `/js/tai-lieu.js` | `PAGES` |
| 19 | `/js/cai-dat.js` | `PAGES`, `ACT` |
| 20 | `/js/nn1.js` | `PAGES`, `ACT` |
| 21 | `/js/nn1-nghe.js` | `NN1_TAB` (nn1.js), `PRON` (phat-am.js) |
| 22 | `/js/nn1-noi.js` | `NN1_TAB` (nn1.js) |
| 23 | `/js/khoi-dong.js` | **tất cả** — phải nạp cuối cùng |

Vì sao chạy được khi tách thành nhiều file:

- `const`/`let`/`function` ở cấp ngoài cùng của script thường nằm chung một phạm vi toàn cục, nên file sau dùng được tên của file trước.
- Một file chỉ được **dùng ngay lúc nạp** những tên của file nạp **trước** nó. Bên trong hàm hoặc sự kiện (chạy sau, khi người dùng bấm) thì dùng được tên ở bất kỳ file nào.
- Trùng tên `const` giữa hai file sẽ gây lỗi, nên mỗi tên chỉ khai báo ở một file.

### Những chỗ gọi chéo giữa các file trang

- `starterCard()` khai báo ở `nhap-mon.js` nhưng được `trang-chu.js` (nạp trước) gọi bên trong `PAGES.home`, tức là lúc vẽ trang chứ không phải lúc nạp, nên vẫn chạy đúng.
- `ACT.lv` nằm ở `tu-vung.js` (vì nó đặt bộ lọc `VL` của Danh sách từ) nhưng được gọi từ các nút "Từ vựng →" trong bảng lộ trình ở trang **Tài liệu** (`tai-lieu.js`).
- `nn1Home()` khai báo ở `nn1.js` nhưng được `PAGES.home` (`trang-chu.js`) gọi lúc vẽ trang.
- `nn1-nghe.js` lúc nạp gán `PRON.nn1…` và thêm tab "Theo Unit (Anh 1)"… vào `PRON_TABS` của `phat-am.js`, mỗi học phần có nội dung một tab.
- `loi.js` không dùng tên nào của các file trang lúc nạp. Ngoại lệ lúc chạy: `renderNav()` đọc `HP` (`nn1.js`) để link "Ôn thi NN" trỏ đúng học phần; `ACT['reset-ok']` (`cai-dat.js`) đọc `NN_HP`.
- Điều hướng là các viên thuốc nổi (mục `khung` trong `app.css`): thanh trên ở mọi cỡ màn hình; dưới 960px (điện thoại, iPad dọc) thêm thanh dưới `#bnav`, chỉ mục đang mở hiện tên; từ 960px (iPad ngang, máy tính) thay bằng thanh bên `#side`, luôn chỉ có biểu tượng, tên mục hiện khi rê chuột hoặc focus. Thanh trên có ô tìm `.tim` (từ 760px): Enter thì mở Danh sách từ với từ khóa đó (`tu-vung.js`). Cuộn xuống thì thanh trên ẩn, cuộn lên hoặc focus vào thì hiện (`body.an-top`, `khoi-dong.js`, thử bằng `tools/thu-an-top.mjs`). Đổi chiều cao thanh trên thì sửa cả `top` dính của `#abcInfo` (`nhap-mon.js`), `#ipaInfo` (`phat-am.js`) và `scroll-margin-top` của `#quizCard`. Không đặt `transform` hay `backdrop-filter` lên `.side`: nhãn tên (`fixed`) sẽ lệch chỗ.
- Nền: cảnh phòng vẽ bằng SVG nhúng trong biến `--canh` (`app.css`), nằm ở `body::before`; muốn dùng ảnh thật thì đổi biến này (thêm file ảnh thì xem mục Service worker). Từ 960px `<main>` là tấm kính có `backdrop-filter`, nên phần tử `position:fixed` đặt trong `#view` sẽ lệch chỗ: đặt ngoài `.app`. Thẻ (`.card`, `.tile`) dùng màu trong `--kinh`; ô nhập, nút và hộp thoại dùng `--card` đục.
- Cài đặt thêm (không nằm trong `DEFAULTS`): `S.settings.nn` (học phần NN đã chọn, vd `'nn1'`).
- Các nút trong giao diện gọi hàm qua `data-act="tên"` → `ACT['tên']`. Hành động dùng chung nằm ở `loi.js`, hành động riêng của trang nằm ở file trang đó.
- Hai tab cùng mở: `dongBo()` (`loi.js`) nạp lại `S` khi tab khác vừa lưu (sự kiện `storage`, hoặc lúc tab hiện lại), rồi `render()` nếu `dangLamDo()` trả false. Vì vậy **không giữ tham chiếu vào phần con của `S`** qua nhiều lượt bấm: tìm lại theo id hoặc khóa. Trang có thêm việc dở mà `render()` làm mất thì thêm dấu hiệu vào `dangLamDo()`.
- Hộp thoại: `openModal(html)` / `closeModal()` (`loi.js`) dùng `<dialog id="modal">`. Hộp đang mở mà gọi lại thì chỉ thay nội dung. Nội dung phải có `h2` hoặc dòng `.muted` đầu tiên: đó là tên hộp và là chỗ nhận focus. `#toast` được chuyển vào trong hộp lúc mở, trả ra `body` lúc đóng.
- Giữ focus khi vẽ lại bằng `innerHTML`: `render()`, `renderTools()` và bộ nghe click chung đã gọi `giuFocus()`, tìm lại nút theo `id`, `data-*`, `href`, `name`, `type`. Nút mới cần một trong các dấu hiệu đó; chỗ vẽ lại ngoài ba nơi trên thì tự gọi `const tra=giuFocus(); …; tra()`.
- Lớp `.en` (font `--en`) chỉ dành cho chữ tiếng Anh. Chuỗi có thể lẫn tiếng Việt (vd `cough = cơn ho`) thì dùng `class="${lopEn(chuỗi)}"` (`loi.js`). Không đưa Iowan Old Style vào `--en`: font này vẽ ơ, ư giống ó, ú.

### Thêm một file script mới

1. Đặt thẻ `<script src="/js/ten-file.js"></script>` đúng chỗ trong `index.html` (trước `khoi-dong.js`).
2. Thêm `'/js/ten-file.js'` vào `SHELL` trong `sw.js` và tăng `CACHE`.
3. Dòng đầu file: 1–2 dòng chú thích tiếng Việt nói file chứa gì.
4. Chạy `node tools/kiem-tra-tach.mjs --cau-truc`.
5. Cập nhật bảng ở trên.

## Service worker (`public/sw.js`)

- `CACHE` (hiện là `gia-su-ielts-v14`): khi activate, xóa mọi cache có tên khác.
- `SHELL`: các file lưu sẵn lúc cài, đường dẫn tuyệt đối. Phải khớp các `<link>`/`<script src>` trong `index.html` cộng `/`, `/index.html`.
- Trang chính (navigate) và file `.js`/`.css`: ưu tiên mạng nhưng **chờ tối đa 3 giây**. Quá 3 giây hoặc mất mạng thì trả bản đã lưu; fetch vẫn chạy tiếp ở nền (`e.waitUntil`) để cập nhật bản lưu. Chưa có bản lưu (lần đầu mở) thì tiếp tục chờ mạng. js/css mà máy chủ trả lỗi cũng dùng bản đã lưu. **Chỉ lưu vào `/index.html` khi đường dẫn là `/` hoặc `/index.html`**.
- File khác cùng nguồn (icon, manifest…): **có bản lưu thì trả ngay**, đồng thời tải bản mới ở nền và cập nhật bản lưu (`e.waitUntil`). Chưa có bản lưu thì lấy từ mạng.
- Chỉ lưu phản hồi status 200.
- js/css đi cùng kiểu với trang chính để sau deploy HTML mới không chạy với JS cũ. **Giới hạn**: mạng chậm quá 3 giây ở riêng một số file thì lần mở đó vẫn có thể lẫn bản cũ và mới; mở lại là hết.
- `/api/`, `/quan-tri/` và mọi request không phải GET: không đi qua service worker, không lưu cache.
- **Thêm, đổi, xóa file** hoặc **sửa logic sw.js** thì cập nhật `SHELL` và tăng `CACHE`.

## Gia sư AI (`public/_worker.js`)

- `GET /api/ai` → `{ ready, providers, student }`. `POST /api/ai { prompt }` → `{ text }` hoặc `{ error }` (thông báo tiếng Việt).
- **`POST /api/ai` cần mã truy cập** (hoặc phiên quản trị); không có thì trả 401. Mã, thiết bị, trang `/quan-tri/`: xem `huong-dan/ma-truy-cap.md`.
- Thứ tự: Cloudflare Workers AI (binding `AI`) trước, lỗi hoặc hết lượt thì chuyển sang Groq (secret `GROQ_API_KEY`). Prompt tối đa 8000 ký tự. Mỗi nguồn chờ tối đa 20 giây (`TIMEOUT_MS`), tổng phải dưới 45 giây mà `ai()` trong `js/loi.js` chờ.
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
- `node tools/kiem-tra-nn1.mjs`: kiểm tra `data/nn1*.js`, gồm cả câu thiếu giải thích và câu hỏi đọc, nghe chưa hoàn chỉnh. Thêm `--du` để báo thiếu số lượng là lỗi (dùng trước khi gộp), `--unit N` để chỉ xem một Unit.
- `node tools/thu-micro.mjs`: giả lập phần micro của `js/loi.js` (đoạn `// ---------- micro` và `ACT.mic`, `ACT.check`) bằng `SpeechRecognition` giả và đồng hồ giả, phải báo ĐẠT. Chạy sau mỗi lần sửa `listen()`. Có các ca riêng cho iPhone: lượt trước chưa `onend`, dùng lại đối tượng (`?mic=log&reuse=0`), mở lại khi `onaudiostart` quá nhanh (nhóm K, L), bấm "Nói thử" 2–3 lần liên tiếp (nhóm M). Mặc định đọc `js/loi.js` và `data/phat-am.js` của repo; muốn thử bản khác thì `node tools/thu-micro.mjs <loi.js> [phat-am.js]`.
- `node tools/thu-cham.mjs`: giả lập phần chấm "Nói thử" (`pronPair`, `pronTip`, `ACT.check`): Chuẩn / Gần đúng / Chưa đúng, cặp âm trong `MINIMAL_PAIRS`, chấm sớm, câu báo ≤ 120 ký tự cho cả 21 cặp hai chiều. Thêm `--in-cau` để in 42 câu báo "Chưa đúng". Chạy sau mỗi lần sửa phần chấm hoặc `MINIMAL_PAIRS`, `IPA_CHART`.
- `node tools/kiem-tra-tach.mjs --cau-truc`: chạy sau mỗi lần thêm hay đổi file.
  - Bước 1: tên khai báo ở cấp ngoài cùng (`const`, `let`, `function`…) không trùng giữa các file script.
  - Bước 2: `SHELL` khớp `index.html`, mọi file đều có.
  - Bước 3: `public/` không có `.md`, `.dev.vars`, `.env`, `.wrangler`, và có `_worker.js` ở gốc.
- Thử trên máy: `npx http-server gia-su-ielts/public -p 8765 -a 127.0.0.1 -c-1` rồi mở `http://127.0.0.1:8765`.
