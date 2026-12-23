# Deploy

## Cloudflare Pages

- **Deploy tự động qua GitHub**: project Cloudflare `gia-su-ielts` kết nối repo này, gộp vào `main` là lên production ngay. Mỗi nhánh hoặc PR có link xem trước `https://<tên-nhánh>.gia-su-ielts.pages.dev` (bot Cloudflare ghi link trong PR). Thử trên link xem trước, bằng trình duyệt thật, rồi mới gộp.
- **Cài đặt build trên Cloudflare**: Build command để trống, Build output directory = `gia-su-ielts/public`, Root directory để trống. Không có bước build: Cloudflare đưa nguyên thư mục này lên. **Đổi tên hoặc chuyển thư mục `gia-su-ielts/public/` thì phải sửa cài đặt Cloudflare ngay lúc gộp**, nếu không trang sẽ 404.
- Chỉ `gia-su-ielts/public/` được deploy. `huong-dan/`, `tools/`, `CLAUDE.md` nằm ngoài nên không lên web.
- **Không tạo thêm project Cloudflare mới**: project mới có tên miền mới, mà tiến độ người học (localStorage) gắn với tên miền, nên người dùng sẽ mất tiến độ. Tên miền `*.pages.dev` không đổi được sau khi tạo; lần đổi từ `gia-su-iels` (gõ thiếu chữ "t") sang `gia-su-ielts` làm được vì lúc đó chưa có người dùng.
- `_worker.js` phải nằm ở **gốc** thư mục output (`public/_worker.js`).
- `tools/.goc/` (bản gốc dùng để so khi tách file) chỉ có trên máy, không commit, không deploy.
- Trước khi gộp: `node tools/kiem-tra-tach.mjs --cau-truc` phải báo **ĐẠT**.

## Kiểm tra sau mỗi lần deploy

Cả bản xem trước lẫn production:

- `/` mở được app;
- `/api/ai` trả `ready: true` (và `student`);
- `/quan-tri/` hiện ô mật khẩu quản trị (không cần đăng nhập để kiểm tra bước này);
- `/CLAUDE.md` **không** hiện nội dung file. Trả về trang app là đúng, vì file này nằm ngoài thư mục output;
- `/gia_su_ielts/` chuyển về `/`.

## Binding và secret trên Cloudflare

Chỉ ghi **tên**. Không bao giờ ghi giá trị vào repo, tài liệu hay chat.

| Tên | Loại | Dùng cho |
|---|---|---|
| `AI` | Workers AI | Gia sư AI (`/api/ai`) |
| `GROQ_API_KEY` | Secret | Gia sư AI, nguồn dự phòng Groq |
| `DEVICES` | KV (namespace `gia-su-ielts-devices`) | Mã truy cập gia sư AI: mã, thiết bị, đếm lần sai |
| `ADMIN_PASSWORD` | Secret | Mật khẩu trang quản trị `/quan-tri/` |
| `SECRET` | Secret | Ký cookie mã truy cập (`gs_auth`, `gs_admin`). Đổi là mọi học viên phải nhập lại mã |

- `_worker.js` dùng `env.AI`, `env.GROQ_API_KEY`, `env.DEVICES`, `env.SECRET`, `env.ADMIN_PASSWORD` và `env.ASSETS` (Pages tự có). Chi tiết mã truy cập: `huong-dan/ma-truy-cap.md`.
- Thêm binding hoặc secret mới thì thêm cho **cả Production và Preview**, rồi cập nhật bảng này và câu `env.…` ở trên.
- Tên binding không được trùng tên biến.
