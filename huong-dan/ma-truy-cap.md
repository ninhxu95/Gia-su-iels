# Mã truy cập gia sư AI

Chỉ **gia sư AI** (`POST /api/ai`) cần mã. Phần còn lại của app (phát âm, từ vựng, nhập môn, tiến độ, tài liệu…) ai cũng dùng được, không cần mã.

Toàn bộ logic nằm trong `gia-su-ielts/public/_worker.js` (mục "MÃ TRUY CẬP GIA SƯ AI" và trang quản trị ở cuối file). Không có `functions/`, không đổi cài đặt Cloudflare. Hệ thống chép từ repo luyện đề `ninhxu95/Luyen-de-HMTU` (`functions/_middleware.js`), có chỉnh lại cho app này.

> **Không sửa logic bảo mật** (kiểm tra mã, cookie, chữ ký, giới hạn thiết bị, chặn đoán sai, trang quản trị) khi chưa được hỏi. **Không bao giờ hỏi xin** giá trị `SECRET`, `ADMIN_PASSWORD` hay mã học viên.

## Mã

- Dạng `HMTU-XXXX-XXXX-XXXX`: tiền tố `HMTU` cộng 12 ký tự ngẫu nhiên từ bảng 31 ký tự `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (đã bỏ 0/O, 1/I/L cho khỏi nhầm). Có khoảng 31¹² ≈ 7,9×10¹⁷ khả năng.
- Mã do **máy chủ** tạo (`randomCode`) bằng `crypto.getRandomValues`. Byte ≥ 248 (= 8 × 31) bị bỏ, nên mọi ký tự có xác suất bằng nhau, không lệch phân bố.
- Khi kiểm tra (`normCode`): đổi sang chữ hoa, bỏ dấu gạch, dấu cách và mọi ký tự không phải chữ hoặc số. Học viên gõ **thiếu tiền tố** (đúng 12 ký tự) thì tự thêm `HMTU`. Ví dụ `ab3k 9xq2-mn7p` được hiểu là `HMTUAB3K9XQ2MN7P`.
- Khóa KV luôn lưu theo dạng **đã chuẩn hóa** (không gạch): `code:HMTUAB3K9XQ2MN7P`.
- **Mã ở app này tách riêng với bên luyện đề**: hai app dùng hai KV khác nhau, nên mã luyện đề không dùng được ở đây và ngược lại, dù cùng tiền tố `HMTU`.

## Dữ liệu trong KV (binding `DEVICES`)

| Khóa | Giá trị | Ghi khi nào |
|---|---|---|
| `code:<MÃ>` | `{ name, locked, created }`; metadata giống vậy để trang quản trị đọc nhanh | Quản trị tạo mã, sửa tên, khóa hay mở |
| `dev:<MÃ>` | `{ list: [{ id, t }], reset }`; metadata `{ n }` = số thiết bị | Nhập mã trên máy mới hoặc nhập lại mã, bỏ mã trên máy, cập nhật `t` (tối đa 1 lần mỗi 24 giờ mỗi thiết bị) |
| `fail:ma:<IP>` | số lần nhập sai mã, tự xóa sau 15 phút | Chỉ khi gõ **sai** |
| `fail:qt:<IP>` | số lần sai mật khẩu quản trị, tự xóa sau 15 phút | Chỉ khi gõ **sai** |

- `id`: mã thiết bị 128 bit ngẫu nhiên (32 ký tự hex), nằm trong cookie `gs_dev` của trình duyệt.
- `t`: lần dùng gần nhất. `reset`: lần học viên tự gỡ thiết bị gần nhất.
- Xóa mã thì xóa luôn `dev:<MÃ>`.

## Thiết bị

- Mỗi mã tối đa **2 thiết bị** (`MAX_DEVICES`). Mỗi trình duyệt là một thiết bị, kể cả cửa sổ ẩn danh.
- Nhập lại mã trên cùng trình duyệt thì không tốn thêm lượt, vì `gs_dev` được giữ.
- Thiết bị không dùng quá **14 ngày** (`DEVICE_IDLE_DAYS`) tự nhả lượt khi có máy mới nhập mã.
- Đủ 2 máy: học viên được **tự gỡ thiết bị dùng lâu nhất**, mỗi **7 ngày** một lần (`SELF_RESET_DAYS`). Chưa đủ 7 ngày thì app báo ngày được tự gỡ lại, hoặc nhờ quản trị gỡ.
- **Ân hạn 3 phút** (`LOGIN_GRACE`): KV cần khoảng 60 giây mới đọc lại được dữ liệu vừa ghi. Cookie có ghi thời điểm nhập mã (có chữ ký), nên trong 3 phút đầu vẫn cho dùng dù danh sách thiết bị đọc được chưa có máy mới.
- Nút "Bỏ mã trên máy này" (Cài đặt) xóa cookie `gs_auth` và nhả lượt của máy đó.

## Cookie (ký bằng `SECRET`)

Mọi cookie đều `HttpOnly; Secure; SameSite=Strict; Path=/`.

| Cookie | Nội dung | Thời hạn |
|---|---|---|
| `gs_auth` | `MÃ.THIẾT-BỊ.THỜI-ĐIỂM.chữ-ký`, chữ ký = HMAC-SHA256(`SECRET`, `"MÃ.THIẾT-BỊ.THỜI-ĐIỂM"`) | 1 năm |
| `gs_dev` | mã thiết bị (không cần ký, chỉ dùng để nhận ra máy) | 1 năm |
| `gs_admin` | HMAC-SHA256(`SECRET`, `"admin:" + ADMIN_PASSWORD`) | 30 ngày |

- Chữ ký được so trong thời gian không đổi (`same`).
- Đổi `ADMIN_PASSWORD` thì mọi phiên quản trị cũ hết hiệu lực. Đổi `SECRET` thì **mọi học viên phải nhập lại mã** và mọi phiên quản trị cũ cũng hết.
- Mỗi lần `POST /api/ai`, máy chủ kiểm tra: chữ ký đúng → mã còn trong KV → mã không bị khóa → thiết bị còn trong danh sách (hoặc còn trong 3 phút ân hạn).
- Trạng thái mã **không** lưu vào `localStorage` (`giaSuIELTS.v1` và `DEFAULTS` không đổi). Xóa tiến độ không làm mất mã.

## API

| Đường dẫn | Ai gọi | Trả về |
|---|---|---|
| `GET /api/ai` | app, mỗi lần mở | `{ ready, providers, student }`. `student` chỉ có trạng thái và tên của **chính** người hỏi: `{ state: 'ok', name, admin }` hoặc `{ state }` |
| `POST /api/ai` | gia sư AI | Có mã hợp lệ hoặc phiên quản trị: như cũ. Không có: **401** `{ error, state }` |
| `POST /api/ma` `{ code, takeover? }` | ô nhập mã | 200 `{ ok, state: 'ok', name }` + cookie; 403 sai mã, mã khóa, quá số thiết bị; 429 đoán sai nhiều lần; 503 KV lỗi |
| `POST /api/ma/thoat` | nút "Bỏ mã trên máy này" | 200, xóa `gs_auth`, nhả lượt thiết bị |
| `GET /quan-tri/` | quản trị viên | Trang đăng nhập hoặc trang quản trị |
| `POST /api/quan-tri/dang-nhap` | form mật khẩu | 303 về `/quan-tri/` + cookie `gs_admin` |
| `GET /api/quan-tri/thoat` | link "Đăng xuất" | 303, xóa `gs_admin` |
| `GET/POST /api/quan-tri` | trang quản trị | Danh sách mã; thao tác `tao`, `sua`, `go-thiet-bi`, `xoa` |

`state` của học viên: `none` (chưa có mã hoặc cookie sai), `ok`, `locked` (mã bị khóa), `revoked` (mã đã bị xóa), `removed` (thiết bị đã bị gỡ), `error` (KV lỗi đọc), `setup` (thiếu `SECRET` hoặc `DEVICES`). Khi nhập mã còn có `wrong`, `full`, `blocked`.

`POST /api/ma` và `POST /api/quan-tri` bắt buộc `Content-Type: application/json`. Cùng với `SameSite=Strict`, điều này chặn trang lạ gửi yêu cầu thay người dùng.

## Chặn đoán sai nhiều lần

- Nhập **sai mã 10 lần** trong 15 phút từ cùng một IP: trả 429, kể cả khi lần sau gõ đúng. Đợi 15 phút.
- Sai **mật khẩu quản trị 5 lần** trong 15 phút từ cùng một IP: trả 429.
- Mỗi lần sai còn chờ thêm 0,4 giây (mã) hoặc 1 giây (mật khẩu).
- Chỉ ghi KV khi gõ sai. Gõ đúng không ghi. Đang bị chặn thì không ghi thêm.
- Nhập mã đang bị khóa không tính là đoán sai (người đó đã biết mã).
- **Giới hạn 10/5 lần chỉ mang tính tương đối**: KV cần khoảng 60 giây mới cập nhật giữa các máy chủ Cloudflare, nên người gửi dồn dập hoặc qua nhiều máy chủ có thể thử thêm vài lần trước khi bị chặn. Bảo vệ chính vẫn là mã dài (≈ 7,9×10¹⁷ khả năng).
- Không đọc được bộ đếm (KV lỗi) thì coi như 0 lần sai. Khi đó vẫn còn bước chờ, và với mã học viên thì cũng không đọc được mã nên không ai vào được.
- Bên luyện đề **chưa có** chặn theo số lần sai (chỉ chờ 0,4 giây hoặc 1 giây). Phần đếm số lần sai là thêm mới ở app này.

## Hạn mức KV (gói miễn phí)

Gói miễn phí mỗi ngày (đặt lại lúc 0 giờ UTC, tức 7 giờ sáng giờ Việt Nam): 100.000 lần đọc, **1.000 lần ghi**, 1.000 lần xóa, 1.000 lần liệt kê.

Ước tính số lần **ghi** mỗi ngày:

| Việc | Số lần ghi |
|---|---|
| Mỗi thiết bị có dùng AI trong ngày | tối đa 1 (cập nhật `t`, chỉ khi lần ghi trước đã cách hơn 24 giờ) |
| Nhập mã trên máy mới, nhập lại mã, tự gỡ thiết bị | 1 mỗi lần |
| Bỏ mã trên máy này | 1 |
| Gõ sai mã hoặc sai mật khẩu quản trị | 1 mỗi lần (tối đa 10 hoặc 5 mỗi IP mỗi 15 phút) |
| Quản trị tạo mã | 1 mỗi mã |
| Quản trị sửa tên, khóa, mở | 1 mỗi lần |
| Quản trị gỡ thiết bị, xóa mã | tính vào hạn mức **xóa**, không tính vào ghi |

Ví dụ, mỗi học viên dùng 2 máy mỗi ngày:

| Số học viên | Ghi để cập nhật `t` | Cộng nhập mã, gõ sai (ước) | Tổng ước tính |
|---|---|---|---|
| 50 | ≤ 100 | ~20 | ~120 |
| 100 | ≤ 200 | ~30 | ~230 |
| 200 | ≤ 400 | ~50 | ~450 |
| 400 | ≤ 800 | ~80 | ~880, gần chạm 1.000 |

- Số lần **đọc**: mỗi lần mở app (`GET /api/ai`) và mỗi lần gọi AI tốn 2 lần đọc. 100 học viên × 50 lần mỗi ngày ≈ 10.000, còn xa hạn mức 100.000.
- Trang quản trị tốn 2 lần liệt kê mỗi lần tải (cộng thêm 1 lần cho mỗi 1.000 khóa).
- Kẻ xấu gõ sai từ rất nhiều IP có thể làm hết lượt ghi trong ngày. Khi đó xem mục dưới.

## Khi KV lỗi hoặc hết hạn mức

| Tình huống | Học viên đã có mã trên máy này | Nhập mã trên máy mới | Người không có mã |
|---|---|---|---|
| **Hết lượt ghi** (hoặc ghi lỗi) | Vẫn dùng AI bình thường (không cần ghi; cập nhật `t` lỗi thì bỏ qua) | 503: "Máy chủ chưa lưu được thiết bị mới (có thể đã hết lượt ghi dữ liệu trong ngày)…", **không** có cookie | 401 |
| **Đọc lỗi** | 503: "Chưa kiểm tra được mã truy cập…", **không** gọi AI | 503 | 401 |
| Thiếu `SECRET` hoặc `DEVICES` | 503 `setup` | 503 `setup` | 503 `setup` |

Không trường hợp nào mở AI cho người không có mã. Máy đã có trong danh sách mà nhập lại mã lúc hết lượt ghi thì vẫn được nhận.

Quản trị viên (cookie `gs_admin`) dùng AI không cần KV.

## Trang quản trị `/quan-tri/`

- Đăng nhập bằng secret `ADMIN_PASSWORD`. Trang nằm luôn trong `_worker.js` (`ADMIN_CSS`, `ADMIN_BODY`), **không** có file trong `public/`, **không** nằm trong `SHELL`.
- Trả `Cache-Control: no-store`, thẻ `<meta name="robots" content="noindex, nofollow">`, header `X-Robots-Tag: noindex, nofollow` và `X-Frame-Options: DENY`. Service worker không xử lý `/quan-tri/` và `/api/`.
- Làm được: tạo mã theo danh sách tên (mỗi dòng một người, tối đa 200 mỗi lần), sửa tên, khóa và mở mã, xem số thiết bị, gỡ thiết bị, xóa hẳn mã, tìm theo tên hoặc mã, chép bảng sang Excel, tải `.csv`.
- Mỗi thao tác lưu ngay. Thao tác `sua` gửi đủ bản ghi (tên, khóa, ngày tạo), máy chủ không đọc lại, để không đọc phải bản cũ vì KV chậm.
- **Tạo mã xong, chờ khoảng 1 phút** rồi mới gửi cho học viên. Khóa, mở, gỡ thiết bị cũng có hiệu lực sau khoảng 1 phút.
- Đã đăng nhập quản trị thì dùng gia sư AI không cần mã (Cài đặt hiện "Đã kích hoạt: Quản trị viên").
- So với bên luyện đề: không có module và quyền theo module; khóa là cờ `locked` (mở lại được), không phải xóa mã; không có nút "Đồng bộ"; không có mục nạp mã từ file cũ.

## Phía app

- `js/loi.js`, mục gia sư AI: `AIST.student`, `AI_LABEL.need` ("Cần mã"), `aiDot`, `maStatus`, `maForm`, `askCode` (hộp nhập mã, dùng `openModal`), `sendCode`. Các nút `ACT['ma-giu']`, `ACT['ma-nhap']`, `ACT['ma-thoat']`, `ACT['ma-thoat-ok']` nằm ở mục điều hướng (sau khi có `ACT`).
- `ai()` gặp 401 thì đổi chấm trạng thái sang "Cần mã" và mở hộp nhập mã.
- `js/cai-dat.js`: `maCard()` trong thẻ Gia sư AI, gồm trạng thái ("Chưa có mã", "Đã kích hoạt: <tên>", "Mã bị khóa / quá số thiết bị"), ô nhập mã, nút "Bỏ mã trên máy này".
- `app.css`: `.dot.need` (vòng rỗng), `.ma-msg`.

## Kiểm tra

- `node tools/thu-ma-truy-cap.mjs`: nạp `_worker.js` thật trong Node với KV giả, AI giả, đồng hồ giả (tua thời gian). Chạy hơn 100 trường hợp: không có mã, mã đúng, mã sai, gõ thiếu tiền tố, mã bị khóa, thiết bị thứ 3, tự gỡ, ân hạn 3 phút, 14 ngày, cookie bị sửa, sai mật khẩu quản trị, đoán sai nhiều lần, chỉ ghi KV khi cần, KV lỗi ghi, KV lỗi đọc, thiếu cài đặt, phân bố ký tự của mã. Phải báo **ĐẠT**.
- Sau khi deploy bản xem trước, thử trên trình duyệt thật (xem mô tả PR).
