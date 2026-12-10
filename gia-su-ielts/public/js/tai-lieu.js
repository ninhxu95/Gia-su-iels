// Trang Tài liệu: PAGES.docs.

/* =====================================================================
   TÀI LIỆU
   ===================================================================== */
PAGES.docs = ()=>`<div class="stack">
  <div class="card"><h2>Cài app lên màn hình chính</h2><p class="muted">Cài xong, app mở toàn màn hình như ứng dụng thật và vẫn học được khi mất mạng (trừ phần gia sư AI).</p>
  <div class="grid g3">
    <div><h3>📱 iPhone / iPad</h3><ol><li>Mở trang này bằng <b>Safari</b>.</li><li>Bấm nút <b>Chia sẻ</b> (ô vuông có mũi tên lên).</li><li>Kéo xuống, chọn <b>Thêm vào MH chính</b>.</li><li>Bấm <b>Thêm</b> ở góc phải.</li></ol></div>
    <div><h3>🤖 Android</h3><ol><li>Mở bằng <b>Chrome</b>.</li><li>Bấm menu <b>⋮</b> góc trên.</li><li>Chọn <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>.</li></ol></div>
    <div><h3>💻 Laptop</h3><ol><li>Mở bằng <b>Chrome</b> hoặc <b>Edge</b>.</li><li>Bấm biểu tượng <b>Cài đặt</b> (màn hình có mũi tên) ở cuối thanh địa chỉ.</li><li>Chọn <b>Cài đặt</b>.</li></ol></div>
  </div></div>
  <div class="card"><h3>Lộ trình CEFR → IELTS</h3><table class="t"><tr><th>Cấp</th><th>IELTS</th><th>Trọng tâm</th><th></th></tr>
  ${ROADMAP.map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[0]==='Pre-A1'?'<a class="btn sm" href="#/start">Nhập môn →</a>':`<a class="btn sm" href="#/vocab/list" data-act="lv" data-lv="${r[0]}">Từ vựng →</a>`}</td></tr>`).join('')}</table>
  <p class="small muted">Cấu trúc đề IELTS, ngữ pháp trọng tâm và mẹo thi cho từng cấp sẽ có ở giai đoạn 3.</p></div>
  <div class="card"><h3>Giải thích thuật ngữ</h3><table class="t">${GLOSSARY.map(([k,v])=>`<tr><td style="white-space:nowrap"><b>${k}</b></td><td>${esc(v)}</td></tr>`).join('')}</table></div>
  <div class="card"><h3>Mẹo dùng app</h3><ul>
    <li>Trên iPhone/iPad, âm thanh chỉ phát khi bạn bấm nút. Nhớ gạt tắt chế độ im lặng.</li>
    <li>Muốn giọng đọc hay hơn trên iPhone/iPad: Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Anh → tải giọng "Nâng cao".</li>
    <li>Nút <b>IPA</b> và <b>VI</b> trên thanh trên cùng dùng để ẩn/hiện phiên âm và bản dịch — tắt bớt khi muốn tự kiểm tra.</li>
    <li>Tiến độ lưu riêng trên từng thiết bị.</li>
  </ul><button class="btn ghost" data-act="ob" data-to="0">Xem lại hướng dẫn ban đầu</button></div></div>`;
ACT.lv = el=>{VL.lv=el.dataset.lv; VL.tp=''; VL.q=''; VL.n=60};
