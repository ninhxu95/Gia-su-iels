// Trang Ôn thi NN1 (Ngoại ngữ 1, K48 Y khoa): PAGES.nn1, khung tab, tiến độ S.nn1, nút thi thử,
// thẻ Trang chủ, tab Lộ trình và Thi thử, bộ câu hỏi luyện nn1Quiz(). Tab Nghe ở nn1-nghe.js, Nói ở nn1-noi.js.

/* =====================================================================
   ÔN THI NN1
   ===================================================================== */
const NN1_TABS = [['lo-trinh','Lộ trình'],['ngu-phap','Ngữ pháp'],['tu-vung','Từ vựng'],['doc','Đọc'],['nghe','Nghe'],['noi','Nói'],['y','Thuật ngữ Y'],['thi-thu','Thi thử']];
// Mỗi tab: NN1_TAB[khóa] = a => HTML, a là phần đường dẫn sau tên tab (#/nn1/doc/1 → a = ['1']).
const NN1_TAB = {};
PAGES.nn1 = a=>{const t=NN1_TAB[a[0]]?a[0]:'lo-trinh'; return tabs('nn1',NN1_TABS,t)+NN1_TAB[t](a.slice(1))};

// ---------- tiến độ ----------
// S.nn1 không nằm trong DEFAULTS: chỉ tạo khi người học mở trang NN1 hoặc làm bài, rồi lưu cùng S bằng save().
// plan[i]: đã học buổi i; g, r, l, s, m: điểm cao nhất theo id (ngữ pháp, đọc, nghe, nói, thuật ngữ Y);
// date.mid / date.fin: ngày thi giữa kỳ / cuối kỳ (yyyy-mm-dd); cc, gk: điểm chuyên cần, giữa kỳ để tính điểm cần đạt.
function nn1(){
  const d={plan:{},g:{},r:{},l:{},s:{},m:{},date:{mid:'',fin:''},cc:'',gk:''};
  if(!S.nn1||typeof S.nn1!=='object') S.nn1={};
  for(const k in d) if(S.nn1[k]==null) S.nn1[k]=d[k];
  return S.nn1;
}
// Ghi điểm cao nhất của một bài: nn1Best('g','u1-ps',8)
function nn1Best(field,id,score){const N=nn1(); if(!(N[field][id]>=score)) N[field][id]=score; save()}
// Số ngày từ hôm nay đến ngày yyyy-mm-dd (âm nếu đã qua); không có ngày thì null.
const nn1Days = s=>s?dayNum(new Date(s+'T00:00'))-dayNum():null;
const nn1PlanDone = ()=>{const p=(S.nn1&&S.nn1.plan)||{}; return NN1_PLAN.filter((_,i)=>p[i]).length};
const nn1NextPlan = ()=>{const p=(S.nn1&&S.nn1.plan)||{}; return NN1_PLAN.findIndex((_,i)=>!p[i])};
const nn1Num = x=>x.toLocaleString('vi-VN',{minimumFractionDigits:1,maximumFractionDigits:2});

// ---------- nút thi thử (link ngoài, mở tab mới) ----------
// Link sang web khác nên service worker không chặn, không lưu cache (sw.js bỏ qua mọi yêu cầu khác nguồn).
function nn1ExamBtn(cls='btn pri'){
  return NN1_EXAM_URL
    ? `<a class="${cls}" href="${esc(NN1_EXAM_URL)}" target="_blank" rel="noopener">Thi thử trên Luyện đề HMTU ↗</a>`
    : `<button class="${cls}" disabled>Thi thử: đang chuẩn bị</button>`;
}
const nn1ExamNote = ()=>`<div class="small muted" style="margin-top:6px">${esc(NN1_EXAM_NAME)}${NN1_EXAM_URL?' · mở trong tab mới':''}</div>`;
// Khối cuối mỗi Unit (các tab dùng chung).
const nn1UnitEnd = n=>`<div class="soft"><b>Học xong Unit ${n}?</b><p class="small muted" style="margin:4px 0 10px">Làm một đề cuối kỳ ngẫu nhiên trên Luyện đề HMTU để kiểm tra.</p>${nn1ExamBtn()}${nn1ExamNote()}</div>`;
// Chỗ giữ tab chưa có nội dung.
const nn1Soon = what=>`<div class="soft"><b>${what}: đang soạn</b><p class="small muted" style="margin:4px 0 0">Nội dung và bài luyện sẽ có ở bản cập nhật tới.</p></div>`;

// Thẻ trên Trang chủ: không tạo S.nn1, chỉ đọc nếu đã có.
function nn1Home(){
  const N=S.nn1||{}, df=nn1Days(N.date&&N.date.fin), next=nn1NextPlan();
  return `<section class="card"><div class="row between"><h3>🩺 Ôn thi Ngoại ngữ 1</h3><span class="tag">${nn1PlanDone()}/${NN1_PLAN.length} buổi</span></div>
  <p class="small muted" style="margin:6px 0 12px">${df!=null&&df>=0?`Còn <b>${df}</b> ngày đến thi cuối kỳ · `:''}${next<0?'Đã học đủ 14 buổi, ôn sổ lỗi và thi thử.':'Buổi tiếp: '+esc(NN1_PLAN[next][0])}</p>
  <div class="row"><a class="btn sm" href="#/nn1">Mở lộ trình ôn</a>${nn1ExamBtn('btn sm pri')}</div>${nn1ExamNote()}</section>`;
}

// ---------- bộ câu hỏi luyện ----------
// Câu trong dữ liệu NN1: [câu, [phương án], chỉ số đáp án đúng, giải thích]. Phương án được xáo khi hiện.
// kind quyết định loại lỗi trong sổ lỗi và kỹ năng thống kê: [loại lỗi ('' = không ghi), kỹ năng trong SKILLS].
const NN1_KIND = {gram:['gram','grammar'], vocab:['vocab','vocab'], read:['read','reading'], med:['med','vocab'], listen:['','listening'], pron:['pron','pron']};
function nn1Item(raw){
  const [q,opts,ans,ex]=raw, order=shuffle(opts.map((_,i)=>i));
  return {q:esc(q).replace(/___/g,'<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>'), opts:order.map(i=>esc(opts[i])), ans:order.indexOf(ans), explain:esc(ex), raw, order};
}
// Câu có chỗ trống ___ thì ghi cả câu đã điền vào sổ lỗi; không có thì ghi phương án.
const nn1Fill = (q,o)=>q.includes('___')?q.replace('___',o):o;
// title: tên hiện trên bộ câu hỏi; list: mảng câu; kind: xem NN1_KIND; rec: [trường trong S.nn1, id] để lưu điểm cao nhất;
// ctx: chữ đặt trước giải thích trong sổ lỗi (vd tên bài đọc). Trang gọi phải có quizCard() trong HTML.
function nn1Quiz(title,list,kind,rec,ctx){
  const [mt,sk]=NN1_KIND[kind]||NN1_KIND.gram;
  launch(()=>({title, items:list.map(nn1Item),
    onAnswer:(it,ok,j)=>{
      stat(sk,ok);
      if(ok||!mt) return;
      const [q,opts,ans,ex]=it.raw, picked=j!=null?opts[it.order[j]]:'';
      if(kind==='read') addMistake(mt,picked,opts[ans],(ctx?ctx+' · ':'')+'Câu hỏi: '+q+' · '+ex,opts[ans]);
      else addMistake(mt,picked?nn1Fill(q,picked):'',nn1Fill(q,opts[ans]),(ctx?ctx+' · ':'')+ex,nn1Fill(q,opts[ans]));
    },
    onDone:score=>{if(rec) nn1Best(rec[0],rec[1],score)}}));
}

// ---------- tab Lộ trình ----------
NN1_TAB['lo-trinh'] = ()=>{
  const N=nn1(), done=nn1PlanDone(), left=NN1_PLAN.length-done, next=nn1NextPlan();
  const dm=nn1Days(N.date.mid), df=nn1Days(N.date.fin);
  let pace;
  if(df==null) pace='Nhập ngày thi cuối kỳ để app gợi ý mỗi tuần nên học mấy buổi.';
  else if(df<0) pace='Đã qua ngày thi cuối kỳ.';
  else if(!left) pace=`Còn ${df} ngày. Bạn đã học đủ 14 buổi: mỗi tuần ôn sổ lỗi và làm một đề thử trên Luyện đề HMTU.`;
  else if(df<14) pace=`Còn ${df} ngày. Thời gian ngắn: ưu tiên ngữ pháp, từ vựng, đọc và thuật ngữ Y (đề cuối kỳ chiếm 60% điểm), làm đề thử trên Luyện đề HMTU.`;
  else {const wk=Math.floor(df/7), per=Math.ceil(left/Math.max(1,wk-1)); pace=`Còn ${df} ngày (khoảng ${wk} tuần), còn ${left} buổi: mỗi tuần nên học ${per} buổi. Tuần cuối dành để ôn sổ lỗi và thi thử trên Luyện đề HMTU.`}
  later(()=>['mid','fin'].forEach(k=>{const el=$('#nn1-'+k); if(el) el.onchange=()=>{nn1().date[k]=el.value; save(); render()}}));
  return `<div class="stack">
  <div class="card"><h3>Ngày thi</h3>
    <div class="grid g2" style="margin-top:10px">
      <div class="field"><label for="nn1-mid">Thi nói giữa kỳ (30%)</label><input type="date" id="nn1-mid" value="${esc(N.date.mid)}"></div>
      <div class="field"><label for="nn1-fin">Thi trắc nghiệm cuối kỳ (60%)</label><input type="date" id="nn1-fin" value="${esc(N.date.fin)}"></div>
    </div>
    ${dm!=null&&dm>=0?`<p class="small" style="margin:12px 0 0">🗣️ Thi nói giữa kỳ: còn <b>${dm}</b> ngày. Luyện tình huống và thi nói thử ở tab <a href="#/nn1/noi">Nói</a>.</p>`:''}
    <p class="small muted" style="margin:10px 0 0">${pace}</p>
  </div>
  <div class="card"><div class="row between"><h3>Lộ trình 14 buổi</h3><span class="tag ${left?'':'ok'}">${done}/${NN1_PLAN.length}</span></div>
    <p class="small muted" style="margin:4px 0 8px">Theo thứ tự đề cương: Unit 1 → 5, xen 4 bài thuật ngữ Y. Học xong buổi nào thì bấm vòng tròn để đánh dấu.</p>
    ${NN1_PLAN.map(([t,d,links],i)=>`<div class="task ${N.plan[i]?'done':''}" style="${i===next?'background:var(--pink);border-radius:12px;padding-left:8px':''}">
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
      <li>Chọn môn <b>Tiếng Anh 1</b>, chọn <b>Cuối kỳ</b>.</li>
      <li>Tạo đề ngẫu nhiên và làm trong 50 phút như thi thật.</li>
    </ol>
  </div>
  <div class="card"><h3>Cấu trúc đề cuối kỳ</h3>
    <table class="t"><tr><th>Phần</th><th>Số câu</th><th></th></tr>
    ${row('CLO1','Ngữ pháp',10,'#/nn1/ngu-phap')}${row('CLO2','Từ vựng',10,'#/nn1/tu-vung')}${row('CLO4','Đọc hiểu',15,'#/nn1/doc')}${row('CLO6','Thuật ngữ Y',5,'#/nn1/y')}
    <tr><td><b>Tổng</b></td><td><b>40</b></td><td class="small muted">50 phút</td></tr></table>
    <p class="small muted" style="margin:8px 0 0">Trắc nghiệm, không có phần nghe. Mỗi câu 0,25 điểm.</p>
  </div>
  <div class="card"><h3>Cách tính điểm</h3>
    <p style="margin:6px 0">Điểm tổng kết = Chuyên cần × 0,1 + Giữa kỳ × 0,3 + Cuối kỳ × 0,6</p>
    <p class="small muted" style="margin:0 0 12px">Qua môn khi điểm tổng kết từ 4,0. Giữa kỳ là thi nói theo cặp: luyện ở tab <a href="#/nn1/noi">Nói</a>.</p>
    <div class="grid g2">
      <div class="field"><label for="nn1-cc">Điểm chuyên cần</label><input type="number" inputmode="decimal" min="0" max="10" step="0.1" id="nn1-cc" value="${esc(N.cc)}"></div>
      <div class="field"><label for="nn1-gk">Điểm giữa kỳ</label><input type="number" inputmode="decimal" min="0" max="10" step="0.1" id="nn1-gk" value="${esc(N.gk)}"></div>
    </div>
    <div id="nn1-calc" style="margin-top:12px">${nn1Calc()}</div>
  </div>
  </div>`;
};

// ---------- các tab còn lại (việc C4 làm tiếp) ----------
NN1_TAB['ngu-phap'] = ()=>nn1Soon('Ngữ pháp');
NN1_TAB['tu-vung'] = ()=>nn1Soon('Từ vựng');
NN1_TAB.doc = ()=>nn1Soon('Đọc hiểu');
NN1_TAB.y = ()=>nn1Soon('Thuật ngữ Y');
