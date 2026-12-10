# Gia sư IELTS

Ứng dụng web gia sư tiếng Anh cho người Việt, từ con số 0 (Pre-A1) đến IELTS: phát âm, từ vựng, nhập môn, tiến độ và sổ lỗi, gia sư AI sửa câu.

- HTML, CSS, JavaScript thuần. **Không có framework, không có bước build**, không `npm install`.
- Chạy trên **Cloudflare Pages** (project `gia-su-iels`), **kết nối GitHub**: gộp vào `main` là tự deploy production. Thư mục output: `gia-su-ielts/public/`.
- `public/_worker.js` xử lý `/api/ai` (Cloudflare Workers AI trước, Groq dự phòng), mã truy cập gia sư AI (`/api/ma`, trang `/quan-tri/`), chuyển 301 địa chỉ cũ `/gia_su_ielts…` về `/`. Các đường dẫn khác trả file tĩnh.
- **Chỉ gia sư AI cần mã** (`POST /api/ai`). Phần còn lại của app ai cũng dùng được.
- Tiến độ người học nằm trong `localStorage` của trình duyệt, khóa `giaSuIELTS.v1`.
- Repo để **Public**.

## Quy tắc

1. **Chỉ sửa đúng đoạn cần sửa**, không viết lại cả file, không đổi tên biến khi không cần.
2. **File lớn** (`data/*.js`, `js/loi.js`, `js/tu-vung.js`): dùng `grep` hoặc đọc theo khoảng dòng, không đọc cả file một lần.
3. **Giữ thứ tự nạp script** trong `index.html`: `data/` → `js/loi.js` → các file trang → `js/khoi-dong.js`. Script thường (không `type="module"`), các `const` toàn cục dùng chung giữa các file. Mỗi tên chỉ khai báo ở **một** file. Xem `huong-dan/cau-truc.md`.
4. **Đường dẫn tuyệt đối**: `/app.css`, `/js/loi.js`, `/data/tu-vung.js`, `/manifest.webmanifest`, `/icon.svg`, `register('/sw.js')`.
5. **Không đổi khóa `giaSuIELTS.v1`** và cấu trúc `DEFAULTS` trong `js/loi.js`. Đổi là người dùng mất tiến độ. Cũng không đổi tên từ đã có trong `WORD_LISTS` và không đổi thứ tự `PRON_LESSONS` (tiến độ lưu theo tên từ và theo số thứ tự bài).
6. **Thêm, đổi tên hay xóa file trong `public/`** thì cập nhật `SHELL` trong `public/sw.js` **và tăng số phiên bản `CACHE`** (`gia-su-ielts-v4` → `v5`…). Sửa logic `sw.js` cũng phải tăng `CACHE`. Sau đó chạy `node tools/kiem-tra-tach.mjs --cau-truc` (bước 4 bắt lỗi `SHELL` thiếu hoặc thừa file).
7. **Không đặt file `.md` hay khóa bí mật trong `public/`**: mọi thứ trong đó đều được deploy công khai. Khóa chạy thử trên máy (`.dev.vars`) đặt ở `gia-su-ielts/`, đã có trong `.gitignore`. Không bao giờ commit khóa, không bao giờ hỏi xin khóa.
8. **Mỗi việc một nhánh**, gộp vào `main` qua Pull Request. Không push hay tạo PR khi chưa được đồng ý. **Trước khi gộp PR, mở link xem trước** (`https://<tên-nhánh>.gia-su-iels.pages.dev`) để thử trên trình duyệt thật: gộp vào `main` là lên production ngay.
9. **Đổi cấu trúc** (thêm/bớt file, đổi thứ tự nạp, đổi định dạng dữ liệu) thì cập nhật `huong-dan/`.
10. Giải thích và chú thích bằng tiếng Việt.

### Không được làm

- Không sửa **logic bảo mật** khi chưa được hỏi: kiểm tra mã, cookie và chữ ký, giới hạn thiết bị, chặn đoán sai, trang `/quan-tri/` (mục "MÃ TRUY CẬP GIA SƯ AI" trong `_worker.js`), cũng như việc chỉ khóa `POST /api/ai`.
- Không bao giờ yêu cầu gửi `SECRET`, `ADMIN_PASSWORD`, `GROQ_API_KEY` hay mã học viên, kể cả để thử. Muốn thử thì dùng `tools/thu-ma-truy-cap.mjs` (tự tạo khóa giả).
- Không đổi tiền tố mã `HMTU`, tên cookie `gs_auth`/`gs_dev`/`gs_admin`, định dạng khóa KV `code:`/`dev:`/`fail:`: đổi là mọi học viên mất mã hoặc phải nhập lại.
- Không đưa trang quản trị thành file trong `public/` hay vào `SHELL` của `sw.js`.
- Không thêm `confirm()` mới; dùng `openModal`.

## Deploy

- **Deploy tự động qua GitHub**: gộp vào `main` là lên production ngay. Mỗi nhánh hoặc PR có link xem trước `https://<tên-nhánh>.gia-su-iels.pages.dev` (bot Cloudflare ghi link trong PR). Thử trên link xem trước rồi mới gộp.
- **Cài đặt build trên Cloudflare**: Build command để trống, Build output directory = `gia-su-ielts/public`, Root directory để trống. **Đổi tên hoặc chuyển thư mục `gia-su-ielts/public/` thì phải sửa cài đặt Cloudflare ngay lúc gộp**, nếu không trang sẽ 404.
- **Không tạo project Cloudflare mới**: project mới có tên miền mới, mà tiến độ người học (localStorage) gắn với tên miền, nên người dùng sẽ mất tiến độ.
- `_worker.js` phải nằm ở **gốc** thư mục output (`public/_worker.js`).
- `tools/.goc/` (bản gốc dùng để so khi tách file) chỉ có trên máy, không commit, không deploy.
- Trước khi gộp: `node tools/kiem-tra-tach.mjs --cau-truc` phải báo **ĐẠT**.
- **Sau mỗi lần deploy** (cả bản xem trước lẫn production), kiểm tra:
  - `/` mở được app;
  - `/api/ai` trả `ready: true`;
  - `/quan-tri/` hiện ô mật khẩu quản trị (không cần đăng nhập để kiểm tra bước này);
  - `/CLAUDE.md` **không** hiện nội dung file. Trả về trang app là đúng, vì file này nằm ngoài thư mục output.

### Binding và secret trên Cloudflare

Chỉ ghi **tên**. Không bao giờ ghi giá trị vào repo, tài liệu hay chat.

| Tên | Loại | Dùng cho |
|---|---|---|
| `AI` | Workers AI | Gia sư AI (`/api/ai`) |
| `GROQ_API_KEY` | Secret | Gia sư AI, nguồn dự phòng Groq |
| `DEVICES` | KV (namespace `gia-su-ielts-devices`) | Mã truy cập gia sư AI: mã, thiết bị, đếm lần sai |
| `ADMIN_PASSWORD` | Secret | Mật khẩu trang quản trị `/quan-tri/` |
| `SECRET` | Secret | Ký cookie mã truy cập. Đổi là mọi học viên phải nhập lại mã |

- Thêm binding hoặc secret mới thì thêm cho **cả Production và Preview**, rồi cập nhật bảng này và `huong-dan/cau-truc.md`.
- Tên binding không được trùng tên biến.

## Khi làm việc với… thì đọc file…

| Khi làm việc với… | Đọc |
|---|---|
| Cây thư mục, vai trò từng file, thứ tự nạp script, file nào gọi file nào | `huong-dan/cau-truc.md` |
| Thêm từ, chủ đề, bài phát âm, khung câu, thuật ngữ; định dạng dữ liệu | `huong-dan/du-lieu.md` |
| Service worker, cache, chạy offline | `huong-dan/cau-truc.md` (mục Service worker), `gia-su-ielts/public/sw.js` |
| Gia sư AI, `/api/ai`, chạy thử bằng wrangler | `huong-dan/cau-truc.md` (mục Gia sư AI), `gia-su-ielts/public/_worker.js` |
| Mã truy cập, `/api/ma`, trang `/quan-tri/`, KV `DEVICES`, hạn mức KV | `huong-dan/ma-truy-cap.md` |
| Lưu trữ, tiến độ, cài đặt mặc định | `gia-su-ielts/public/js/loi.js` (mục `lưu trữ`, `KEY`, `DEFAULTS`) |
| Kiểm tra sau khi sửa | `tools/kiem-tra-tach.mjs`, `tools/thu-ma-truy-cap.mjs` (khi sửa `_worker.js`) |
