// Trang Ôn thi NN (K48 Y khoa): NN_HP, HP, PAGES.nn1…, bộ chọn học phần, khung tab, tiến độ S[HP.id], nút thi thử,
// thẻ Trang chủ, tab Lộ trình và Thi thử, bộ câu hỏi luyện nn1Quiz(). Tab Nghe ở nn1-nghe.js, Nói ở nn1-noi.js.

// Học phần: thêm Anh 2…6 = thêm data/nnX*.js rồi điền dữ liệu vào dòng của nó. Dòng chưa có UNITS hiện "Sắp có".
const NN_HP = [
  {id:'nn1',t:'Anh 1',ten:'Ngoại ngữ 1',EXAM_URL:NN1_EXAM_URL,EXAM_NAME:NN1_EXAM_NAME,UNITS:NN1_UNITS,U:NN1_U,PLAN:NN1_PLAN,PHRASES:NN1_PHRASES,MOCK:NN1_MOCK,MED:NN1_MED},
  {id:'nn2',t:'Anh 2'},
  {id:'nn3',t:'Anh 3'},
  {id:'nn4',t:'Anh 4'},
  {id:'nn5',t:'Anh 5'},
  {id:'nn6',t:'Anh 6'},
];
let HP = NN_HP.find(h=>h.id===S.settings.nn&&h.UNITS)||NN_HP[0]; // học phần đang mở, mặc định Anh 1

/* =====================================================================
   ÔN THI NN1
   ===================================================================== */
const NN1_TABS = [['lo-trinh','Lộ trình'],['ngu-phap','Ngữ pháp'],['tu-vung','Từ vựng'],['doc','Đọc'],['nghe','Nghe'],['noi','Nói'],['y','Thuật ngữ Y'],['thi-thu','Thi thử']];
// Mỗi tab: NN1_TAB[khóa] = a => HTML, a là phần đường dẫn sau tên tab (#/nn1/doc/1 → a = ['1']).
const NN1_TAB = {};
// Đổi học phần: id bài có thể trùng giữa các học phần nên bỏ trạng thái đang nhớ của tab Nghe, Nói.
function nnChon(h){
  if(h!==HP){nn1NoiStop(true); nn1NgheStop(); NGHE.id=null; NOI_ST.id=''; NOI_EX.phase='start'; NOI_EX.buf=''}
  HP=h;
  if(S.settings.nn!==h.id){S.settings.nn=h.id; save()}
  const l=$('#side [data-nav="nn"]'); if(l) l.setAttribute('href','#/'+h.id);
}
// data-hp: để giữ focus không nhầm với link cùng href ở thanh bên.
const nnTabs = ()=>`<nav class="tabs hp" aria-label="Học phần">${NN_HP.map(h=>h.UNITS
  ?`<a href="#/${h.id}" data-hp="${h.id}"${h===HP?' class="on" aria-current="page"':''}>${h.t}</a>`
  :`<a role="link" aria-disabled="true">${h.t} <small>Sắp có</small></a>`).join('')}</nav>`;
NN_HP.filter(h=>h.UNITS).forEach(h=>{PAGES[h.id]=a=>{nnChon(h); const t=NN1_TAB[a[0]]?a[0]:'lo-trinh'; return nnTabs()+tabs(h.id,NN1_TABS,t)+NN1_TAB[t](a.slice(1))}});

// ---------- tiến độ ----------
// S.nn1 không nằm trong DEFAULTS: chỉ tạo khi người học mở trang NN1 hoặc làm bài, rồi lưu cùng S bằng save().
// plan[i]: đã học buổi i; g, r, l, s, m: điểm cao nhất theo id (ngữ pháp, đọc, nghe, nói, thuật ngữ Y);
// date.mid / date.fin: ngày thi giữa kỳ / cuối kỳ (yyyy-mm-dd); cc, gk: điểm chuyên cần, giữa kỳ để tính điểm cần đạt.
function nn1(){
  const d={plan:{},g:{},r:{},l:{},s:{},m:{},date:{mid:'',fin:''},cc:'',gk:''};
  if(!S[HP.id]||typeof S[HP.id]!=='object') S[HP.id]={};
  for(const k in d) if(S[HP.id][k]==null) S[HP.id][k]=d[k];
  return S[HP.id];
}
// Ghi điểm cao nhất của một bài: nn1Best('g','u1-ps',8)
function nn1Best(field,id,score){const N=nn1(); if(!(N[field][id]>=score)) N[field][id]=score; save()}
// Số ngày từ hôm nay đến ngày yyyy-mm-dd (âm nếu đã qua); không có ngày thì null.
const nn1Days = s=>s?dayNum(new Date(s+'T00:00'))-dayNum():null;
const nn1PlanDone = ()=>{const p=(S[HP.id]&&S[HP.id].plan)||{}; return HP.PLAN.filter((_,i)=>p[i]).length};
const nn1NextPlan = ()=>{const p=(S[HP.id]&&S[HP.id].plan)||{}; return HP.PLAN.findIndex((_,i)=>!p[i])};
const nn1Num = x=>x.toLocaleString('vi-VN',{minimumFractionDigits:1,maximumFractionDigits:2});

// ---------- nút thi thử (link ngoài, mở tab mới) ----------
// Link sang web khác nên service worker không chặn, không lưu cache (sw.js bỏ qua mọi yêu cầu khác nguồn).
function nn1ExamBtn(cls='btn pri'){
  return HP.EXAM_URL
    ? `<a class="${cls}" href="${esc(HP.EXAM_URL)}" target="_blank" rel="noopener">Thi thử trên Luyện đề HMTU ↗</a>`
    : `<button class="${cls}" disabled>Thi thử: đang chuẩn bị</button>`;
}
const nn1ExamNote = ()=>`<div class="small muted" style="margin-top:6px">${esc(HP.EXAM_NAME)}${HP.EXAM_URL?' · mở trong tab mới':''}</div>`;
// Khối cuối mỗi Unit (các tab dùng chung).
const nn1UnitEnd = n=>`<div class="soft"><b>Học xong Unit ${n}?</b><p class="small muted" style="margin:4px 0 10px">Làm một đề cuối kỳ ngẫu nhiên trên Luyện đề HMTU để kiểm tra.</p>${nn1ExamBtn()}${nn1ExamNote()}</div>`;
// Chỗ giữ tab chưa có nội dung.
const nn1Soon = what=>`<div class="soft"><b>${what}: đang soạn</b><p class="small muted" style="margin:4px 0 0">Nội dung và bài luyện sẽ có ở bản cập nhật tới.</p></div>`;

// Thẻ trên Trang chủ: không tạo S.nn1, chỉ đọc nếu đã có.
function nn1Home(){
  const N=S[HP.id]||{}, df=nn1Days(N.date&&N.date.fin), next=nn1NextPlan();
  return `<section class="card"><div class="row between"><h3>🩺 Ôn thi ${HP.ten}</h3><span class="tag">${nn1PlanDone()}/${HP.PLAN.length} buổi</span></div>
  <p class="small muted" style="margin:6px 0 12px">${df!=null&&df>=0?`Còn <b>${df}</b> ngày đến thi cuối kỳ · `:''}${next<0?`Đã học đủ ${HP.PLAN.length} buổi, ôn sổ lỗi và thi thử.`:'Buổi tiếp: '+esc(HP.PLAN[next][0])}</p>
  <div class="row"><a class="btn sm" href="#/${HP.id}">Mở lộ trình ôn</a>${nn1ExamBtn('btn sm pri')}</div>${nn1ExamNote()}</section>`;
}

// ---------- bộ câu hỏi luyện ----------
// Câu trong dữ liệu NN1: [câu, [phương án], chỉ số đáp án đúng, giải thích]. Phương án được xáo khi hiện.
// kind quyết định loại lỗi trong sổ lỗi và kỹ năng thống kê: [loại lỗi, kỹ năng trong SKILLS].
const NN1_KIND = {gram:['gram','grammar'], read:['read','reading'], med:['med','vocab']};
const NN1_CAN = {g:8, r:4, m:4}; // số câu đúng để đạt: ngữ pháp (10 câu), đọc và thuật ngữ Y (5 câu)
function nn1Item(raw){
  const [q,opts,ans,ex]=raw, order=shuffle(opts.map((_,i)=>i));
  return {q:esc(q).replace(/___/g,'<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>'), opts:order.map(i=>esc(opts[i])), ans:order.indexOf(ans), explain:esc(ex), raw, order};
}
// Câu có chỗ trống ___ thì ghi cả câu đã điền vào sổ lỗi; không có thì ghi phương án.
const nn1Fill = (q,o)=>q.includes('___')?q.replace('___',o):o;
// title: tên hiện trên bộ câu hỏi; list: mảng câu; kind: xem NN1_KIND; rec: [trường trong S.nn1, id] để lưu điểm cao nhất;
// Có rec thì trang phải có <span id="nn1-diem"> để cập nhật điểm ngay khi làm xong; bài kế tiếp là mục sau trong cùng tab.
// ctx: chữ đặt trước giải thích trong sổ lỗi (vd tên bài đọc). Trang gọi phải có quizCard() trong HTML.
function nn1Quiz(title,list,kind,rec,ctx){
  const [mt,sk]=NN1_KIND[kind]||NN1_KIND.gram;
  const [f,id]=rec, can=NN1_CAN[f], [tab,ids]=f==='g'?['ngu-phap',nn1Order('grammar')]:f==='r'?['doc',nn1Order('reading')]:['y',HP.MED.lessons.map(x=>x.id)], sau=ids[ids.indexOf(id)+1];
  launch(()=>({title, can, tiep:()=>sau&&`#/${HP.id}/${tab}/${sau}`, items:list.map(nn1Item),
    onAnswer:(it,ok,j)=>{
      stat(sk,ok);
      if(ok) return;
      const [q,opts,ans,ex]=it.raw, picked=j!=null?opts[it.order[j]]:'';
      if(kind==='read') addMistake(mt,picked,opts[ans],(ctx?ctx+' · ':'')+'Câu hỏi: '+q+' · '+ex,opts[ans]);
      else addMistake(mt,picked?nn1Fill(q,picked):'',nn1Fill(q,opts[ans]),(ctx?ctx+' · ':'')+ex,nn1Fill(q,opts[ans]));
    },
    onDone:score=>{nn1Best(f,id,score); $('#nn1-diem').innerHTML=nn1Mark(nn1()[f][id],list.length,can)}}));
}

// ---------- tab Lộ trình ----------
// Dòng đếm ngày dưới hai ô ngày thi. Vẽ riêng khi đổi ngày: vẽ lại cả trang thì gõ năm bằng bàn phím bị cắt ngang từng số.
function nn1Pace(){
  const N=nn1(), left=HP.PLAN.length-nn1PlanDone();
  const dm=nn1Days(N.date.mid), df=nn1Days(N.date.fin);
  let pace;
  if(df==null) pace='Nhập ngày thi cuối kỳ để app gợi ý mỗi tuần nên học mấy buổi.';
  else if(df<0) pace='Đã qua ngày thi cuối kỳ.';
  else if(!left) pace=`Còn ${df} ngày. Bạn đã học đủ ${HP.PLAN.length} buổi: mỗi tuần ôn sổ lỗi và làm một đề thử trên Luyện đề HMTU.`;
  else if(df<14) pace=`Còn ${df} ngày. Thời gian ngắn: ưu tiên ngữ pháp, từ vựng, đọc và thuật ngữ Y (đề cuối kỳ chiếm 60% điểm), làm đề thử trên Luyện đề HMTU.`;
  else {const wk=Math.floor(df/7), per=Math.ceil(left/Math.max(1,wk-1)); pace=`Còn ${df} ngày (khoảng ${wk} tuần), còn ${left} buổi: mỗi tuần nên học ${per} buổi. Tuần cuối dành để ôn sổ lỗi và thi thử trên Luyện đề HMTU.`}
  return `${dm!=null&&dm>=0?`<p class="small" style="margin:12px 0 0">🗣️ Thi nói giữa kỳ: còn <b>${dm}</b> ngày. Luyện tình huống và thi nói thử ở tab <a href="#/${HP.id}/noi">Nói</a>.</p>`:''}
    <p class="small muted" style="margin:10px 0 0">${pace}</p>`;
}
NN1_TAB['lo-trinh'] = ()=>{
  const N=nn1(), done=nn1PlanDone(), left=HP.PLAN.length-done, next=nn1NextPlan();
  later(()=>['mid','fin'].forEach(k=>{const el=$('#nn1-'+k); if(el) el.onchange=()=>{nn1().date[k]=el.value; save(); $('#nn1-pace').innerHTML=nn1Pace()}}));
  return `<div class="stack">
  <div class="card"><h3>Ngày thi</h3>
    <div class="grid g2" style="margin-top:10px">
      <div class="field"><label for="nn1-mid">Thi nói giữa kỳ (30%)</label><input type="date" id="nn1-mid" value="${esc(N.date.mid)}"></div>
      <div class="field"><label for="nn1-fin">Thi trắc nghiệm cuối kỳ (60%)</label><input type="date" id="nn1-fin" value="${esc(N.date.fin)}"></div>
    </div>
    <div id="nn1-pace">${nn1Pace()}</div>
  </div>
  <div class="card"><div class="row between"><h3>Lộ trình ${HP.PLAN.length} buổi</h3><span class="tag ${left?'':'ok'}">${done}/${HP.PLAN.length}</span></div>
    <p class="small muted" style="margin:4px 0 8px">Theo thứ tự đề cương: Unit 1 → ${HP.UNITS.length}, xen ${(HP.MED.lessons||[]).length} bài thuật ngữ Y. Học xong buổi nào thì bấm vòng tròn để đánh dấu.</p>
    ${HP.PLAN.map(([t,d,links],i)=>`<div class="task ${N.plan[i]?'done':''}" style="${i===next?'background:var(--pink);border-radius:12px;padding-left:8px':''}">
      <button class="ck" data-act="nn1-plan" data-i="${i}" aria-label="Đánh dấu buổi ${i+1}">${N.plan[i]?ICON.check:i+1}</button>
      <span style="flex:1;min-width:0"><b class="tt">${esc(t)}</b><br><span class="small muted">${esc(d)}</span>
      <span class="row" style="gap:6px;margin-top:6px">${links.map(([l,h])=>`<a class="btn sm ghost" href="${h}">${esc(l)}</a>`).join('')}</span></span></div>`).join('')}
  </div>
  <div class="soft"><b>Thi thử cuối kỳ</b><p class="small muted" style="margin:4px 0 10px">Đề 40 câu trong 50 phút, làm trên web Luyện đề HMTU.</p>${nn1ExamBtn()}${nn1ExamNote()}</div>
  </div>`;
};
ACT['nn1-plan'] = el=>{const N=nn1(), i=+el.dataset.i; if(N.plan[i]) delete N.plan[i]; else N.plan[i]=true; save(); render()};

// ---------- tab Thi thử ----------
const NN1_TARGETS = [4,5.5,7,8.5];
// Điểm cuối kỳ tối thiểu để tổng kết đạt mục tiêu t; làm tròn lên bội số 0,25 (mỗi câu 0,25 điểm).
function nn1Need(t,cc,gk){const x=(t-0.1*cc-0.3*gk)/0.6; return Math.max(0,Math.ceil(x*4-1e-9)/4)}
function nn1Calc(){
  const N=nn1(), cc=parseFloat(String(N.cc).replace(',','.')), gk=parseFloat(String(N.gk).replace(',','.'));
  if(!(cc>=0&&cc<=10&&gk>=0&&gk<=10)) return '<p class="small muted" style="margin:0">Nhập điểm chuyên cần và giữa kỳ (thang 10) để xem điểm cuối kỳ cần đạt.</p>';
  return `<table class="t"><tr><th>Mục tiêu tổng kết</th><th>Cuối kỳ cần</th><th>Số câu đúng</th></tr>${NN1_TARGETS.map(t=>{const n=nn1Need(t,cc,gk);
    return `<tr><td><b>${nn1Num(t)}</b>${t===4?' (qua môn)':''}</td>${n>10?'<td colspan="2">Không đạt được</td>':`<td>${nn1Num(n)}</td><td>${Math.round(n*4)}/40</td>`}</tr>`}).join('')}</table>
  <p class="small muted" style="margin:8px 0 0">Chưa tính điểm sàn hoặc quy định riêng của trường, nếu có.</p>`;
}
NN1_TAB['thi-thu'] = ()=>{
  const N=nn1();
  later(()=>['cc','gk'].forEach(k=>{const el=$('#nn1-'+k); if(el) el.oninput=()=>{nn1()[k]=el.value; saveSoon(); $('#nn1-calc').innerHTML=nn1Calc()}}));
  const row=(clo,t,n,h)=>`<tr><td><b>${clo}</b> ${t}</td><td>${n}</td><td><a class="btn sm ghost" href="${h}">Luyện</a></td></tr>`;
  return `<div class="stack">
  <div class="card hero"><h2>Thi thử cuối kỳ</h2>
    <p class="muted" style="margin:6px 0 14px">Đề thử làm trên web Luyện đề HMTU. Ở đây bạn học và luyện từng phần.</p>
    ${nn1ExamBtn()}${nn1ExamNote()}
    <ol style="margin:14px 0 0;padding-left:22px">
      <li>Bấm nút trên để mở web Luyện đề (mở tab mới, app vẫn giữ nguyên).</li>
      <li>Lần đầu vào web: nhập <b>mã học viên</b>.</li>
      <li>Chọn môn <b>Tiếng ${HP.t}</b>, chọn <b>Cuối kỳ</b>.</li>
      <li>Tạo đề ngẫu nhiên và làm trong 50 phút như thi thật.</li>
    </ol>
  </div>
  <div class="card"><h3>Cấu trúc đề cuối kỳ</h3>
    <table class="t"><tr><th>Phần</th><th>Số câu</th><th></th></tr>
    ${row('CLO1','Ngữ pháp',10,`#/${HP.id}/ngu-phap`)}${row('CLO2','Từ vựng',10,`#/${HP.id}/tu-vung`)}${row('CLO4','Đọc hiểu',15,`#/${HP.id}/doc`)}${row('CLO6','Thuật ngữ Y',5,`#/${HP.id}/y`)}
    <tr><td><b>Tổng</b></td><td><b>40</b></td><td class="small muted">50 phút</td></tr></table>
    <p class="small muted" style="margin:8px 0 0">Trắc nghiệm, không có phần nghe. Mỗi câu 0,25 điểm.</p>
  </div>
  <div class="card"><h3>Cách tính điểm</h3>
    <p style="margin:6px 0">Điểm tổng kết = Chuyên cần × 0,1 + Giữa kỳ × 0,3 + Cuối kỳ × 0,6</p>
    <p class="small muted" style="margin:0 0 12px">Qua môn khi điểm tổng kết từ 4,0. Giữa kỳ là thi nói theo cặp: luyện ở tab <a href="#/${HP.id}/noi">Nói</a>.</p>
    <div class="grid g2">
      <div class="field"><label for="nn1-cc">Điểm chuyên cần</label><input type="number" inputmode="decimal" min="0" max="10" step="0.1" id="nn1-cc" value="${esc(N.cc)}"></div>
      <div class="field"><label for="nn1-gk">Điểm giữa kỳ</label><input type="number" inputmode="decimal" min="0" max="10" step="0.1" id="nn1-gk" value="${esc(N.gk)}"></div>
    </div>
    <div id="nn1-calc" style="margin-top:12px">${nn1Calc()}</div>
  </div>
  </div>`;
};

// ---------- dùng chung cho 4 tab: Ngữ pháp, Từ vựng, Đọc, Thuật ngữ Y ----------
// Đường dẫn con: '1'…'5' là lọc theo Unit; chuỗi khác là id của một mục (u1-ps, u1-r1, y1).
const nn1UnitArg = a=>HP.UNITS.some(u=>String(u.n)===(a&&a[0]))?+a[0]:0;
// Tìm mục theo id trong NN1_U[n][field] (grammar | reading): trả {n, it} hoặc null.
function nn1Find(field,id){
  for(const n in HP.U){const it=((HP.U[n]||{})[field]||[]).find(x=>x.id===id); if(it) return {n:+n,it}}
  return null;
}
// Danh sách id theo thứ tự học (Unit 1 → 5) của các mục đã có dữ liệu, để làm nút trước/sau.
function nn1Order(field){
  const out=[];
  HP.UNITS.forEach(u=>((HP.U[u.n]||{})[field]||[]).forEach(x=>out.push(x.id)));
  return out;
}
// Thanh chọn: Tất cả | Unit 1 … Unit 5 (tab: khóa tab trong đường dẫn, n: Unit đang xem, 0 = tất cả).
const nn1UnitNav = (tab,n)=>`<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:14px">${[[0,'Tất cả'],...HP.UNITS.map(u=>[u.n,'Unit '+u.n])].map(([k,l])=>`<a class="btn sm ${k===n?'pri':'ghost'}" href="#/${HP.id}/${tab}${k?'/'+k:''}">${l}</a>`).join('')}</div>`;
const nn1UnitHead = (u,extra='')=>`<div class="row between" style="margin:4px 0 6px"><h3>Unit ${u.n} · ${esc(u.t)} <span class="vi small">${esc(u.vi)}</span></h3>${extra}</div>`;
// Một dòng trong danh sách: liên kết, tên, mô tả, thẻ điểm (tag HTML).
const nn1Row = (href,title,sub,tag)=>`<a class="wrow" href="${href}" style="text-decoration:none;color:inherit"><div class="m"><b>${esc(title)}</b>${sub?`<span class="vi">${esc(sub)}</span>`:''}</div>${tag}</a>`;
const nn1Mark = (v,max,ok)=>v==null?'<span class="tag">Chưa làm</span>':`<span class="tag ${v>=ok?'ok':''}">${v}/${max}</span>`;
// Dòng "đang soạn" cho mục chưa có dữ liệu.
const nn1SoonRow = t=>`<div class="wrow" style="cursor:default;opacity:.7"><div class="m"><b>${esc(t)}</b><span class="vi">đang soạn</span></div><span class="tag">Đang soạn</span></div>`;
// Chân trang tổng: nút thi thử; chân trang một Unit: khối nn1UnitEnd(n).
const nn1ListEnd = n=>n?nn1UnitEnd(n):`<div class="soft"><b>Kiểm tra bằng đề thật</b><p class="small muted" style="margin:4px 0 10px">Làm một đề cuối kỳ ngẫu nhiên trên Luyện đề HMTU.</p>${nn1ExamBtn()}${nn1ExamNote()}</div>`;
// Nút trước/sau giữa các mục cùng loại.
function nn1PrevNext(tab,ids,id){
  const i=ids.indexOf(id), p=ids[i-1], q=ids[i+1];
  return `<div class="row between" style="margin-top:14px">${p?`<a class="btn sm ghost" href="#/${HP.id}/${tab}/${p}">← Trước</a>`:'<span></span>'}<a class="btn sm ghost" href="#/${HP.id}/${tab}">Danh sách</a>${q?`<a class="btn sm ghost" href="#/${HP.id}/${tab}/${q}">Sau →</a>`:'<span></span>'}</div>`;
}
// Bấm nút luyện: g = ngữ pháp, r = đọc, m = thuật ngữ Y (data-id là id mục).
ACT['nn1-q'] = el=>{
  const k=el.dataset.k, id=el.dataset.id;
  if(k==='g'){const f=nn1Find('grammar',id); if(f) nn1Quiz(f.it.t,f.it.q,'gram',['g',id])}
  else if(k==='r'){const f=nn1Find('reading',id); if(f) nn1Quiz(f.it.t,f.it.q,'read',['r',id],'Bài đọc: '+f.it.t)}
  else if(k==='m'){const L=(HP.MED.lessons||[]).find(x=>x.id===id); if(L) nn1Quiz(L.t,L.q,'med',['m',id],'Thuật ngữ Y: '+L.t)}
};

// ---------- tab Ngữ pháp ----------
NN1_TAB['ngu-phap'] = a=>{
  const id=a[0]; nn1();
  const f=id&&!nn1UnitArg(a)?nn1Find('grammar',id):null;
  if(f) return nn1GramPage(f.it,f.n);
  const n=nn1UnitArg(a), N=S[HP.id];
  const units=HP.UNITS.filter(u=>!n||u.n===n);
  return `<div class="stack">${nn1UnitNav('ngu-phap',n)}
  ${units.map(u=>`<div class="card">${nn1UnitHead(u)}
    ${u.gram.map(([gid,name])=>{const g=((HP.U[u.n]||{}).grammar||[]).find(x=>x.id===gid);
      return g?nn1Row(`#/${HP.id}/ngu-phap/`+gid,g.t,'',nn1Mark(N.g[gid],10,NN1_CAN.g)):nn1SoonRow(name)}).join('')}
  </div>`).join('')}
  ${nn1ListEnd(n)}</div>`;
};
function nn1GramPage(g,n){
  const best=S[HP.id].g[g.id], ids=nn1Order('grammar');
  return `<div class="stack"><div class="card">
    <div class="row between"><h3>${esc(g.t)}</h3><span id="nn1-diem">${nn1Mark(best,10,NN1_CAN.g)}</span></div>
    <div class="small muted" style="margin:2px 0 10px">Unit ${n}</div>
    <h4 style="margin:10px 0 6px">Công thức</h4>
    ${(g.f||[]).map(x=>`<div class="soft ${lopEn(x)}" style="margin-bottom:6px">${esc(x)}</div>`).join('')}
    <h4 style="margin:14px 0 6px">Cách dùng</h4>
    <ul style="margin:0;padding-left:20px">${(g.use||[]).map(x=>`<li style="margin-bottom:4px">${esc(x)}</li>`).join('')}</ul>
    <h4 style="margin:14px 0 6px">Ví dụ</h4>
    ${(g.ex||[]).map(([en,vi])=>`<div class="wrow" style="cursor:default">${sayBtn(en)}<div class="m"><span class="en">${esc(en)}</span><span class="vi">${esc(vi)}</span></div></div>`).join('')}
    <h4 style="margin:14px 0 6px">Lỗi hay mắc</h4>
    ${(g.err||[]).map(([bad,good,why])=>`<div class="err"><div><span style="color:var(--bad);text-decoration:line-through" class="en">${esc(bad)}</span></div>
      <div><span style="color:var(--ok);font-weight:600" class="en">${esc(good)}</span> ${sayBtn(good)}</div>
      <div class="small vi">${esc(why)}</div></div>`).join('')}
    <div class="row" style="margin-top:16px"><button class="btn pri" data-act="nn1-q" data-k="g" data-id="${esc(g.id)}">Luyện 10 câu</button></div>
  </div>${quizCard()}${nn1PrevNext('ngu-phap',ids,g.id)}</div>`;
}

// ---------- tab Từ vựng ----------
// Từ của Unit n đã có trong WMAP (từ chưa có thì bỏ qua).
const nn1UnitWords = n=>((HP.U[n]||{}).vocab||[]).filter(w=>WMAP[String(w).toLowerCase()]).map(w=>card(w));
NN1_TAB['tu-vung'] = a=>{
  const n=nn1UnitArg(a), units=HP.UNITS.filter(u=>!n||u.n===n);
  return `<div class="stack">${nn1UnitNav('tu-vung',n)}
  ${units.map(u=>{
    const ws=nn1UnitWords(u.n), learned=ws.filter(c=>S.words[c.w]?.s>=LEARNED_AT).length;
    return `<div class="card">${nn1UnitHead(u,ws.length?`<span class="tag ${learned===ws.length?'ok':''}">${learned}/${ws.length} đã thuộc</span>`:'')}
    ${ws.length?ws.map(c=>{const st=S.words[c.w];
      return `<div class="wrow" data-act="word" data-w="${esc(c.w)}"><span class="sdot ${st?(st.s>=LEARNED_AT?'m':'l'):''}"></span><button class="m" data-act="word" data-w="${esc(c.w)}"><b class="en">${esc(c.w)}</b> <span class="ipa">${esc(c.ipa)}</span> <span class="small muted">${esc(c.pos)}</span><span class="vi">${esc(c.vi)}</span></button>${sayBtn(c.w)}</div>`}).join('')
      +`<div class="row" style="margin-top:12px"><button class="btn pri" data-act="nn1-vq" data-n="${u.n}">Luyện từ của Unit ${u.n}</button></div>`
      :`<p class="small muted" style="margin:6px 0 0">Từ vựng Unit ${u.n}: đang soạn.</p>`}
    </div>`}).join('')}
  ${quizCard()}
  ${nn1ListEnd(n)}</div>`;
};
// Bộ câu nghe/đọc từ → chọn nghĩa, tối đa 10 câu, ưu tiên từ chưa thuộc. grade() tự ghi sổ lỗi và lịch ôn.
function nn1VocabItems(n){
  const ws=nn1UnitWords(n), isL=c=>S.words[c.w]?.s>=LEARNED_AT?1:0;
  const pick=shuffle(ws).sort((x,y)=>isL(x)-isL(y)).slice(0,10);
  return pick.map(c=>{
    const dis=[], seen=new Set([c.vi]);
    const add=v=>{if(v&&v.vi&&!seen.has(v.vi)&&dis.length<3){seen.add(v.vi); dis.push(v.vi)}};
    shuffle(ws).forEach(add);
    for(let t=0;t<60&&dis.length<3&&WORDS.length;t++) add(WORDS[Math.random()*WORDS.length|0]);
    const order=shuffle([c.vi,...dis]);
    return {w:c.w, say:c.w, auto:true, opts:order.map(esc), ans:order.indexOf(c.vi),
      q:`<div style="font-size:28px"><b class="en">${esc(c.w)}</b></div><div class="ipa">${esc(c.ipa)}</div><div class="small muted">${esc(c.pos)} · chọn nghĩa đúng</div>`,
      explain:esc(`${c.w} ${c.ipa} (${c.pos}) = ${c.vi}`)};
  });
}
ACT['nn1-vq'] = el=>{const n=+el.dataset.n; launch(()=>({title:'Từ vựng Unit '+n, tiep:()=>nn1UnitWords(n+1).length&&`#/${HP.id}/tu-vung/${n+1}`, items:nn1VocabItems(n), onAnswer:(it,ok)=>grade(it.w,ok)}))};

// ---------- tab Đọc ----------
NN1_TAB.doc = a=>{
  const id=a[0]; nn1();
  const f=id&&!nn1UnitArg(a)?nn1Find('reading',id):null;
  if(f) return nn1ReadPage(f.it,f.n);
  const n=nn1UnitArg(a), N=S[HP.id], units=HP.UNITS.filter(u=>!n||u.n===n);
  return `<div class="stack">${nn1UnitNav('doc',n)}
  ${units.map(u=>{const rs=(HP.U[u.n]||{}).reading||[];
    return `<div class="card">${nn1UnitHead(u)}<p class="small muted" style="margin:0 0 4px">Chủ đề: ${esc(u.read)}</p>
    ${rs.length?rs.map(r=>nn1Row(`#/${HP.id}/doc/`+r.id,r.t,r.vi,nn1Mark(N.r[r.id],5,NN1_CAN.r))).join(''):nn1SoonRow('Bài đọc Unit '+u.n)}</div>`}).join('')}
  ${nn1ListEnd(n)}</div>`;
};
function nn1ReadPage(r,n){
  const best=S[HP.id].r[r.id], ids=nn1Order('reading');
  return `<div class="stack"><div class="card">
    <div class="row between"><h3>${esc(r.t)} <span class="vi small">${esc(r.vi||'')}</span></h3><span id="nn1-diem">${nn1Mark(best,5,NN1_CAN.r)}</span></div>
    <div class="small muted" style="margin:2px 0 10px">Unit ${n} · bấm loa để nghe từng đoạn</div>
    ${(r.text||[]).map((p,i)=>`<div style="display:flex;gap:10px;align-items:flex-start;margin-bottom:12px"><span class="tag" style="flex:none" title="Đoạn ${i+1}">${i+1}</span><p class="en" style="margin:0;flex:1;line-height:1.6">${esc(p)}</p>${sayBtn(p)}</div>`).join('')}
    <div class="row" style="margin-top:6px"><button class="btn sm ghost" data-act="nn1-words">Ẩn / hiện từ khó</button></div>
    <div id="nn1-words" style="margin-top:8px">${(r.words||[]).map(([w,ipa,vi])=>`<div class="wrow" style="cursor:default">${sayBtn(w)}<div class="m"><b class="en">${esc(w)}</b> <span class="ipa">${esc(ipa)}</span><span class="vi">${esc(vi)}</span></div></div>`).join('')}</div>
    <div class="row" style="margin-top:16px"><button class="btn pri" data-act="nn1-q" data-k="r" data-id="${esc(r.id)}">Làm ${(r.q||[]).length} câu hỏi</button></div>
  </div>${quizCard()}${nn1PrevNext('doc',ids,r.id)}</div>`;
}
ACT['nn1-words'] = ()=>{const e=$('#nn1-words'); if(e) e.classList.toggle('hide')};

// ---------- tab Thuật ngữ Y ----------
// Bỏ dấu và hạ chữ thường để lọc bảng tra cứu theo cả tiếng Việt lẫn tiếng Anh.
const nn1Fold = s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d');
const NN1_MED_TABLES = [['roots','Root (gốc từ)'],['prefixes','Prefix (tiền tố)'],['suffixes','Suffix (hậu tố)']];
// Các dòng của bảng tra cứu k, chỉ giữ dòng khớp chuỗi lọc q (hàng đầu: thành tố hoặc nghĩa).
function nn1MedRows(k,q){
  const f=nn1Fold(q).trim();
  const rows=(HP.MED[k]||[]).filter(r=>!f||nn1Fold(r.join(' ')).includes(f));
  return rows.length?rows.map(([c,m,ex,exVi])=>`<tr><td><b class="en">${esc(c)}</b></td><td><span class="vi">${esc(m)}</span></td><td><span class="en">${esc(ex)}</span> ${sayBtn(ex)}<br><span class="vi small">${esc(exVi)}</span></td></tr>`).join('')
    :'<tr><td colspan="3" class="muted">Không có kết quả.</td></tr>';
}
// Thuật ngữ đã tách: các phần ngăn bởi / hiện rõ.
const nn1Split = s=>String(s).split('/').map(x=>`<b style="color:var(--pd)">${esc(x.trim())}</b>`).join('<span class="muted"> / </span>');
NN1_TAB.y = a=>{
  const id=a[0]; nn1();
  const L=id?(HP.MED.lessons||[]).find(x=>x.id===id):null;
  if(L) return nn1MedPage(L);
  later(()=>NN1_MED_TABLES.forEach(([k])=>{const el=$('#nn1-f-'+k); if(el) el.oninput=()=>{const tb=$('#nn1-tb-'+k); if(tb) tb.innerHTML=nn1MedRows(k,el.value)}}));
  return `<div class="stack">
  <div class="card"><h3>${(HP.MED.lessons||[]).length} bài Thuật ngữ Y</h3>
    ${(HP.MED.lessons||[]).map(l=>nn1Row(`#/${HP.id}/y/`+l.id,l.t,'',nn1Mark(S[HP.id].m[l.id],5,NN1_CAN.m))).join('')||nn1SoonRow('Thuật ngữ Y')}</div>
  ${NN1_MED_TABLES.map(([k,t])=>`<div class="card"><h3>${t}</h3>
    <div class="field" style="margin:8px 0"><input type="search" id="nn1-f-${k}" placeholder="Lọc theo thành tố hoặc nghĩa" aria-label="Lọc ${t}" autocomplete="off"></div>
    <table class="t"><thead><tr><th>Thành tố</th><th>Nghĩa</th><th>Ví dụ</th></tr></thead><tbody id="nn1-tb-${k}">${nn1MedRows(k,'')}</tbody></table></div>`).join('')}
  <div class="soft"><b>Thuật ngữ Y có trong đề cuối kỳ</b><p class="small muted" style="margin:4px 0 10px">5 câu thuật ngữ Y (CLO6) nằm trong đề 40 câu. Làm thử trên Luyện đề HMTU.</p>${nn1ExamBtn()}${nn1ExamNote()}</div>
  </div>`;
};
function nn1MedPage(L){
  const ids=(HP.MED.lessons||[]).map(x=>x.id);
  return `<div class="stack"><div class="card">
    <div class="row between"><h3>${esc(L.t)}</h3><span id="nn1-diem">${nn1Mark(S[HP.id].m[L.id],5,NN1_CAN.m)}</span></div>
    <ul style="margin:10px 0 0;padding-left:20px">${(L.intro||[]).map(x=>`<li style="margin-bottom:6px">${esc(x)}</li>`).join('')}</ul>
    <h4 style="margin:16px 0 6px">Thuật ngữ mẫu</h4>
    ${(L.terms||[]).map(([w,ipa,sp,parts,vi])=>`<div class="err"><div class="row" style="gap:8px">${sayBtn(w)}<b class="en" style="font-size:18px">${esc(w)}</b> <span class="ipa">${esc(ipa)}</span></div>
      <div style="margin-top:4px">${nn1Split(sp)}</div><div class="small vi">${esc(parts)}</div><div class="small"><b class="vi">${esc(vi)}</b></div></div>`).join('')}
    <div class="row" style="margin-top:16px;gap:8px;flex-wrap:wrap"><button class="btn" data-act="nn1-yflip" data-id="${esc(L.id)}">Luyện tách thành tố</button><button class="btn pri" data-act="nn1-q" data-k="m" data-id="${esc(L.id)}">Làm ${(L.q||[]).length} câu hỏi</button></div>
  </div>${quizCard()}${nn1PrevNext('y',ids,L.id)}</div>`;
}
// Thẻ lật: mặt trước là thuật ngữ, mặt sau là cách tách và nghĩa. Chỉ cần ghi thống kê từ vựng.
ACT['nn1-yflip'] = el=>{
  const L=(HP.MED.lessons||[]).find(x=>x.id===el.dataset.id); if(!L) return;
  launch(()=>({title:'Tách thành tố: '+L.t, tiep:()=>`data-act="nn1-q" data-k="m" data-id="${esc(L.id)}"`,
    items:shuffle(L.terms||[]).map(([w,ipa,sp,parts,vi])=>({flip:true, say:w, ans:1,
      q:`<div><div class="en" style="font-size:26px"><b>${esc(w)}</b></div><div class="ipa">${esc(ipa)}</div><div class="small muted" style="margin-top:8px">Hãy tự tách thành tố và đoán nghĩa, rồi lật thẻ.</div></div>`,
      back:`<div><div style="font-size:22px">${nn1Split(sp)}</div><div class="small vi" style="margin:6px 0">${esc(parts)}</div><b>${esc(vi)}</b></div>`})),
    onAnswer:(it,ok)=>stat('vocab',ok)}));
};
