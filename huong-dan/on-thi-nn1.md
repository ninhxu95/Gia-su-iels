# Ôn thi NN (Anh 1 → Anh 6)

Mục "Ôn thi NN" trên thanh bên, hiện có Anh 1 (NN1). Trang `#/nn1` dành cho sinh viên K48 Y khoa ôn học phần Ngoại ngữ 1 (Pre-intermediate, A2–B1). App chỉ để **học và luyện**. Thi thử cuối kỳ làm trên web Luyện đề HMTU (link ngoài), app không chạy đề thi.

## Học phần và cách thêm Anh 2…6

`js/nn1.js` có mảng `NN_HP`, mỗi học phần một dòng, `id` là `nn1`…`nn6`. Dòng chưa có `UNITS` hiện tab mờ "Sắp có", không bấm được. Học phần đang mở là biến `HP`; lựa chọn lưu ở `S.settings.nn` (không còn nội dung thì về Anh 1). Ba file `js/nn1*.js` dùng chung cho mọi học phần (đọc dữ liệu qua `HP`, giữ tên hàm `nn1…`), nên thêm học phần **không phải sửa logic**:

1. Tạo `data/nn2.js`, `data/nn2-u1.js`…, cùng định dạng với NN1, tên hằng đổi thành `NN2_…` (`NN2_EXAM_URL`, `NN2_EXAM_NAME`, `NN2_UNITS`, `NN2_U`, `NN2_PLAN`, `NN2_PHRASES`, `NN2_MOCK`, `NN2_MED`). Link trong `NN2_PLAN` viết `#/nn2/…`, `#/pron/nn2/<n>`.
2. Thêm thẻ `<script>` vào `index.html` trước `js/loi.js`, thêm file vào `SHELL` và tăng `CACHE` trong `sw.js`, cập nhật bảng thứ tự nạp trong `cau-truc.md`.
3. Điền dòng `nn2` trong `NN_HP`:
   `{id:'nn2',t:'Anh 2',ten:'Ngoại ngữ 2',EXAM_URL:NN2_EXAM_URL,EXAM_NAME:NN2_EXAM_NAME,UNITS:NN2_UNITS,U:NN2_U,PLAN:NN2_PLAN,PHRASES:NN2_PHRASES,MOCK:NN2_MOCK,MED:NN2_MED}`
   Mọi trường đều bắt buộc. Chưa có nội dung thì để `EXAM_URL:''`, `EXAM_NAME:''`, `U:{}`, `PHRASES:[]`, `MOCK:[]`, `MED:{roots:[],prefixes:[],suffixes:[],lessons:[]}`. Riêng `PLAN` phải có ít nhất một buổi, để rỗng thì Trang chủ ghi "Đã học đủ 0 buổi".

Tiến độ tự vào `S.nn2` (cùng cấu trúc `S.nn1`). Từ trong `vocab` phải có trong `WORD_LISTS`.

Giới hạn: cấu trúc đề (CLO, 40 câu), công thức điểm trong tab Thi thử và `NOI_CRIT` đang dùng chung cho mọi học phần; học phần có đề khác thì phải tách thêm vào `NN_HP`. `tools/kiem-tra-nn1.mjs` chỉ kiểm tra dữ liệu Anh 1.

## Đề cương tóm tắt

- Điểm tổng kết = Chuyên cần × 0,1 + Giữa kỳ × 0,3 + Cuối kỳ × 0,6. Qua môn khi ≥ 4,0.
- Giữa kỳ: thi nói theo cặp, 6 phút. Chấm 4 tiêu chí, mỗi tiêu chí 0–5: Grammar & Vocabulary, Discourse Management, Pronunciation, Interactive Communication.
- Cuối kỳ: 40 câu trắc nghiệm trong 50 phút, không có phần nghe. Gồm CLO1 Ngữ pháp 10 câu, CLO2 Từ vựng 10, CLO4 Đọc hiểu 15, CLO6 Thuật ngữ Y 5.
- 5 Unit (Lifestyle, Competitions, Transport, Challenges, The environment) và 4 bài Medical English (root và combining vowel, prefix, suffix, word building). Chi tiết từng Unit nằm trong `NN1_UNITS`.

## File

| File | Chứa |
|---|---|
| `data/nn1.js` | `NN1_EXAM_URL`, `NN1_EXAM_NAME`, `NN1_UNITS`, `const NN1_U = {}`, `NN1_PLAN` (14 buổi), `NN1_PHRASES` (câu nối), `NN1_MOCK` (kịch bản thi nói thử) |
| `data/nn1-u1.js` … `nn1-u5.js` | `NN1_U[n] = {vocab, grammar, reading, listening, pron, speaking}`. **`nn1-u1.js` là mẫu đầy đủ** |
| `data/nn1-y.js` | `NN1_MED = {roots, prefixes, suffixes, lessons}` |
| `js/nn1.js` | `NN_HP`, `HP`, `nnChon()`, `nnTabs()`, `PAGES.nn1`…, `NN1_TABS`, `NN1_TAB`, tiến độ `nn1()`, `nn1ExamBtn()`, `nn1Home()`, `nn1Quiz()`; tab Lộ trình, Thi thử, Ngữ pháp, Từ vựng, Đọc, Thuật ngữ Y |
| `js/nn1-nghe.js` | `NN1_TAB.nghe`; `PRON.nn1`… (tab "Theo Unit (Anh 1)" trong trang Phát âm) |
| `js/nn1-noi.js` | `NN1_TAB.noi`: tình huống, câu nối, thi nói thử |

Thứ tự nạp: các file `data/nn1*.js` đứng sau `data/nhap-mon.js`, trong đó `data/nn1.js` phải nạp trước `nn1-u*.js` vì chúng gán vào `NN1_U`. Các file `js/nn1*.js` đứng sau `js/cai-dat.js`, trước `js/khoi-dong.js`. `nn1-nghe.js` cần `PRON` của `js/phat-am.js` nên phải nạp sau file đó.

## Đường dẫn

Học phần khác dùng cùng các đường dẫn với `nn2`, `nn3`…

- `#/nn1/<tab>`: `lo-trinh`, `ngu-phap`, `tu-vung`, `doc`, `nghe`, `noi`, `y`, `thi-thu`.
- `#/nn1/<tab>/<n>`: chỉ Unit n (1–5), ví dụ `#/nn1/doc/1`.
- `#/nn1/<tab>/<id>`: một mục, ví dụ `#/nn1/ngu-phap/u1-ps`, `#/nn1/y/y1`.
- Tab Nói có thêm `#/nn1/noi/cau-noi` (câu nối) và `#/nn1/noi/thu` (thi nói thử).
- Phát âm theo Unit: `#/pron/nn1/<n>`.

Các đường dẫn này đã dùng trong `NN1_PLAN`, nên giao diện phải hiểu đúng chúng.

## Tiến độ: `S.nn1`

`S.nn1` **không nằm trong `DEFAULTS`**. Hàm `nn1()` tạo khóa này khi người học mở trang NN1 hoặc làm bài, và bổ sung trường còn thiếu. `S.nn1` được lưu cùng `S` bằng `save()`.

```js
S.nn1 = {plan:{0:true,…}, g:{'u1-ps':9}, r:{'u1-r1':4}, l:{'u1-l1':2}, s:{'u1-s1':1, thu:3.75}, m:{'y1':5},
         date:{mid:'2027-03-10', fin:'2027-05-20'}, cc:'9', gk:'6.5', sp:0.8}
```

- `plan[i]`: đã học buổi i của `NN1_PLAN`. **Chỉ thêm buổi vào cuối mảng, không đổi thứ tự.**
- `g`, `r`, `m`: điểm cao nhất theo id (ngữ pháp, đọc, thuật ngữ Y). Ghi bằng `nn1Best(trường, id, điểm)`.
- `l[id]`: số lượt nghe đã xong (1–3) của hội thoại; từ 1 trở lên thì hiện script. `s[id]`: 1 khi đã luyện xong tình huống nói. `s.thu`: điểm tự chấm trung bình (0–5) của lần thi nói thử gần nhất, là số chứ không phải 1, nên đừng đếm `s` như tập tình huống đã luyện.
- `sp`: tốc độ nghe đã chọn ở tab Nghe (0.6, 0.8 hoặc 1; không có thì 0.8). `nn1()` không tạo trường này, `js/nn1-nghe.js` ghi khi người học chọn.
- **Không đổi id đã phát hành.**
- `nn1Home()` (thẻ trên Trang chủ) chỉ đọc `S.nn1`, không tạo khóa.

## Sổ lỗi và thống kê

`nn1Quiz(title, list, kind, rec, ctx)` chạy bộ câu hỏi chung (`launch()`), tự xáo phương án và ghi `stat()` cùng `addMistake()`. Trang gọi hàm này phải có `quizCard()` và `<span id="nn1-diem">` (thẻ điểm, cập nhật ngay khi làm xong) trong HTML. Số câu cần để đạt ở `NN1_CAN`. Màn hình kết quả có nút "Bài tiếp": bài kế do `tiep()` của `launch()` trả về, không có thì là việc hôm nay chưa xong (`viecTiep()` trong `loi.js`).

| kind | Loại lỗi (`MISTAKE_TYPES`) | Kỹ năng (`SKILLS`) |
|---|---|---|
| `gram` | `gram` | `grammar` |
| `read` | `read` (Đọc hiểu) | `reading` |
| `med` | `med` (Thuật ngữ Y) | `vocab` |

Câu có chỗ trống `___` thì sổ lỗi ghi cả câu đã điền: câu sai → câu đúng. Lỗi chép chính tả ghi vào loại `vocab`.

Ngoại lệ không qua `nn1Quiz`:
- Tab Nghe: câu ý chính, chi tiết gọi `launch()` trực tiếp (vì phải ghi số lượt `l[id]`, không ghi điểm); chỉ ghi `stat('listening')`, không ghi sổ lỗi. Lượt 1, 2 xong khi làm hết bộ câu; lượt 3 xong khi đã Kiểm tra mọi câu chép chính tả (câu sai vẫn vào sổ lỗi `vocab`).
- Chép chính tả so từng từ: bỏ dấu câu, không phân biệt hoa thường, gạch nối tách thành hai từ (first-year = first year), okay = OK; dấu nháy phải gõ đúng (I'm, không phải Im). Vì vậy trong lời hội thoại **số viết bằng chữ** (fifteen, Room twelve), tên riêng viết thống nhất với bản dịch (Sa Pa).
- Bài phát âm theo Unit (`PRON.nn1`…): ghi `stat('pron')`, câu sai `addMistake('pron', …)`, xong bài gọi `complete('pron')` (đánh dấu việc Phát âm hôm nay). Máy đọc câu đầu của item sau khi bỏ phần trong ngoặc `( )` (`nn1PronSay`), nên tình huống tiếng Việt đặt trong ngoặc chỉ để hiện.
- Thẻ lật "Luyện tách thành tố" (tab Thuật ngữ Y) và bộ câu Từ vựng theo Unit (`grade(w, ok)`) cũng gọi `launch()` trực tiếp.

## Quy tắc soạn nội dung (bắt buộc cho mọi subagent)

1. **Mọi câu trắc nghiệm đều phải có giải thích tiếng Việt** (phần tử thứ 4), áp dụng cho ngữ pháp, đọc, nghe, phát âm và thuật ngữ Y.
   - Nói rõ vì sao đáp án đúng: nêu quy tắc, hoặc trích chỗ trong bài đọc, câu trong hội thoại.
   - Câu khó (khoảng nửa sau của bài ngữ pháp, câu suy luận hay nghĩa của từ trong bài đọc, câu tách thành tố) thì nói thêm vì sao từng phương án nhiễu sai, ví dụ "Sai: goes never (sai vị trí never), never go (thiếu -es)".
   - Gọi phương án bằng chính chữ của nó, **không gọi theo vị trí** (A, B, "phương án đầu", "câu 1"…), vì app xáo phương án.
   - `tools/kiem-tra-nn1.mjs` báo LỖI khi giải thích trống hoặc quá ngắn (dưới 25 ký tự).
2. **Câu hỏi đọc và nghe viết thành câu hỏi hoàn chỉnh như trong đề thi**, kết thúc bằng dấu `?`.
   - Ví dụ: "What is the main idea of the text?", "How do people feel after walking in a park for twenty minutes?", "Which word is closest in meaning to relaxed in paragraph 4?".
   - Không viết tắt kiểu "Main idea?", không bỏ lửng kiểu "Hepatitis means".
   - Câu hỏi thuật ngữ Y cũng viết hoàn chỉnh. Phương án thì được phép là cụm ngắn.
3. **Phát âm: IPA phải khớp đáp án.**
   - Bài đếm âm tiết: số nguyên âm trong IPA (tính cả nguyên âm đôi) phải bằng số âm tiết của đáp án.
   - Không chọn từ có âm tiết không nguyên âm (l, n ở cuối như hospital /ˈhɒspɪtl/, listen /ˈlɪsn/). Nếu buộc phải dùng thì thêm một câu giải thích vào `rule` và vào giải thích của câu đó.
   - Mọi IPA theo giọng Anh-Anh, thống nhất với `data/tu-vung.js`.
   - Riêng thuật ngữ Y viết theo chính tả Anh-Mỹ như giáo trình The Language of Medicine (anemia, hematology, esophagus). IPA vẫn theo giọng Anh-Anh. Nếu cách viết Anh-Anh khác thì ghi chú trong phần nghĩa, ví dụ (Anh-Anh: anaemia).

Thêm vào đó:
- Mỗi câu chỉ có một đáp án đúng rõ ràng. Phương án nhiễu là lỗi thật người học hay mắc.
- Đặt đáp án đúng rải đều ở các vị trí 0–3.
- Không chép nguyên văn Life hay The Language of Medicine.
- Trình độ A2–B1.
- Chạy `node tools/kiem-tra-nn1.mjs` sau khi soạn: không được có LỖI.

## Định dạng dữ liệu

Theo các quy tắc chung trong `du-lieu.md`:
- dấu nháy đơn viết `\'`
- không dùng `"`, `<`, `>`, dấu `` ` `` hay `${` trong chuỗi
- IPA theo giọng Anh-Anh

**Câu trắc nghiệm** (dùng chung cho mọi phần): `[câu, [phương án], chỉ số đáp án đúng, giải thích tiếng Việt]`.
- 4 phương án (phát âm có thể dùng 2–4), không trùng nhau. Chỉ một đáp án đúng rõ ràng. Phương án nhiễu là lỗi thật người học hay mắc.
- App xáo phương án khi hiện, nhưng trong dữ liệu vẫn **đặt đáp án ở các vị trí khác nhau**.
- Câu điền chỗ trống dùng `___` (3 dấu gạch dưới).
- Giải thích 1–2 câu tiếng Việt đơn giản, nêu quy tắc hoặc trích chỗ trong bài.

### `NN1_U[n]`

```js
NN1_U[1] = {
  vocab: ['habit', …],     // tên từ, phải có trong WORD_LISTS (viết y hệt)
  grammar: [{id, t, f:[công thức], use:[cách dùng], ex:[[en, vi]], err:[[câu sai, câu đúng, vì sao]], q:[10 câu, dễ → khó]}],
  reading: [{id, t, vi, text:[đoạn], words:[[từ, IPA, nghĩa]], q:[5 câu]}],
  listening: [{id, t, vi, who:[người nói 0, người nói 1], lines:[[0|1, en, vi]], gist:[1–2 câu], detail:[3–4 câu]}],
  pron: {t, rule:[quy tắc], ask:'câu hướng dẫn', items:[[từ hoặc câu máy đọc, [lựa chọn], đáp án, giải thích]]},
  speaking: [{id, t, vi, a:'vai máy', b:'vai bạn', turns:[[máy nói, nghĩa, gợi ý lượt bạn, mẫu mức 3, mẫu mức 5]], tip}],
};
```

| Phần | Mỗi Unit | Yêu cầu |
|---|---|---|
| `grammar` | 2 điểm, id như trong `NN1_UNITS[n].gram` | 3–5 câu ví dụ, 4–5 lỗi người Việt hay mắc, đúng 10 câu luyện từ dễ đến khó |
| `reading` | 3 bài, id `uN-r1…r3` | 150–250 từ, đúng chủ đề đọc của Unit, 5 câu kiểu đề thi (ý chính, chi tiết, nghĩa của từ trong bài, đúng/sai, suy luận), 5–8 từ khó |
| `listening` | 2 hội thoại, id `uN-l1, l2` | đúng chủ đề nghe, 8–12 lượt, câu ngắn, mỗi câu dưới 20 từ (để chép chính tả) |
| `pron` | 1 bài | 8–10 câu theo chủ đề phát âm của Unit; bài về ngữ điệu dùng lựa chọn `↗`, `↘`, `↗↘` |
| `speaking` | 3 tình huống, id `uN-s1…s3` | đóng vai theo cặp, 4–6 lượt; mẫu mức 3 ngắn và đúng, mẫu mức 5 có từ nối, chi tiết, hỏi lại bạn cặp |

Mức 3 theo bảng chấm: kiểm soát tốt ngữ pháp đơn giản, trả lời dài hơn cụm ngắn, có từ nối cơ bản, phát âm phần lớn nghe hiểu được, duy trì hội thoại mà ít cần nhắc.

### `NN1_MED`

```js
const NN1_MED = {
  roots:[[thành tố, nghĩa, ví dụ, nghĩa ví dụ]],     // ví dụ ['cardi/o','tim','cardiology','tim mạch học']
  prefixes:[['hyper-', …]], suffixes:[['-itis', …]],
  lessons:[{id:'y1', t, intro:[giải thích], terms:[[thuật ngữ, IPA, tách thành tố, nghĩa từng phần, nghĩa cả từ]], q:[5 câu]}],  // y1…y4
};
```

- Bảng cần khoảng 40 root, 25 prefix, 25 suffix.
- Mỗi bài có 5–8 thuật ngữ mẫu và 5 câu hỏi.
- Bài y4 (word building) có ít nhất 10 thuật ngữ để tách thành tố, kiểu `gastr/o/enter/o/logy`.

### `NN1_PHRASES`, `NN1_MOCK`

- `NN1_PHRASES`: `[nhóm, tiếng Anh, nghĩa]`. Các nhóm (viết đúng như trong dữ liệu): `Mở đầu`, `Đáp lời`, `Hỏi lại khi không nghe rõ`, `Giữ lượt, nối ý`, `Gợi ý, quyết định`, `Kết thúc`.
- `NN1_MOCK`: kịch bản thi nói thử 6 phút (`#/nn1/noi/thu`), máy đóng vai giám khảo và bạn cặp:

```js
const NN1_MOCK = [{id:'m1', t, vi, parts:[{t, vi, turns:[[ai, en, vi, gợi ý, mẫu mức 3, mẫu mức 5], …]}, …]}, …];
```

  - `ai`: `'g'` giám khảo, `'b'` bạn cặp.
  - `gợi ý` và hai mẫu để `''` nghĩa là lượt chỉ nghe, người học không trả lời (lời dặn đề đầu Phần 2, câu kết bài).
  - Mỗi kịch bản 3 phần: Phần 1 giám khảo hỏi về bản thân (4 lượt), Phần 2 đóng vai với bạn cặp (1 lượt dặn đề + 5 lượt), Phần 3 câu hỏi mở rộng (2 câu + câu kết).
  - Hiện có `m1` Lối sống và thể thao (Unit 1–2), `m2` Giao thông và chuyện đã xảy ra (Unit 3–4), `m3` Môi trường và mua sắm (Unit 5). **Không đổi id đã phát hành**; thêm kịch bản vào cuối mảng.
- Thi nói thử: đồng hồ 6:00 chỉ đếm, không tự phát tiếng; máy chỉ nói trong lượt bấm (yêu cầu của iPhone). Rời trang giữa chừng thì `clearInterval`, `speechSynthesis.cancel()`, dừng micro và chuyển `NOI_EX.phase` sang `pause` (giữ lượt, bản ghi, câu đang gõ, giờ còn lại); quay lại có nút "Thi tiếp". Bài đang dở lưu tạm ở `sessionStorage['giaSu.thiNoi']` (không thuộc `giaSuIELTS.v1`) nên tải lại trang vẫn thi tiếp được; đóng hẳn tab thì mất. `nn1NoiFinish()` xóa bản lưu khi nộp bài hoặc kết thúc sớm. Kết quả gồm bản ghi, bảng tự chấm 4 tiêu chí và nút tùy chọn nhờ gia sư AI chấm (`runAI` + `tutor()`, chưa có mã thì tự mở hộp nhập mã).
- Micro đang nghe (`MIC` của `loi.js`) thì các nút chuyển lượt (Lượt tiếp, Xong lượt, Kết thúc) không chạy mà nhắc bấm lại nút Nói (`nn1NoiMicBusy`), để câu máy nói tiếp không cắt micro.

## Nút thi thử

- Hàm `nn1ExamBtn(cls)` tạo nút `<a href=NN1_EXAM_URL target="_blank" rel="noopener">`. `NN1_EXAM_URL` để trống thì nút thành "Thi thử: đang chuẩn bị" và không bấm được.
- Nút có ở 3 chỗ: tab Thi thử, cuối mỗi Unit (`nn1UnitEnd(n)`), thẻ NN1 trên Trang chủ. Tab Lộ trình cũng có.
- `sw.js` bỏ qua mọi yêu cầu khác nguồn (`url.origin !== location.origin`), nên link ngoài không bị chặn hay lưu cache.
- Khi app chạy dạng PWA, link `target="_blank"` mở ra ngoài app: trên iPhone là khung Safari, trên Android là Chrome. App vẫn giữ nguyên trang đang mở.

## Ràng buộc nội dung

- Không chép nguyên văn bài đọc, bài nghe hay bài tập trong Life hoặc The Language of Medicine. Tự viết nội dung mới cùng chủ đề và cùng điểm ngữ pháp.
- Trình độ A2–B1: câu ngắn, từ thông dụng. Giải thích bằng tiếng Việt đơn giản.
- Không soạn câu thi thử cuối kỳ trong repo này. Kho đề NH-TA1 soạn trong repo Luyen-de-HMTU.
