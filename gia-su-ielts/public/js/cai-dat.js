// Trang Cài đặt: PAGES.settings (mục tiêu, giọng đọc, giao diện, gia sư AI và mã truy cập, xóa tiến độ).

/* =====================================================================
   CÀI ĐẶT
   ===================================================================== */
// Mã truy cập gia sư AI: trạng thái, ô nhập mã (maForm, maStatus ở js/loi.js), nút bỏ mã trên máy này
function maCard(){
  const m=maStatus(), ok=AIST.student&&AIST.student.state==='ok';
  return `<div class="soft stack" style="border-style:solid;border-color:var(--line)"><div class="row"><span class="dot ${m.c}"></span><b class="ma-st">${esc(m.t)}</b></div>
    ${m.d?`<div class="small muted">${esc(m.d)}</div>`:''}
    ${ok?(AIST.student.admin?'':`<div><button class="btn sm ghost" data-act="ma-thoat">Bỏ mã trên máy này</button></div>`)
      :AIST.s==='off'?'':maForm()}
    <div class="small muted">Mỗi mã dùng trên tối đa 2 thiết bị. Mã chỉ lưu trên trình duyệt này (cookie), xóa tiến độ không làm mất mã.</div></div>`;
}
const opt = (v,cur,label)=>`<option value="${esc(v)}" ${String(v)===String(cur)?'selected':''}>${esc(label??v)}</option>`;
PAGES.settings = ()=>{
  const s=S.settings, vs=voicesFor(s.accent);
  return `<div class="stack">
  <div class="card stack"><h3>Mục tiêu</h3><div class="grid g3">
    <div class="field"><label>Band IELTS mục tiêu</label><select data-set="band">${['4.0','4.5','5.0','5.5','6.0','6.5','7.0','7.5'].map(b=>opt(b,s.band)).join('')}</select></div>
    <div class="field"><label>Thời gian (tháng)</label><input type="number" inputmode="numeric" min="1" max="36" data-set="months" value="${esc(s.months)}"></div>
    <div class="field"><label>Trình độ hiện tại</label><select data-set="level">${LEVELS.map(l=>opt(l,s.level)).join('')}</select></div>
  </div></div>
  <div class="card stack"><h3>Giọng đọc</h3><div class="grid g3">
    <div class="field"><label>Giọng</label><select data-set="accent">${opt('en-GB',s.accent,'Anh – Anh (en-GB)')}${opt('en-US',s.accent,'Anh – Mỹ (en-US)')}</select></div>
    <div class="field"><label>Người đọc</label><select data-set="voice">${opt('',s.voice,'Tự chọn')}${vs.map(v=>opt(v.name,s.voice)).join('')}</select></div>
    <div class="field"><label>Tốc độ</label><select data-set="rate">${[0.6,0.8,1].map(r=>opt(r,s.rate,r+'x')).join('')}</select></div>
  </div>
  <div class="row"><button class="btn" data-act="say" data-t="Hello! I am your English tutor. Let's practise together.">${ICON.sound} Nghe thử</button>${vs.length?'':'<span class="small muted">Chưa thấy giọng tiếng Anh riêng trên thiết bị — app dùng giọng mặc định.</span>'}</div></div>
  <div class="card stack"><h3>Gia sư AI (Cloudflare AI + Groq)</h3>
    <div class="row"><span class="dot ${aiDot()}"></span><b>${AI_LABEL[AIST.s]}</b><button class="btn sm ghost" data-act="check-ai">Kiểm tra lại</button></div>
    ${AIST.providers.length?`<div class="small">${AIST.providers.map((p,i)=>`<div>${i===0?'Dùng trước':'Dự phòng'}: <b>${esc(p.name)}</b> <span class="tag">${esc(p.model)}</span></div>`).join('')}</div>`:''}
    <p class="small muted" style="margin:0">${AIST.s==='ok'
      ? (AIST.providers.length>1?'Gia sư sẵn sàng. Nếu nguồn đầu hết lượt hoặc lỗi, app tự chuyển sang nguồn dự phòng.':'Gia sư sẵn sàng, nhưng mới có 1 nguồn. Thêm nguồn còn lại để có dự phòng khi hết lượt.')
      : AIST.s==='need'?'Gia sư sẵn sàng, nhưng máy này chưa có mã truy cập hợp lệ. Nhập mã người quản lý gửi cho bạn ở ô bên dưới.'
      : AIST.s==='nokey'?'Máy chủ đã chạy nhưng chưa có nguồn AI nào. Trong Cloudflare Pages → Settings: thêm binding Workers AI tên AI và/hoặc secret GROQ_API_KEY, rồi triển khai lại.'
      : 'Chưa gọi được /api/ai. Hãy đưa app lên Cloudflare Pages (kèm file _worker.js) để dùng gia sư AI. Các phần khác vẫn dùng bình thường.'}</p>
    ${maCard()}</div>
  <div class="card stack"><h3>Giao diện</h3><div class="row">
    <button class="btn ${s.theme==='light'?'pri':'ghost'}" data-act="theme-set" data-v="light">☀️ Sáng</button>
    <button class="btn ${s.theme==='dark'?'pri':'ghost'}" data-act="theme-set" data-v="dark">🌙 Tối</button>
    <button class="btn ghost" data-act="tog-ipa">IPA: ${s.ipa?'Bật':'Tắt'}</button>
    <button class="btn ghost" data-act="tog-vi">Bản dịch: ${s.vi?'Bật':'Tắt'}</button></div></div>
  <div class="card stack"><h3>Dữ liệu</h3><p class="small muted" style="margin:0">Tiến độ, từ đã học, lịch ôn, sổ lỗi và thẻ gia sư soạn được lưu ngay trên thiết bị này.</p><div><button class="btn ghost" data-act="reset">Xóa toàn bộ tiến độ</button></div></div>
  </div>`;
};
document.addEventListener('change',e=>{
  const k=e.target.dataset.set; if(!k) return;
  let v=e.target.value;
  if(k==='rate') v=+v;
  if(k==='months') v=e.target.value=Math.max(1,Math.min(36,+v||12)); // ô hiện đúng số được lưu
  S.settings[k]=v;
  if(k==='accent') S.settings.voice='';
  save(); renderTools();
  if(k==='accent') render();
});
ACT['check-ai'] = ()=>{toast('Đang kiểm tra kết nối…'); checkAI()};
ACT.reset = ()=>openModal(`<h2 style="padding-right:40px">Xóa toàn bộ tiến độ?</h2><p class="muted">Tiến độ, từ đã học, lịch ôn và sổ lỗi trên thiết bị này sẽ mất. Không thể hoàn tác.</p><div class="row"><button class="btn pri" data-act="reset-ok">Xóa tiến độ</button><button class="btn ghost" data-act="close">Thôi</button></div>`);
// Làm rỗng S trước khi tải lại: lúc rời trang, pagehide gọi save() nên chỉ xóa khóa thì tiến độ cũ bị ghi lại.
ACT['reset-ok'] = ()=>{for(const k in S) delete S[k]; save(); location.reload()};
