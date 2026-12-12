# Dữ liệu: định dạng và cách thêm

Toàn bộ dữ liệu nằm trong `gia-su-ielts/public/data/`. Mỗi file khai báo vài hằng (`const`) dùng chung cho cả app. File lớn thì dùng `grep -n "const TÊN"` để tìm, rồi chỉ đọc hoặc sửa khoảng dòng cần thiết.

## Quy tắc chung

- **Chỉ thêm vào, không đổi tên hay xóa từ đã có, không đổi thứ tự `PRON_LESSONS`.** Tiến độ của người học lưu theo **tên từ** (`S.words["mother"]`) và theo **số thứ tự bài phát âm** (`S.pronDone[0]`). Đổi tên hay đổi thứ tự là người học mất tiến độ của mục đó.
- Chuỗi trong `'…'`: dấu nháy đơn phải viết `\'` (ví dụ `'I don\'t like ___.'`).
- Không dùng dấu `"`, `<`, `>` trong từ, cụm hay câu tiếng Anh: một số chỗ đưa thẳng giá trị vào HTML.
- Trong `WORD_LISTS` (chuỗi đặt giữa hai dấu `` ` ``): không dùng dấu `` ` `` và chuỗi `${`.
- Thêm xong thì chạy `node --check gia-su-ielts/public/data/<file>.js`, mở app thử trang liên quan, xem console không có lỗi.
- Sửa nội dung trong file đã có thì **không cần** đổi `SHELL` hay `CACHE`: service worker lấy file từ mạng trước. Chỉ khi thêm file mới mới cần.

## `data/tu-vung.js`

### `TOPICS`: chủ đề
```js
const TOPICS = { numbers:'Số đếm', family:'Gia đình', /* … */ academic:'Học thuật' };
```
Khóa (tiếng Anh, không dấu) → tên hiển thị. Muốn thêm chủ đề: thêm một cặp `khoa:'Tên'` rồi dùng khóa đó trong `WORD_LISTS`.

### `WORD_LISTS`: danh sách từ theo cấp
```js
const WORD_LISTS = [
{level:'Pre-A1', topic:'greetings', words:`
hello | /həˈləʊ/ | excl | xin chào
goodbye | /ˌɡʊdˈbaɪ/ | excl | tạm biệt
`},
// …
];
```
- Mỗi nhóm có `level`, `topic` và `words`.
  - `level` là một trong `Pre-A1`, `A1`, `A2`, `B1`, `B2`, `AWL`.
  - `topic` là một khóa có trong `TOPICS`.
- Mỗi dòng trong `words` có dạng **`từ | IPA | loại từ | nghĩa`**, cách nhau bằng `|`. Ví dụ loại từ: `n`, `v`, `adj`, `adv`, `excl`, `phr`.
- Một từ xuất hiện nhiều lần thì chỉ lấy **lần đầu tiên**: `js/loi.js` dựng `WORDS` và `WMAP` lúc nạp, bỏ qua từ trùng (không phân biệt hoa thường).
- Nhóm `Pre-A1` được học theo thứ tự từ trên xuống. Trang Nhập môn yêu cầu học 20 từ Pre-A1.
- **Thêm từ**: thêm dòng vào nhóm đúng cấp và chủ đề. Chưa có nhóm thì thêm `{level:'…', topic:'…', words:`…`},`. Nên đặt cạnh các nhóm cùng cấp.

## `data/chi-tiet-tu.js`

### `WORD_DETAILS`: chi tiết cho một số từ
```js
['mother','My mother cooks dinner every evening.','Mẹ tôi nấu bữa tối mỗi tối.',
 'mother tongue; single mother; mother and child','mother (n) – motherhood (n) – motherly (adj)',
 'mouth /maʊθ/ (cái miệng) — đừng nhầm'],
```
Mỗi dòng là một mảng 6 phần tử: **`[từ, câu ví dụ, nghĩa câu ví dụ, collocation (cách nhau bằng ;), họ từ, từ dễ nhầm]`**.
- `từ` phải viết **giống hệt** trong `WORD_LISTS` để ghép được với nhau (`DMAP[từ]`).
- Từ chưa có chi tiết thì người học bấm nút để gia sư AI soạn, kết quả lưu vào `S.aiCards`.
- Các dòng chú thích `// Gia đình`, `// Học tập`… chỉ để chia nhóm cho dễ đọc.

## `data/phat-am.js`

| Hằng | Định dạng | Dùng ở |
|---|---|---|
| `IPA_CHART` | `{ 'Tên nhóm': [[ký hiệu, từ ví dụ, mẹo cho người Việt, hay nhầm?], …], … }`. Nhóm hiện có: `Nguyên âm đơn`, `Nguyên âm đôi`, `Phụ âm`. `hay nhầm` = `1` thì ô có chấm vàng, bỏ trống thì không. | Phát âm → Bảng IPA |
| `MINIMAL_PAIRS` | `[từ 1, IPA 1, từ 2, IPA 2, nhóm]`, ví dụ `['ship','/ʃɪp/','sheep','/ʃiːp/','/ɪ/ – /iː/']`. Cặp cùng `nhóm` hiện chung một thẻ. Nút "Nói thử" cũng dùng: máy nghe ra từ còn lại của cặp (kể cả trong câu nhiều từ, vd "a sheep") thì báo mẹo âm của từ mẫu: câu đầu tiên của cột mẹo trong `IPA_CHART`, nên trong `nhóm` âm thứ nhất phải là âm của từ 1 (`/ɪ/ – /iː/` ↔ ship, sheep) và ký hiệu phải có trong `IPA_CHART`; nhóm không có ký hiệu (`Âm cuối`, `Đuôi -s`…) thì báo câu chung kèm IPA hai từ. | Cặp âm, Nghe đoán âm, Nói thử (`ACT.check` trong `js/loi.js`) |
| `ENDING_WORDS` | `[từ, cách đọc, nhóm]`. Nhóm `'s'` có cách đọc `s`, `z`, `ɪz`. Nhóm `'ed'` có cách đọc `t`, `d`, `ɪd`. | Âm cuối & -s/-ed |
| `FINAL_SOUNDS` | `[từ, IPA, âm cuối]`, ví dụ `['milk','/mɪlk/','lk']` | Âm cuối |
| `STRESS_WORDS` | `[từ, [các âm tiết], vị trí nhấn (0 = âm tiết đầu), quy tắc]`, ví dụ `['teacher',['tea','cher'],0,'…']` | Trọng âm |
| `LINKING` | `[cụm, cách đọc nối]`, ví dụ `['turn off','tur-noff']` | Trọng âm & ngữ điệu |
| `INTONATION` | `[câu, '↗' / '↘' / '↗↘', giải thích]` | Trọng âm & ngữ điệu |
| `PRON_LESSONS` | xem bên dưới | Lộ trình 10 bài |

### `PRON_LESSONS`: lộ trình phát âm
```js
{t:'/iː/ dài và /ɪ/ ngắn', s:['iː','ɪ'], w:[['sheep','/ʃiːp/',0], ['ship','/ʃɪp/',1], …]},
```
- `t` là tên bài.
- `s` là các âm luyện trong bài (ký hiệu IPA, không có dấu `/`).
- `w` là danh sách từ, mỗi từ có dạng `[từ, IPA, vị trí âm trong s]`. Ví dụ `0` nghĩa là từ đó chứa âm `s[0]`. Bài nghe dùng các từ này làm câu hỏi (hiện mỗi bài 8 từ).
- **Bài mới chỉ thêm vào cuối mảng.** Tiến độ lưu theo số thứ tự bài, và trang Nhập môn coi bài 1–3 (số `0`, `1`, `2`) là bước "Phát âm bài 1–3".

## `data/nhap-mon.js`

| Hằng | Định dạng |
|---|---|
| `ALPHABET` | `[chữ, cách đọc tên chữ (IPA), từ ví dụ, mẹo]`. Có `mẹo` thì ô được tô như "dễ nhầm", để `''` nếu không có. |
| `SPELL_WORDS` | mảng từ ngắn để luyện nghe đánh vần: `['cat','dog',…]` |
| `SENTENCE_FRAMES` | `[khung có ___, nghĩa, gợi ý điền]`. Các gợi ý cách nhau bằng `;`. Khung có 2 chỗ trống thì mỗi gợi ý ghi `a / b`, ví dụ `'mother / kind'`. |
| `PLACEMENT` | `[cấp, mô tả]` cho bài xếp trình độ lúc mở app lần đầu. `cấp` phải có trong `LEVELS` (`js/loi.js`). |
| `GLOSSARY` | `[thuật ngữ, giải thích]`, hiện ở trang Tài liệu. |

## Ôn thi NN1: `data/nn1*.js`

Định dạng `NN1_UNITS`, `NN1_PLAN`, `NN1_U[n]`, `NN1_MED`, `NN1_PHRASES`: xem `huong-dan/on-thi-nn1.md`. Mẫu đầy đủ ở `data/nn1-u1.js`.

## Cấu hình nằm trong `js/loi.js` (không phải `data/`)

Các hằng này ít khi đổi. Sửa thì đọc kỹ trước: `LEVELS`, `ROADMAP` (lộ trình CEFR → IELTS), `INTERVALS` (lịch ôn 1, 2, 4, 7, 15, 30 ngày), `LEARNED_AT`, `DAILY_GOAL`, `SKILLS`, `MISTAKE_TYPES`, `TASKS` (việc hôm nay), `ROTATION` (kỹ năng xoay vòng). **Không đổi `KEY` (`giaSuIELTS.v1`) và cấu trúc `DEFAULTS`.**

## Ví dụ nhanh

**Thêm 2 từ A2 chủ đề Du lịch**: trong `data/tu-vung.js`, tìm `grep -n "level:'A2', topic:'travel'"`, thêm vào trong chuỗi `words`:
```
luggage | /ˈlʌɡɪdʒ/ | n | hành lý
delay | /dɪˈleɪ/ | n, v | sự chậm trễ; trì hoãn
```

**Thêm chi tiết cho từ `luggage`**: thêm vào cuối `WORD_DETAILS` (trước `];`):
```js
['luggage','My luggage is too heavy.','Hành lý của tôi nặng quá.','carry luggage; lost luggage; hand luggage','luggage (n, không đếm được)','luggage không đếm được: "a piece of luggage"'],
```

**Thêm bài phát âm thứ 11**: thêm một phần tử `{t:…, s:[…], w:[…]}` vào **cuối** `PRON_LESSONS`. Ghi chú: trang Phát âm đang ghi "Lộ trình 10 bài" (`PRON_TABS` trong `js/phat-am.js`), cần sửa cả chữ đó.
