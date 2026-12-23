# Gia sư IELTS: web gia sư tiếng Anh cho người Việt, từ Pre-A1 đến IELTS (phát âm, từ vựng, nhập môn, tiến độ và sổ lỗi, gia sư AI sửa câu)

- HTML, CSS, JavaScript thuần: **không framework, không bước build**, không `npm install`.
- **Cloudflare Pages** project `gia-su-ielts`, kết nối GitHub, output `gia-su-ielts/public/`: **gộp `main` là lên production**.
- `public/_worker.js` lo `/api/ai` (Workers AI, Groq dự phòng), `/api/ma`, `/quan-tri/`, chuyển 301 `/gia_su_ielts…` về `/`; đường dẫn khác trả file tĩnh. **Chỉ `POST /api/ai` cần mã**, phần còn lại ai cũng dùng được.
- Tiến độ người học ở `localStorage`, khóa `giaSuIELTS.v1`. Repo để **Public**.

## Quy tắc

1. **Chỉ sửa đúng đoạn cần sửa**: không viết lại cả file, không đổi tên biến khi không cần.
2. **File lớn** (`data/*.js`, `js/loi.js`, `js/tu-vung.js`): dùng `grep` hoặc đọc theo khoảng dòng, không đọc cả file một lần.
3. **Giữ thứ tự nạp script** trong `index.html`: `data/` → `js/loi.js` → file trang → `js/khoi-dong.js`; script thường (không `type="module"`), `const` toàn cục dùng chung, mỗi tên khai báo ở **một** file (xem `huong-dan/cau-truc.md`).
4. **Đường dẫn tuyệt đối**: `/app.css`, `/js/loi.js`, `/data/tu-vung.js`, `/manifest.webmanifest`, `/icon.svg`, `register('/sw.js')`.
5. **Không đổi** khóa `giaSuIELTS.v1`, cấu trúc `DEFAULTS` (`js/loi.js`), tên từ đã có trong `WORD_LISTS`, thứ tự `PRON_LESSONS`: tiến độ lưu theo tên từ và số thứ tự bài, đổi là người dùng mất tiến độ.
6. **Thêm/đổi tên/xóa file trong `public/`** thì cập nhật `SHELL` trong `public/sw.js`; việc đó hoặc sửa logic `sw.js` đều phải **tăng số phiên bản `CACHE` trong `sw.js`** (số hiện tại xem `huong-dan/cau-truc.md`), rồi chạy `node tools/kiem-tra-tach.mjs --cau-truc` (bắt `SHELL` thiếu/thừa file).
7. **Không đặt file `.md` hay khóa bí mật trong `public/`** (mọi thứ trong đó deploy công khai); khóa chạy thử `.dev.vars` để ở `gia-su-ielts/` (đã gitignore); không bao giờ commit khóa, không bao giờ hỏi xin khóa.
8. **Mỗi việc một nhánh**, gộp qua PR; không push/tạo PR khi chưa được đồng ý; trước khi gộp chạy `node tools/kiem-tra-tach.mjs --cau-truc` (phải **ĐẠT**) và thử link xem trước `https://<tên-nhánh>.gia-su-ielts.pages.dev` trên trình duyệt thật; gộp `main` là lên production ngay.
9. **Đổi cấu trúc** (thêm/bớt file, đổi thứ tự nạp, đổi định dạng dữ liệu) thì cập nhật `huong-dan/`.
10. Giải thích và chú thích bằng tiếng Việt.

### Không được làm

- Không sửa **logic bảo mật** khi chưa được hỏi: kiểm tra mã, cookie và chữ ký, giới hạn thiết bị, chặn đoán sai, trang `/quan-tri/` (mục "MÃ TRUY CẬP GIA SƯ AI" trong `_worker.js`), việc chỉ khóa `POST /api/ai`.
- Không bao giờ yêu cầu gửi `SECRET`, `ADMIN_PASSWORD`, `GROQ_API_KEY` hay mã học viên, kể cả để thử; muốn thử thì dùng `tools/thu-ma-truy-cap.mjs` (tự tạo khóa giả).
- Không đổi tiền tố mã `HMTU`, tên cookie `gs_auth`/`gs_dev`/`gs_admin`, định dạng khóa KV `code:`/`dev:`/`fail:`: đổi là mọi học viên mất mã hoặc phải nhập lại.
- Không đưa trang quản trị thành file trong `public/` hay vào `SHELL` của `sw.js`.
- Không thêm `confirm()` mới; dùng `openModal`.

## Khi làm việc với… thì đọc file…

| Khi làm việc với… | Đọc |
|---|---|
| Cây thư mục, vai trò từng file, thứ tự nạp script, file nào gọi file nào | `huong-dan/cau-truc.md` |
| Thêm từ, chủ đề, bài phát âm, khung câu, thuật ngữ; định dạng dữ liệu | `huong-dan/du-lieu.md` |
| Service worker, cache, chạy offline | `huong-dan/cau-truc.md` (mục Service worker), `gia-su-ielts/public/sw.js` |
| Gia sư AI, `/api/ai`, chạy thử bằng wrangler | `huong-dan/cau-truc.md` (mục Gia sư AI), `gia-su-ielts/public/_worker.js` |
| Mã truy cập, `/api/ma`, trang `/quan-tri/`, KV `DEVICES`, hạn mức KV | `huong-dan/ma-truy-cap.md` |
| Lưu trữ, tiến độ, cài đặt mặc định | `gia-su-ielts/public/js/loi.js` (mục `lưu trữ`, `KEY`, `DEFAULTS`) |
| Trang Ôn thi NN (`#/nn1`…), học phần Anh 1–6, `data/nn1*.js`, `js/nn1*.js`, `S.nn1` | `huong-dan/on-thi-nn1.md` |
| Kiểm tra sau khi sửa | `tools/kiem-tra-tach.mjs`, `tools/thu-ma-truy-cap.mjs` (khi sửa `_worker.js`) |
| Deploy, Cloudflare, binding/secret, kiểm tra sau deploy | `huong-dan/deploy.md` |
