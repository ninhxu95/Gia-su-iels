// Trang Cài đặt: PAGES.settings (mục tiêu, giọng đọc, giao diện, gia sư AI và mã truy cập, bản sao tiến độ, xóa tiến độ).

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
    <div class="field"><label for="set-band">Band IELTS mục tiêu</label><select id="set-band" data-set="band">${BANDS.map(b=>opt(b,s.band)).join('')}</select></div>
    <div class="field"><label for="set-months">Thời gian (tháng)</label><input type="number" inputmode="numeric" min="1" max="36" id="set-months" data-set="months" value="${esc(s.months)}"></div>
    <div class="field"><label for="set-level">Trình độ hiện tại</label><select id="set-level" data-set="level">${LEVELS.map(l=>opt(l,s.level)).join('')}</select></div>
  </div></div>
  <div class="card stack"><h3>Giọng đọc</h3><div class="grid g3">
    <div class="field"><label for="set-accent">Giọng</label><select id="set-accent" data-set="accent">${opt('en-GB',s.accent,'Anh – Anh (en-GB)')}${opt('en-US',s.accent,'Anh – Mỹ (en-US)')}</select></div>
    <div class="field"><label for="set-voice">Người đọc</label><select id="set-voice" data-set="voice">${opt('',s.voice,'Tự chọn')}${vs.map(v=>opt(v.name,s.voice)).join('')}</select></div>
    <div class="field"><label for="set-rate">Tốc độ</label><select id="set-rate" data-set="rate">${[0.6,0.8,1].map(r=>opt(r,s.rate,r+'x')).join('')}</select></div>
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
    <button class="btn ${s.theme==='light'?'pri':'ghost'}" data-act="theme-set" data-v="light" aria-pressed="${s.theme==='light'}">☀️ Sáng</button>
    <button class="btn ${s.theme==='dark'?'pri':'ghost'}" data-act="theme-set" data-v="dark" aria-pressed="${s.theme==='dark'}">🌙 Tối</button>
    <button class="btn ghost" data-act="tog-ipa" aria-pressed="${!!s.ipa}">IPA: ${s.ipa?'Bật':'Tắt'}</button>
    <button class="btn ghost" data-act="tog-vi" aria-pressed="${!!s.vi}">Bản dịch: ${s.vi?'Bật':'Tắt'}</button>
    <button class="btn ghost" data-act="xem-hd">Xem lại hướng dẫn</button></div></div>
  <div class="card stack"><h3>Dữ liệu</h3><p class="small muted" style="margin:0">Tiến độ, từ đã học, lịch ôn, sổ lỗi và thẻ gia sư soạn được lưu ngay trên thiết bị này. Thỉnh thoảng nên tải bản sao để không mất khi đổi máy hoặc trình duyệt xóa dữ liệu.</p>
  <p class="small" style="margin:0">📱 Nên <a href="#/docs">cài app lên màn hình chính</a> trước khi bắt đầu học: tiến độ học trong trình duyệt có thể không chuyển sang app đã cài.</p>
  <div class="row"><button class="btn" data-act="tai-ban-sao">Tải bản sao</button><button class="btn" data-act="chon-ban-sao">Khôi phục</button><button class="btn ghost" data-act="reset">Xóa toàn bộ tiến độ</button></div>
  <input type="file" id="banSao" class="hide" accept=".json,application/json" aria-label="Chọn file bản sao"></div>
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
  // đổi giọng thì vẽ lại danh sách người đọc; đổi trong hướng dẫn thì trang phía sau không được hiện số cũ
  if(k==='accent'||e.target.closest('#modal')) veLaiCaiDat();
});
ACT['xem-hd'] = ()=>showOnboard(0);
ACT['check-ai'] = ()=>{toast('Đang kiểm tra kết nối…'); checkAI()};
ACT.reset = ()=>openModal(`<h2 style="padding-right:40px">Xóa toàn bộ tiến độ?</h2><p class="muted">Tiến độ, từ đã học, lịch ôn, sổ lỗi, câu nháp và thẻ gia sư soạn trên thiết bị này sẽ mất, không thể hoàn tác. Cài đặt, giọng đọc và mã truy cập được giữ lại.</p><div class="row"><button class="btn pri" data-act="reset-ok">Xóa tiến độ</button><button class="btn ghost" data-act="close">Thôi</button></div>`);
// ---------- bản sao tiến độ ----------
let BAN = null; // bản sao vừa chọn, chờ người học xác nhận
ACT['tai-ban-sao'] = ()=>{
  save();
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));
  a.download='gia-su-ielts-'+dayKey(dayNum())+'.json';
  a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),6e4);
  toast('Đã tạo bản sao: '+a.download,4000);
};
ACT['chon-ban-sao'] = ()=>$('#banSao').click();
// File do người dùng chọn nên phải kiểm tra kỹ: sai kiểu thì trang lỗi, và vài giá trị (số điểm, cấp, id lỗi) được ghi thẳng vào HTML.
const laObj = o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const toanSo = o=>laObj(o)&&Object.values(o).every(Number.isFinite);
function dungBanSao(d){
  if(!laObj(d)||!laObj(d.settings)||!laObj(d.words)) return false;
  for(const k in DEFAULTS) if(k in d&&(Array.isArray(DEFAULTS[k])?!Array.isArray(d[k]):laObj(DEFAULTS[k])?!laObj(d[k]):typeof d[k]!==typeof DEFAULTS[k])) return false;
  const s={...DEFAULTS.settings,...d.settings}, t=d.today||{};
  return LEVELS.includes(s.level)&&[s.rate,+s.months].every(Number.isFinite)&&typeof s.accent==='string'
    &&['starter','pronDone','minutes'].every(k=>toanSo(d[k]||{}))
    &&[d.words,d.stats||{}].every(o=>Object.values(o).every(toanSo))
    &&Object.values(d.aiCards||{}).every(laObj)
    &&(d.mistakes||[]).every(m=>laObj(m)&&/^\w+$/.test(m.id)&&typeof m.right==='string'&&Number.isFinite(m.n??1))
    &&(d.days||[]).every(x=>/^\d{4}-\d\d-\d\d$/.test(x))
    &&Number.isFinite(t.sent??0)&&(!t.date||laObj(t.done))
    &&NN_HP.every(({id})=>!(id in d)||laObj(d[id])&&['g','r','l','s','m'].every(k=>toanSo(d[id][k]||{}))&&['plan','date'].every(k=>laObj(d[id][k]||{})));
}
const tomTat = d=>`${Object.keys(d.words||{}).length} từ đang học, ${(d.mistakes||[]).length} lỗi trong sổ, học gần nhất: ${d.days&&d.days.length?d.days[d.days.length-1].split('-').reverse().join('/'):'chưa có'}`;
document.addEventListener('change',async e=>{
  if(e.target.id!=='banSao'||!e.target.files[0]) return;
  const f=e.target.files[0];
  try{BAN=JSON.parse(await f.text())}catch(x){BAN=null}
  e.target.value=''; // để chọn lại đúng file đó vẫn có sự kiện change
  if(!dungBanSao(BAN)) return openModal(`<h2 style="padding-right:40px">Không khôi phục được</h2><p class="muted">File "${esc(f.name)}" không phải bản sao của Gia sư IELTS hoặc đã hỏng. Tiến độ trên máy này vẫn giữ nguyên.</p><div class="row"><button class="btn pri" data-act="close">Đã hiểu</button></div>`);
  openModal(`<h2 style="padding-right:40px">Khôi phục từ bản sao?</h2><p><b>Bản sao:</b> ${tomTat(BAN)}.<br><b>Trên máy này:</b> ${tomTat(S)}.</p><p class="muted">Tiến độ và cài đặt trên máy này sẽ bị thay hoàn toàn bằng bản sao, không thể hoàn tác.</p><div class="row"><button class="btn pri" data-act="khoi-phuc-ok">Khôi phục</button><button class="btn ghost" data-act="close">Thôi</button></div>`);
});
// Thay cả S trước khi tải lại (pagehide gọi save()), rồi mở trang Tiến độ để thấy ngay số liệu vừa khôi phục.
ACT['khoi-phuc-ok'] = ()=>{
  try{localStorage.setItem(KEY,JSON.stringify(BAN))}catch(e){return toast('Không lưu được: bộ nhớ trình duyệt đầy hoặc bị chặn. Tiến độ cũ vẫn giữ nguyên.',5000)}
  for(const k in S) delete S[k];
  Object.assign(S,BAN);
  history.replaceState(null,'','#/progress'); location.reload();
};
// Giữ cài đặt, cờ đã xem hướng dẫn và phần người học tự nhập của từng học phần NN (nn1() tự bù trường thiếu).
// Làm rỗng S trước khi tải lại: lúc rời trang, pagehide gọi save() nên chỉ xóa khóa thì tiến độ cũ bị ghi lại.
ACT['reset-ok'] = ()=>{
  const {settings,onboarded}=S, nn=NN_HP.map(h=>[h.id,S[h.id]]).filter(x=>x[1]);
  for(const k in S) delete S[k];
  Object.assign(S,{settings,onboarded}); nn.forEach(([k,n])=>S[k]={date:n.date,cc:n.cc,gk:n.gk,sp:n.sp});
  save(); location.reload();
};
