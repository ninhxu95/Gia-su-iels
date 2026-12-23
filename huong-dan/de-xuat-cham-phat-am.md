# Đề xuất: chấm phát âm cho nút "Nói thử"

**Ngày kiểm tra nguồn: 2026-12-12.** Giá Azure xem ở hai vùng `eastus` và `southeastasia` (giá S1 giống nhau ở cả hai). Mọi con số dưới đây đều kèm nguồn; chỗ không tìm được nguồn chính thức ghi "chưa xác minh". Không có khóa hay mã thật trong file này.

Hiện trạng: `listen` trong `gia-su-ielts/public/js/loi.js` dùng `SpeechRecognition` (Safari iPhone: `webkitSpeechRecognition`), chỉ kiểm tra máy nhận ra đúng từ, không chấm âm.

---

## 1. So sánh dịch vụ

Đã so ba dịch vụ có tài liệu công khai: Azure, Speechace, SpeechSuper. Google Cloud và AWS **chưa xem xét** (chưa xác minh có tính năng chấm phát âm tương đương hay không), nên không đưa vào bảng.

| Tiêu chí | Azure AI Speech (Pronunciation Assessment) | Speechace API | SpeechSuper |
|---|---|---|---|
| Điểm âm (phoneme) | Có: điểm từng âm, âm tiết, từ, cả câu, ký hiệu IPA ([MS Learn](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment)) | Có: `quality_score` từng âm trong `phone_score_list` ([Speechace docs](https://api-docs.speechace.com/llms-full.txt)) | Có chấm từ/câu/đoạn (scripted); chi tiết phoneme chưa xác minh trong tài liệu đã đọc |
| Trọng âm (stress) | Nằm trong điểm prosody ("stress, intonation, speaking speed, rhythm"), chỉ en-US ([MS Learn](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/rest-speech-to-text-short)) | Có `stress_level`, `stress_score` ở âm và âm tiết ([Speechace docs](https://api-docs.speechace.com/llms-full.txt)) | Chưa xác minh |
| Độ trôi chảy (fluency) | Có `FluencyScore` (tính trong giá cơ bản) ([MS Learn](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/pronunciation-assessment-tool)) | Có, bật bằng `include_fluency=1` (tốc độ, ngắt nghỉ, ngập ngừng, lặp, ngữ điệu) ([Speechace docs](https://api-docs.speechace.com/llms-full.txt)) | Chưa xác minh |
| Prosody / ngữ điệu | Có `ProsodyScore`, chỉ en-US, **tính thêm tiền** ([MS Learn](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/pronunciation-assessment-tool)) | Có `include_intonation`, chỉ en-us và en-gb ([Speechace docs](https://api-docs.speechace.com/llms-full.txt)) | Chưa xác minh |
| Cách tính tiền | **Theo thời lượng âm thanh gửi lên**, tính theo giây ([Azure Pricing](https://azure.microsoft.com/en-us/pricing/details/cognitive-services/speech-services/)) | **Theo lượt**: $0,008 mỗi "15-second request" (Basic/Pro), $0,0125 (Premium); chỉ lượt thành công mới tính ([Speechace FAQ](https://api-docs.speechace.com/other-resources/faqs)) | **Theo lượt**, không theo thời lượng ([SpeechSuper](https://www.speechsuper.com/pricing.html)) |
| Giá | S1 Speech to Text **$1,00/giờ** (chấm âm tính bằng giá này); prosody là phần thêm **$0,30/giờ** ([Azure Retail Prices API, vùng eastus](https://prices.azure.com/api/retail/prices?$filter=productName%20eq%20%27Azure%20Speech%27%20and%20armRegionName%20eq%20%27eastus%27%20and%20skuName%20eq%20%27S1%27), cùng giá ở southeastasia). Trang giá web che số ($-), nên lấy từ API giá chính thức của Azure; bảng "bao gồm/không bao gồm" xem [MS Learn](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/pronunciation-assessment-tool) | Gói tháng: Basic $40 (5.000 lượt), Pro $80 (10.000 lượt), Premium $125 (10.000 lượt); phí tháng được trừ vào mức dùng, vượt thì tính $0,008/lượt ([Speechace plans](https://www.speechace.com/api-plans/), [FAQ](https://api-docs.speechace.com/other-resources/faqs)) | Trả theo dùng, tối thiểu $20/tháng; scripted từ/câu/đoạn: $0,004 / $0,006 / $0,008 mỗi lượt ([SpeechSuper](https://www.speechsuper.com/pricing.html)) |
| Gói miễn phí | **F0: 5 giờ âm thanh/tháng** cho real-time speech to text ([Azure Pricing](https://azure.microsoft.com/en-us/pricing/details/cognitive-services/speech-services/)). Chấm âm có tính vào 5 giờ này không: **chưa xác minh** (tài liệu chỉ nói giá chấm âm bằng giá STT) | Có "free trial" cho mọi gói, **chưa rõ thời hạn/hạn mức** ([Speechace plans](https://www.speechace.com/api-plans/)) | Có nút "Start free trial", **không nêu hạn mức** ([SpeechSuper](https://www.speechsuper.com/pricing.html)) |
| Âm thanh nhận được | REST: WAV PCM 16 kHz mono hoặc OGG Opus 16 kHz mono ([MS Learn REST](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/rest-speech-to-text-short)) | WAV, MP3, M4A, OGG, WEBM, AIFF; khuyên 16-bit 16 kHz mono ([Speechace limits](https://api-docs.speechace.com/getting-started/api-limits.md)) | "wav, mp3, opus, ogg, amr" (không thấy nói aac/m4a) ([SpeechSuper samples](https://github.com/speechsuper/SpeechSuper-API-Samples)) |
| Giới hạn độ dài | Chấm âm qua REST: tối đa 30 giây/lượt ([MS Learn REST](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/rest-speech-to-text-short)) | Basic 15 giây (1,9 MB), Pro 45 giây (2,5 MB), Premium 2 phút (3,8 MB) ([Speechace limits](https://api-docs.speechace.com/getting-started/api-limits.md)) | Chưa xác minh |
| Lưu dữ liệu giọng nói | Chấm âm, STT thời gian thực: "Microsoft does not retain or store the data" (không lưu, không log theo mặc định) ([MS Learn data privacy](https://learn.microsoft.com/en-us/legal/cognitive-services/speech-service/speech-to-text/data-privacy-security), [FAQ STT](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/faq-stt): "By default, requests aren't logged") | Mặc định **hết hạn sau 90 ngày**; theo hợp đồng có thể 0 ngày ([Speechace retention](https://api-docs.speechace.com/resources/data-retention.md)) | Chưa xác minh (trang giá chỉ dẫn tới Privacy Policy) |
| Vị trí lưu | Xử lý trong vùng của tài nguyên Speech (nguồn ghi rõ cho Fast transcription; với chấm âm chỉ nói "không lưu") | Chưa xác minh | Chưa xác minh |

Ghi chú:
- Azure có ưu thế rõ về chính sách dữ liệu (không lưu) và tài liệu API đầy đủ; Speechace có tài liệu rất chi tiết và nhận thẳng định dạng của Safari nhưng tính tiền theo lượt 15 giây nên **đắt với lượt 2 giây**.
- Giọng nói là dữ liệu cá nhân; cần ghi rõ cho học viên (hoặc cổng đăng ký) rằng âm thanh được gửi cho nhà cung cấp bên thứ ba.
- Azure: chấm có văn bản mẫu (scripted) cần `ReferenceText`; app đã biết từ/câu học viên đang đọc nên phù hợp. Chỉ en-US có prosody.

---

## 2. Ước chi phí

Giả định: 100 học viên × 20 lượt/ngày = 2.000 lượt/ngày; mỗi lượt 2 giây âm thanh = 4.000 giây/ngày ≈ 66,7 phút/ngày. Một tháng 30 ngày: 60.000 lượt, 120.000 giây = 2.000 phút ≈ **33,3 giờ**.

| Dịch vụ | Cách tính | Tiền/tháng |
|---|---|---|
| Azure, chỉ chấm âm cơ bản (accuracy, fluency, completeness) | 33,33 giờ × $1,00 | **≈ $33,3** |
| Azure + prosody | 33,33 giờ × ($1,00 + $0,30) | **≈ $43,3** |
| Azure, nếu F0 miễn phí 5 giờ áp dụng cho chấm âm (chưa xác minh) | (33,33 − 5) × $1,00 | ≈ $28,3 |
| Azure, nếu mỗi tệp thực tế dài 4 giây (có khoảng lặng đầu/cuối) | 66,7 giờ | ≈ $66,7 (cơ bản), ≈ $86,7 (+prosody) |
| Speechace (mỗi lượt = 1 đơn vị 15 giây) | 60.000 × $0,008 | **≈ $480** (gói Pro $80 chỉ gồm 10.000 lượt; còn lại tính vượt mức) |
| SpeechSuper (scripted từ/câu) | 60.000 × $0,004 đến $0,006 | **≈ $240 đến $360** |

Đơn vị và làm tròn:
- **Azure**: "Speech to text hours are measured as the hours of audio sent to the service, billed in second increments" ([Azure Pricing](https://azure.microsoft.com/en-us/pricing/details/cognitive-services/speech-services/)) → tính theo giây âm thanh gửi lên, **không làm tròn lên cả giờ**. Có mức tối thiểu mỗi lượt hay không: **chưa xác minh** (không thấy nói). Vì vậy phải cắt khoảng lặng thừa ở đầu/cuối tệp thì chi phí mới sát 2 giây.
- **Speechace**: "$0.008 per 15-second request", chỉ lượt thành công tính tiền ([FAQ](https://api-docs.speechace.com/other-resources/faqs)). Tài liệu không giải thích rõ lượt ngắn hơn 15 giây có tính nguyên 1 đơn vị không (**chưa xác minh**); ước tính trên theo cách bất lợi nhất.
- **SpeechSuper**: "Pricing is per request, not per duration" ([SpeechSuper](https://www.speechsuper.com/pricing.html)).
- Chưa tính thuế/VAT và quy đổi tiền. Giá có thể đổi, kiểm tra lại trước khi triển khai.

---

## 3. Thu âm trên iPhone

### Định dạng `MediaRecorder` của Safari
- Safari trước 18.4 (từ 14.1): chỉ ghi **MP4, âm thanh AAC** (`audio/mp4`); WebM không có. Nguồn là bài tổng hợp của bên thứ ba ([testmuai](https://www.testmuai.com/web-technologies/mediarecorder/), [DEV](https://dev.to/alexneamtu/how-we-made-screen-recording-work-on-every-browser-g72)) và bài gốc của WebKit chỉ kiểm tra `audio/mp4` ([WebKit blog 11353](https://webkit.org/blog/11353/mediarecorder-api/)). Mức chắc chắn: **trung bình** (chưa thấy bảng chính thức theo từng phiên bản iOS).
- **Safari 18.4 trở lên**: thêm **WebM + Opus** (`video/webm`; âm thanh Opus) và ghi không nén ALAC/PCM ([WebKit blog: Safari 18.4](https://webkit.org/blog/16574/webkit-features-in-safari-18-4/)). Mức chắc chắn: **cao** (nguồn chính thức của WebKit). Bài viết không nói rõ `audio/webm` riêng cho âm thanh; luôn dùng `MediaRecorder.isTypeSupported()` thay vì đoán theo phiên bản.
- Kết luận: phải xử lý được `audio/mp4` (AAC) vì iPhone chưa lên iOS 18.4 vẫn còn nhiều.

### Có cần đổi sang WAV 16 kHz không?
- **Azure**: **có**. REST chỉ nhận WAV PCM 16 kHz mono hoặc OGG Opus; `audio/mp4` AAC và WebM đều không nằm trong danh sách ([MS Learn REST](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/rest-speech-to-text-short)). (WebM/Opus của Safari 18.4 là container WebM, không phải OGG, nên cũng không dùng thẳng.)
- **Speechace**: nhận M4A và WEBM nên **có thể gửi thẳng** định dạng Safari ([Speechace limits](https://api-docs.speechace.com/getting-started/api-limits.md)). `audio/mp4` của MediaRecorder có thể chạy hay không cần **thử thật** (chưa xác minh).
- **SpeechSuper**: danh sách không có m4a/aac/webm → nhiều khả năng cũng phải đổi (chưa xác minh).

Hai cách tạo WAV 16 kHz trong trình duyệt:
1. **AudioWorklet thu PCM trực tiếp** từ `getUserMedia` (không qua `MediaRecorder`): lấy mẫu `Float32`, hạ về 16 kHz, ghi WAV 16-bit. Không phụ thuộc codec của Safari, độ trễ thấp, đoạn 2 giây chỉ khoảng 64 KB. Cần tự viết bộ hạ mẫu (hoặc để `AudioContext({sampleRate:16000})` nếu Safari chịu, **chưa xác minh**).
2. `MediaRecorder` ghi `audio/mp4` rồi `AudioContext.decodeAudioData` + resample bằng `OfflineAudioContext` → WAV. Dễ viết hơn nhưng thêm bước giải mã (chậm hơn, và `decodeAudioData` AAC trên Safari cũ cần thử).

Khuyến nghị: cách 1 (AudioWorklet) cho Azure; nếu chọn Speechace thì thử gửi thẳng `audio/mp4`.

### Dùng song song `getUserMedia`/`MediaRecorder` với `SpeechRecognition` trên iOS Safari
- **Không có nguồn chính thức** của Apple/WebKit nói được hay không. Đã tìm trên WebKit Bugzilla và diễn đàn, **không thấy báo cáo trùng khớp** (chưa xác minh).
- Các dấu hiệu gián tiếp: WebKit ghi `getUserMedia` đổi phiên âm thanh sang `play-and-record`; gọi `getUserMedia` lần hai làm tắt (mute) luồng đầu; một tab Safari có thể không giữ được micro khi app khác dùng ([WebKit 179363](https://lists.webkit.org/pipermail/webkit-unassigned/2022-February/1021973.html), [WebKit 180748](https://bugs.webkit.org/show_bug.cgi?id=180748)); báo cáo vòng lặp `SpeechRecognition` + phát âm thanh hỏng sau lượt đầu ([Skool](https://chat.skool.com/quantum-quill-lyceum-1116/ios-safari-speechrecognition-audio-playback-loop-breaks-after-first-cycle?p=860f6a3c)). App này đã phải thêm nhiều mẹo mở lại micro (xem `MIC_WAIT`, `reopen` trong `loi.js`), cho thấy tranh chấp phiên âm thanh là thật.
- **Kết luận (mức chắc chắn: trung bình, suy luận, phải thử trên iPhone thật):** **chọn một**, không chạy hai thứ cùng lúc. Khi bật chấm âm thì **bỏ `SpeechRecognition` ở nút này**, chỉ thu âm rồi gửi lên chấm. Với Azure chấm có `ReferenceText` thì không cần máy tự nhận chữ trước; Azure vẫn trả `RecognitionStatus`/từ nhận được và `ErrorType` (Omission/Mispronunciation) để biết đúng/sai ([MS Learn REST](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/rest-speech-to-text-short)). Giữ `SpeechRecognition` làm chế độ dự phòng khi chưa có mã hoặc hết lượt.

---

## 4. Thay đổi cần có

### 4.1 Đường mới `POST /api/phat-am` trong `_worker.js`
- Thêm nhánh `if (pathname === '/api/phat-am')` ngay cạnh `/api/ai`, **cùng khuôn**: `const me = await whoAmI(request, env, waitUntil); if (me.state !== 'ok') return deny(me.state);` rồi mới xử lý. Chỉ dùng lại `whoAmI`/`deny`, **không sửa logic mã truy cập**. Chỉ `POST`, `GET` hoặc phương thức khác trả 405. Lưu ý quy tắc dự án "chỉ khóa `POST /api/ai`": chủ app đã yêu cầu đường mới phải có mã (vì tốn tiền); đây là thêm, không đổi gì ở `/api/ai`. Khi làm thật thì cập nhật câu đó trong `CLAUDE.md` và `huong-dan/ma-truy-cap.md`.
- Dữ liệu vào: thân là âm thanh thô (`audio/wav`), `referenceText` và vài tùy chọn đặt trong header hoặc query (ngắn, không chứa dữ liệu cá nhân). Máy chủ ghép header `Pronunciation-Assessment` (Base64 JSON: `ReferenceText`, `GradingSystem=HundredMark`, `Granularity=Phoneme`, `Dimension=Comprehensive`, `EnableMiscue=True`, `EnableProsodyAssessment` tùy chọn) và gọi `https://<vùng>.stt.speech.microsoft.com/...` hoặc `https://<tên>.cognitiveservices.azure.com/stt/speech/recognition/conversation/cognitiveservices/v1?language=en-US&format=detailed` với `Content-Type: audio/wav; codecs=audio/pcm; samplerate=16000` ([MS Learn REST](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/rest-speech-to-text-short)). Không trả khóa hay lỗi thô của Azure về trình duyệt.
- **Giới hạn kích thước/thời lượng**: WAV 16 kHz 16-bit mono ≈ 32 KB/giây. Đề xuất: tối đa **8 giây ≈ 260 KB**; kiểm tra `Content-Length` và độ dài thực của thân trước khi gọi Azure, trả 413 nếu quá; kiểm tra tiêu đề WAV (`RIFF`, 16000 Hz, mono) để khỏi gửi rác. Giới hạn của Azure cho chấm âm là 30 giây ([MS Learn REST](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/rest-speech-to-text-short)); giới hạn thân yêu cầu của Cloudflare là 100 MB nên không phải điểm nghẽn ([Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/)). `referenceText` tối đa vài trăm ký tự.
- Đặt `AbortSignal.timeout` (ví dụ 15 giây) cho lần gọi Azure, giống `TIMEOUT_MS` hiện có.
- **Không lưu âm thanh** ở máy chủ, không ghi log nội dung.
- Số yêu cầu: Pages Functions tính vào hạn mức Workers, gói miễn phí **100.000 yêu cầu/ngày**, đặt lại 0 giờ UTC; CPU 10 ms/yêu cầu (không tính thời gian chờ `fetch`) ([Cloudflare Pages Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/), [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)). Ước 2.000 lượt/ngày là xa hạn mức. Việc `_worker.js` (advanced mode) có tính như vậy không: **chưa xác minh** từ trang đã đọc.
- Cần kiểm tra thêm trong `tools/thu-ma-truy-cap.mjs` (không có mã → 401, mã khóa/quá lượt → từ chối, âm thanh quá lớn → 413, giả lập Azure lỗi → 502) và `GET /api/ai` có thể báo thêm `phatAm: true/false` để giao diện biết có bật chấm âm.

### 4.2 Binding/secret mới (ghi vào `huong-dan/deploy.md`, thêm cho **cả Production và Preview**)
| Tên | Loại | Dùng cho |
|---|---|---|
| `AZURE_SPEECH_KEY` | Secret | Khóa tài nguyên Azure Speech, chỉ máy chủ giữ |
| `AZURE_SPEECH_REGION` | Biến thường (chỉ tên vùng, ví dụ `southeastasia`) | Chọn địa chỉ Azure; không bí mật |
| (tùy chọn) `PHAT_AM_MAX_NGAY` | Biến thường | Tổng số lượt chấm tối đa mỗi ngày |
- Chỉ ghi **tên** vào repo, không bao giờ ghi giá trị. Cập nhật câu "`_worker.js` dùng `env.…`" trong `deploy.md`.
- Chọn vùng gần Việt Nam (ví dụ `southeastasia`) để giảm độ trễ; kiểm tra vùng đó có hỗ trợ chấm âm tại [regions](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/regions) (**chưa xác minh** danh sách vùng).

### 4.3 Giới hạn số lượt, không phát sinh tiền bất ngờ
Ràng buộc: KV gói miễn phí chỉ có **1.000 lần ghi/ngày** (xem `huong-dan/ma-truy-cap.md`), mà app đã dùng một phần cho mã/thiết bị. Đếm từng lượt chấm bằng KV (2.000 lượt/ngày) sẽ **vượt hạn mức ghi ngay** và có thể làm hỏng cả việc nhập mã. Vì vậy:
1. **Tuyệt đối không ghi KV mỗi lượt.**
2. Lớp 1, phía máy khách (chỉ để tiết kiệm, không chống gian lận): nút tự khóa 1,5 giây giữa các lượt, độ dài tối đa 8 giây, bộ đếm trong `localStorage`.
3. Lớp 2, phía máy chủ, ghi KV thưa: đếm trong bộ nhớ của Worker (mất khi Worker khởi động lại, **chỉ gần đúng**) và chỉ ghi KV khi đếm tăng theo bậc (ví dụ mỗi 10 lượt: khóa `pa:<ngày>:<mã>`), tức khoảng 200 lần ghi/ngày cho 2.000 lượt. Chấp nhận sai lệch vài chục lượt. Tổng toàn hệ thống/ngày làm tương tự (khóa `pa:<ngày>:all`, ghi theo bậc 50). Hạn mức ngày cho mỗi học viên đề xuất 40 lượt (gấp đôi 20), tổng/ngày 3.000.
4. Lớp 3, cứng, phía nhà cung cấp: dùng **Azure F0 trước** (5 giờ/tháng miễn phí, tương đương khoảng 9.000 lượt 2 giây), và **đặt ngân sách + cảnh báo** (Azure Cost Management) khi chuyển sang S0. Azure Budget **chỉ cảnh báo, không tự chặn** theo hiểu biết chung (chưa xác minh trong phiên này); nên chủ app tự đặt ngưỡng cảnh báo thấp (ví dụ $20, $35, $50).
5. Phương án thay thế chặn cứng, **chưa xác minh** (chưa đọc tài liệu): Workers Rate Limiting binding hoặc Durable Objects của Cloudflare (có thể cần gói Workers trả phí). Chỉ cân nhắc nếu số học viên tăng.
6. Khi hết lượt trả 429 kèm câu tiếng Việt, giao diện rơi về `SpeechRecognition` cũ (vẫn dùng được, không tốn tiền).

---

## 5. Đề xuất

**Chọn Azure AI Speech (Pronunciation Assessment)**, vì:
- rẻ nhất cho lượt ngắn (≈ $33 đến $43/tháng, so với $240 đến $480 của hai đối thủ tính theo lượt);
- tính theo giây thực tế, có điểm phoneme, fluency, prosody (en-US);
- chính sách "không lưu dữ liệu" rõ ràng ([MS Learn](https://learn.microsoft.com/en-us/legal/cognitive-services/speech-service/speech-to-text/data-privacy-security));
- có gói F0 miễn phí để chạy thử.
Nhược điểm: phải đổi tiếng thu sang WAV 16 kHz trong trình duyệt. Speechace chỉ nên xét lại nếu muốn nhận thẳng `audio/mp4` mà chấp nhận chi phí cao hơn nhiều.

### Các bước (mỗi bước một nhánh/PR, theo quy tắc dự án)
1. **Thử nghiệm kỹ thuật không đụng production**: trang thử riêng (ngoài `public/` hoặc nhánh xem trước) để kiểm chứng trên **iPhone thật** (iOS dưới và từ 18.4): `getUserMedia` + AudioWorklet thu WAV 16 kHz, đo độ lớn tệp, và xác nhận tách khỏi `SpeechRecognition` không gây tranh chấp micro.
2. **Worker**: thêm `POST /api/phat-am` (xác thực mã như `/api/ai`, giới hạn kích thước/thời lượng, timeout, không lưu), cập nhật `tools/thu-ma-truy-cap.mjs`, chạy `node tools/thu-ma-truy-cap.mjs`.
3. **Giới hạn lượt**: đếm theo bậc như mục 4.3, báo 429 bằng tiếng Việt.
4. **Giao diện**: thêm chế độ chấm trong nút "Nói thử" (thu WAV, gửi `/api/phat-am`, hiển thị điểm cả câu, từ sai, âm sai bằng ký hiệu dễ hiểu cho người Việt); rơi về `SpeechRecognition` khi không có dịch vụ/hết lượt. Thêm `openModal`, không dùng `confirm()`. Nếu thêm/đổi file trong `public/`: cập nhật `SHELL` và **tăng `CACHE` trong `sw.js`** (số hiện tại xem `huong-dan/cau-truc.md`), rồi chạy `node tools/kiem-tra-tach.mjs --cau-truc`.
5. **Tài liệu**: cập nhật `huong-dan/deploy.md` (binding/secret mới), `huong-dan/cau-truc.md` (mục Gia sư AI, thêm `/api/phat-am`), nếu cần `huong-dan/ma-truy-cap.md` (hạn mức ghi KV).
6. **Chạy thử trên link xem trước** bằng trình duyệt thật và iPhone thật, rồi mới xin đồng ý để push/tạo PR/gộp.

### Việc chủ app phải tự làm (không agent nào làm thay)
1. Tạo tài khoản Azure (nếu chưa có) và **tài nguyên Speech** (ban đầu chọn mức **F0 miễn phí**, vùng gần Việt Nam). Chưa tạo gì trong phiên này.
2. Vào Azure Cost Management đặt **ngân sách và cảnh báo** (ví dụ $20, $35, $50/tháng) trước khi chuyển lên S0 trả phí.
3. Lấy khóa Speech; **nhập `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` trên Cloudflare dashboard** (Pages → `gia-su-ielts` → Settings → Variables and Secrets), cho **cả Production và Preview**. Không dán khóa vào chat hay repo.
4. Quyết định có bật prosody ($0,30/giờ thêm) hay không.
5. Đưa thông báo quyền riêng tư cho học viên (âm thanh được gửi tới Microsoft Azure để chấm, không lưu theo chính sách của Azure).
6. Kiểm tra lại giá và điều khoản ngay trước khi chuyển sang trả phí (giá có thể đổi; trang giá web che số, dùng [Azure Retail Prices API](https://prices.azure.com/api/retail/prices) hoặc Azure Pricing Calculator).
7. Thử trên iPhone thật của học viên (nhiều phiên bản iOS) trước khi mở cho tất cả.

---

## Mục "chưa xác minh" (tóm tắt)
- Azure: chấm âm có tính vào 5 giờ miễn phí F0 hay không; mức tối thiểu mỗi lượt khi tính giờ; danh sách vùng hỗ trợ chấm âm; hạn mức tốc độ F0; Azure Budget có tự chặn không.
- Speechace: lượt ngắn hơn 15 giây có tính nguyên 1 đơn vị không; thời hạn/hạn mức free trial; `audio/mp4` của Safari có chạy thẳng không; vị trí lưu dữ liệu.
- SpeechSuper: chi tiết phoneme/stress/fluency/prosody, giới hạn thời lượng, chính sách lưu dữ liệu, thời hạn free trial, hỗ trợ m4a/aac.
- Google Cloud và AWS: chưa xem xét.
- Safari: bảng phiên bản iOS chính thức cho `MediaRecorder audio/mp4`; việc `getUserMedia` và `SpeechRecognition` chạy song song (chưa có nguồn Apple/WebKit); `AudioContext({sampleRate:16000})` trên Safari.
- Cloudflare: `_worker.js` advanced mode có tính 100.000 yêu cầu/ngày giống Functions thường không; Workers Rate Limiting binding / Durable Objects và chi phí.
