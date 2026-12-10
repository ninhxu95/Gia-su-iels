# Gia sư IELTS

Ứng dụng web gia sư tiếng Anh cho người Việt, từ con số 0 (Pre-A1) đến IELTS: phát âm, từ vựng, nhập môn, tiến độ và sổ lỗi, gia sư AI sửa câu.

- HTML, CSS, JavaScript thuần. **Không có framework, không có bước build**, không `npm install`.
- Chạy trên **Cloudflare Pages** (project `gia-su-iels`), **kết nối GitHub**: gộp vào `main` là tự deploy production. Thư mục output: `gia-su-ielts/public/`.
- `public/_worker.js` xử lý `/api/ai` (Cloudflare Workers AI trước, Groq dự phòng), chuyển 301 địa chỉ cũ `/gia_su_ielts…` về `/`. Các đường dẫn khác trả file tĩnh.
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
  - `/CLAUDE.md` **không** hiện nội dung file. Trả về trang app là đúng, vì file này nằm ngoài thư mục output.

### Binding và secret trên Cloudflare

Chỉ ghi **tên**. Không bao giờ ghi giá trị vào repo, tài liệu hay chat.

| Tên | Loại | Dùng cho |
|---|---|---|
| `AI` | Workers AI | Gia sư AI (`/api/ai`) |
| `GROQ_API_KEY` | Secret | Gia sư AI, nguồn dự phòng Groq |
| `DEVICES` | KV (namespace `gia-su-ielts-devices`) | Tính năng mã truy cập AI sắp làm. **Hiện chưa dùng.** |
| `ADMIN_PASSWORD` | Secret | Tính năng mã truy cập AI sắp làm. **Hiện chưa dùng.** |
| `SECRET` | Secret | Tính năng mã truy cập AI sắp làm. **Hiện chưa dùng.** |

- Thêm binding hoặc secret mới thì thêm cho **cả Production và Preview**, rồi cập nhật bảng này và `huong-dan/cau-truc.md`.
- Tên binding không được trùng tên biến.

## Khi làm việc với… thì đọc file…

| Khi làm việc với… | Đọc |
|---|---|
| Cây thư mục, vai trò từng file, thứ tự nạp script, file nào gọi file nào | `huong-dan/cau-truc.md` |
| Thêm từ, chủ đề, bài phát âm, khung câu, thuật ngữ; định dạng dữ liệu | `huong-dan/du-lieu.md` |
| Service worker, cache, chạy offline | `huong-dan/cau-truc.md` (mục Service worker), `gia-su-ielts/public/sw.js` |
| Gia sư AI, `/api/ai`, chạy thử bằng wrangler | `huong-dan/cau-truc.md` (mục Gia sư AI), `gia-su-ielts/public/_worker.js` |
| Lưu trữ, tiến độ, cài đặt mặc định | `gia-su-ielts/public/js/loi.js` (mục `lưu trữ`, `KEY`, `DEFAULTS`) |
| Kiểm tra sau khi sửa | `tools/kiem-tra-tach.mjs` |
