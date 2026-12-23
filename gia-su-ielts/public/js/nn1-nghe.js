// Ôn thi NN1 · Nghe: hội thoại theo Unit (3 tốc độ, nghe 3 lượt, chép chính tả) và tab Phát âm theo Unit (PRON.nn1, nn2…). Dùng chung mọi học phần qua HP.
// Cần nạp sau js/phat-am.js (PRON) và js/nn1.js (NN1_TAB, nn1Quiz, nn1Item, nn1UnitEnd).
// Tiến độ: S[HP.id].l[id] = số lượt nghe đã xong (1–3). Tốc độ đã chọn: S[HP.id].sp (0.6 / 0.8 / 1), thêm trường mới nên không đụng DEFAULTS.

/* =====================================================================
   NGHE HỘI THOẠI
   ===================================================================== */
const NGHE_SPEEDS = [[0.6,'Chậm'],[0.8,'Vừa'],[1,'Tự nhiên']];
// Trạng thái trang đang mở (chỉ trong bộ nhớ): bài, lượt đang xem, đã ẩn script chưa, bài chép chính tả, đang phát cả bài, mã lượt phát.
const NGHE = {id:null, tab:1, hide:false, dict:null, playing:false, tok:0};

const nn1NgheAll = ()=>HP.UNITS.flatMap(u=>((HP.U[u.n]&&HP.U[u.n].listening)||[]).map(L=>({u,L})));
const nn1NgheFind = id=>{const x=nn1NgheAll().find(y=>y.L.id===id); return x?x.L:null};
const nn1NgheSp = ()=>{const v=nn1().sp; return NGHE_SPEEDS.some(s=>s[0]===v)?v:0.8};
const nn1NgheLv = id=>Math.min(3,nn1().l[id]||0);

// Chọn 2 giọng cho 2 người nói: giọng 1 theo cài đặt như speak(); giọng 2 là giọng Anh khác. Không có thì đổi pitch.
function nn1NgheVoices(){
  const list=voicesFor(S.settings.accent);
  const v1=giongDoc()||null;
  const v2=list.find(x=>x!==v1&&x.name!==(v1&&v1.name)&&x.lang===(v1&&v1.lang))||list.find(x=>x!==v1)||null;
  return v2?{v:[v1,v2],p:[1,1]}:{v:[v1,v1],p:[1,0.8]};
}

// Phát các câu từ from đến to (gồm cả to) NGAY trong lượt bấm: iPhone cho xếp hàng nhiều utterance trong một lượt bấm.
// whole = true khi phát cả bài (mới có nút Dừng và tô câu đang đọc).
function nn1NgheSeq(L,from,to,rate,whole){
  if(!TTS){toast('Trình duyệt này chưa hỗ trợ đọc tiếng Anh.'); return}
  speechSynthesis.cancel();
  const tok=++NGHE.tok, vs=nn1NgheVoices();
  NGHE.playing=!!whole; nn1NgheSetPlaying(); nn1NgheMark(-1);
  for(let i=from;i<=to;i++){
    const w=L.lines[i][0]?1:0, u=new SpeechSynthesisUtterance(L.lines[i][1]);
    u.lang=S.settings.accent; if(vs.v[w]) u.voice=vs.v[w];
    u.pitch=vs.p[w]; u.rate=rate;
    u.onstart=()=>{if(tok===NGHE.tok) nn1NgheMark(i)};
    if(i===to) u.onend=u.onerror=()=>{if(tok===NGHE.tok){NGHE.playing=false; nn1NgheSetPlaying(); nn1NgheMark(-1)}};
    speechSynthesis.speak(u);
  }
}
function nn1NgheStop(){NGHE.tok++; NGHE.playing=false; if(TTS) speechSynthesis.cancel(); nn1NgheSetPlaying(); nn1NgheMark(-1)}
// Rời trang thì dừng đọc.
addEventListener('hashchange',()=>{if(NGHE.playing) nn1NgheStop()});

// Tô câu đang đọc (nếu script đang hiện); i = -1 là bỏ tô.
function nn1NgheMark(i){
  document.querySelectorAll('.ng-ln').forEach(e=>{e.style.background=''});
  const el=i>=0&&document.getElementById('ng-ln-'+i); if(el) el.style.background='var(--pink)';
}
function nn1NgheSetPlaying(){
  const b=document.getElementById('ng-play'); if(!b) return;
  b.innerHTML=NGHE.playing?'■ Dừng':'▶ Phát cả bài'; b.classList.toggle('pri',!NGHE.playing);
}

// ---- tab Nghe: danh sách và bài nghe ----
NN1_TAB.nghe = a=>{
  const k=a[0];
  if(k&&nn1NgheFind(k)) return nn1NgheLesson(k);
  const only=nn1UnitArg(a);
  const units=HP.UNITS.filter(u=>!only||u.n===only);
  return `<div class="stack">
  <div class="card"><h3>Nghe hội thoại</h3>
    <p class="small muted" style="margin:6px 0 0">Mỗi bài nghe 3 lượt: <b>1) ý chính</b> (script mở sau lượt này), <b>2) chi tiết</b>, <b>3) chép chính tả</b> từng câu. Bắt đầu bằng tốc độ chậm, quen dần rồi tăng lên tự nhiên. Đây là cách luyện tai cho phần thi nói: nghe hiểu giám khảo và bạn cặp.</p></div>
  ${units.map(u=>{
    const list=(HP.U[u.n]&&HP.U[u.n].listening)||[];
    return `<div class="card"><div class="row between"><h3>Unit ${u.n}: ${esc(u.t)}</h3>${only?`<a class="small" href="#/${HP.id}/nghe">Tất cả Unit</a>`:`<a class="small" href="#/${HP.id}/nghe/${u.n}">Chỉ Unit này</a>`}</div>
    ${list.length?list.map(L=>{const lv=nn1NgheLv(L.id);
      return `<a class="task ${lv>=3?'done':''}" href="#/${HP.id}/nghe/${L.id}"><span class="ck">${lv>=3?ICON.check:lv}</span><span style="flex:1;min-width:0"><b class="tt en">${esc(L.t)}</b><br><span class="small muted vi">${esc(L.vi||'')}</span></span><span class="tag ${lv>=3?'ok':''}">${lv}/3 lượt</span></a>`}).join('')
      :`<p class="small muted" style="margin:8px 0 0">Đang soạn.</p>`}
    </div>`}).join('')}
  ${only?nn1UnitEnd(only):''}
  </div>`;
};

// Trang một bài nghe.
function nn1NgheLesson(id){
  const L=nn1NgheFind(id), N=nn1();
  if(NGHE.id!==id){NGHE.id=id; NGHE.tab=Math.min(3,nn1NgheLv(id)+1); NGHE.hide=false; NGHE.dict=null; nn1NgheStop()}
  const un=HP.UNITS.find(u=>HP.U[u.n]&&HP.U[u.n].listening&&HP.U[u.n].listening.includes(L));
  return `<div class="stack">
  <div class="card"><a class="small back" href="#/${HP.id}/nghe/${un?un.n:''}">← Unit ${un?un.n:''}</a>
    <h2 class="en" style="margin:6px 0 0">${esc(L.t)}</h2><div class="muted vi">${esc(L.vi||'')}</div>
    <div class="small muted" style="margin-top:10px">Tốc độ đọc:</div>
    <div class="row" id="ng-sp" style="margin-top:6px">${nn1NgheSpHtml()}</div>
    <p class="small muted" style="margin:10px 0 0">Hai người nói: <b>${esc(L.who[0])}</b> và <b>${esc(L.who[1])}</b>. Giọng máy có thể khác nhau tùy thiết bị.</p></div>
  <div class="card"><div class="row" id="ng-prog">${nn1NgheProgHtml(id)}</div><div id="ng-panel" style="margin-top:14px">${nn1NghePanelHtml(id)}</div></div>
  <div id="ng-script">${nn1NgheScriptHtml(id)}</div>
  </div>${quizCard()}`;
}

const nn1NgheSpHtml = ()=>NGHE_SPEEDS.map(([v,t])=>`<button class="btn sm ${v===nn1NgheSp()?'pri':'ghost'}" data-act="nn1-nghe-sp" data-v="${v}" aria-pressed="${v===nn1NgheSp()}">${t} ${v}x</button>`).join('');
const NGHE_STEPS = [['Ý chính','Nghe ý chính'],['Chi tiết','Nghe chi tiết'],['Chính tả','Chép chính tả']];
const nn1NgheProgHtml = id=>NGHE_STEPS.map(([s],i)=>{
  const lv=nn1NgheLv(id), open=lv>=i, on=NGHE.tab===i+1;
  return `<button class="btn sm ${on?'pri':'ghost'}" data-act="nn1-nghe-tab" data-t="${i+1}" ${open?'':'disabled'} aria-pressed="${on}" aria-label="Lượt ${i+1}: ${s}${open?'':' (chưa mở)'}">${lv>i?'✓ ':''}Lượt ${i+1}: ${s}${open?'':' 🔒'}</button>`}).join('');

// Nội dung lượt đang chọn.
function nn1NghePanelHtml(id){
  const L=nn1NgheFind(id), t=NGHE.tab, lv=nn1NgheLv(id);
  if(t===3) return nn1NgheDictHtml(L);
  const list=t===1?L.gist:L.detail;
  const play=`<div class="row"><button class="btn pri" id="ng-play" data-act="nn1-nghe-play">▶ Phát cả bài</button><button class="btn" data-act="nn1-nghe-quiz" data-k="${t}">Làm ${list.length} câu hỏi</button></div>`;
  return `<b>${NGHE_STEPS[t-1][1]}${lv>=t?' · đã xong ✓':''}</b>
  <p class="small muted" style="margin:6px 0 12px">${t===1?'Nghe cả hội thoại, chưa cần hiểu từng từ. Chỉ cần nắm: ai đang nói chuyện, về chuyện gì. Có thể nghe 2–3 lần trước khi trả lời. Script sẽ mở sau lượt này.':'Nghe lại và chú ý chi tiết: con số, thời gian, lời khuyên, thứ tự việc xảy ra. Có thể bật script bên dưới để đối chiếu.'}</p>${play}`;
}

// Script (en + vi), chỉ hiện từ lượt 1 trở đi.
function nn1NgheScriptHtml(id){
  const L=nn1NgheFind(id);
  if(nn1NgheLv(id)<1) return `<div class="soft small muted">🔒 Script sẽ mở sau khi bạn xong lượt 1 (nghe ý chính). Hãy thử nghe trước khi đọc.</div>`;
  return `<div class="card"><div class="row between"><h3>Script</h3><button class="btn sm ghost" data-act="nn1-nghe-script">${NGHE.hide?'Hiện script':'Ẩn script'}</button></div>
  ${NGHE.hide?`<p class="small muted" style="margin:8px 0 0">Script đang ẩn: thử nghe không nhìn chữ.</p>`:`<div style="margin-top:8px">${L.lines.map(([w,en,vi],i)=>`<div class="ng-ln" id="ng-ln-${i}" style="display:flex;gap:8px;align-items:flex-start;padding:8px;border-radius:12px">
    <button class="say" data-act="nn1-nghe-line" data-i="${i}" aria-label="Nghe câu ${i+1}">${ICON.sound}</button>
    <div style="flex:1;min-width:0"><div class="small muted">${esc(L.who[w?1:0])}</div><div class="en">${esc(en)}</div><div class="vi small muted">${esc(vi)}</div></div></div>`).join('')}</div>`}</div>`;
}

// Cập nhật tại chỗ (không render lại cả trang để khỏi mất bộ câu hỏi hay chữ đang gõ).
function nn1NgheRefresh(){
  const id=NGHE.id; if(!id||!document.getElementById('ng-prog')) return;
  $('#ng-prog').innerHTML=nn1NgheProgHtml(id);
  $('#ng-script').innerHTML=nn1NgheScriptHtml(id);
  const p=$('#ng-panel'); if(p&&NGHE.tab<3) p.innerHTML=nn1NghePanelHtml(id);
}

ACT['nn1-nghe-sp'] = el=>{nn1().sp=+el.dataset.v; save(); $('#ng-sp').innerHTML=nn1NgheSpHtml()};
ACT['nn1-nghe-tab'] = el=>{
  nn1NgheStop(); NGHE.tab=+el.dataset.t;
  $('#ng-prog').innerHTML=nn1NgheProgHtml(NGHE.id); $('#ng-panel').innerHTML=nn1NghePanelHtml(NGHE.id);
};
// Nút "Bài tiếp" ở kết quả lượt 1, 2: cất bộ câu hỏi rồi mở lượt kế trong cùng trang.
ACT['nn1-nghe-tiep'] = el=>{
  Q=null; $('#quizCard').classList.add('hide'); ACT['nn1-nghe-tab'](el);
  $('#ng-prog').scrollIntoView({behavior:'smooth',block:'center'}); $('#ng-prog .pri').focus({preventScroll:true});
};
ACT['nn1-nghe-play'] = ()=>{
  if(NGHE.playing){nn1NgheStop(); return}
  const L=nn1NgheFind(NGHE.id); nn1NgheSeq(L,0,L.lines.length-1,nn1NgheSp(),true);
};
// Nghe lại một câu: data-r = tốc độ riêng (0.6 cho nút 🐢), không có thì dùng tốc độ đã chọn.
ACT['nn1-nghe-line'] = el=>{const L=nn1NgheFind(NGHE.id), i=+el.dataset.i; nn1NgheSeq(L,i,i,+el.dataset.r||nn1NgheSp(),false)};
ACT['nn1-nghe-script'] = ()=>{NGHE.hide=!NGHE.hide; $('#ng-script').innerHTML=nn1NgheScriptHtml(NGHE.id)};
// Câu hỏi ý chính (k=1) / chi tiết (k=2): xong thì ghi lượt và mở script / lượt kế.
ACT['nn1-nghe-quiz'] = el=>{
  const k=+el.dataset.k, id=NGHE.id, L=nn1NgheFind(id);
  nn1NgheStop();
  launch(()=>({title:(k===1?'Ý chính: ':'Chi tiết: ')+L.t, tiep:()=>`data-act="nn1-nghe-tiep" data-t="${k+1}"`, items:(k===1?L.gist:L.detail).map(nn1Item),
    onAnswer:(it,ok)=>stat('listening',ok),
    onDone:()=>{nn1Best('l',id,k); if(NGHE.id===id) nn1NgheRefresh()}}));
};

// ---- lượt 3: chép chính tả ----
// Tách từ để so: ’ thành ', bỏ dấu câu, không phân biệt hoa thường.
// Gạch nối tách thành hai từ (first-year = first year); okay = OK.
const nn1NgheKey = w=>{const k=w.replace(/[’‘`´]/g,"'").toLowerCase().replace(/[^a-z0-9']/g,'').replace(/^'+|'+$/g,''); return k==='okay'?'ok':k};
function nn1NgheDiff(expected,typed){
  const E=expected.split(/[\s\-–]+/).map(w=>[w,nn1NgheKey(w)]).filter(x=>x[1]);
  const T=typed.split(/[\s\-–]+/).map(w=>[w,nn1NgheKey(w)]).filter(x=>x[1]);
  const n=E.length, m=T.length, d=Array.from({length:n+1},()=>new Array(m+1).fill(0));
  for(let i=n-1;i>=0;i--) for(let j=m-1;j>=0;j--) d[i][j]=E[i][1]===T[j][1]?d[i+1][j+1]+1:Math.max(d[i+1][j],d[i][j+1]);
  const out=[]; let i=0,j=0;
  while(i<n||j<m){
    if(i<n&&j<m&&E[i][1]===T[j][1]){out.push(['ok',E[i][0]]); i++; j++}
    else if(i<n&&(j>=m||d[i+1][j]>=d[i][j+1])){out.push(['miss',E[i][0]]); i++}
    else {out.push(['extra',T[j][0]]); j++}
  }
  return out;
}
function nn1NgheResultHtml(ops,line){
  const bad=ops.filter(o=>o[0]!=='ok').length;
  return `<div class="fb ${bad?'no':'ok'}" style="margin-top:8px;padding:10px 12px"><b>${bad?'✗ Chưa đúng hết.':'✓ Chính xác!'}</b>
  <div class="en" style="margin-top:6px;line-height:1.9">${ops.map(([k,w])=>k==='ok'?`<span style="color:var(--ok)">${esc(w)}</span>`:k==='miss'?`<u style="color:var(--bad);font-weight:700" title="Thiếu hoặc sai từ này">${esc(w)}</u>`:`<s style="color:var(--bad);opacity:.75" title="Từ thừa hoặc nghe nhầm">${esc(w)}</s>`).join(' ')}</div>
  ${bad?`<div class="small" style="margin-top:6px">Gạch chân đỏ: từ đúng bị thiếu hoặc nghe nhầm. Gạch ngang: từ bạn gõ nhưng không có.</div>`:''}
  <div class="vi small" style="margin-top:6px;color:var(--tx2)">${esc(line[2])}</div></div>`;
}
function nn1NgheDictHtml(L){
  const D=NGHE.dict||(NGHE.dict={seen:{},val:{},res:{},done:0}), lv=nn1NgheLv(L.id);
  const rows=L.lines.map(([w,en,vi],i)=>`<div style="padding:10px 0;border-top:1px dashed var(--line)">
    <div class="row" style="flex-wrap:nowrap;align-items:center"><b style="min-width:22px">${i+1}</b>
      <button class="say" data-act="nn1-nghe-line" data-i="${i}" aria-label="Nghe câu ${i+1}">${ICON.sound}</button>
      <button class="btn sm ghost" data-act="nn1-nghe-line" data-i="${i}" data-r="0.6">🐢 Chậm</button>
      <span class="small muted">${esc(L.who[w?1:0])}</span></div>
    <div class="row" style="flex-wrap:nowrap;margin-top:8px"><input type="text" id="ng-in-${i}" class="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Gõ câu bạn nghe được" value="${esc(D.val[i]||'')}"><button class="btn sm pri" data-act="nn1-nghe-check" data-i="${i}">Kiểm tra</button></div>
    <div id="ng-rs-${i}" role="status">${D.res[i]||''}</div></div>`).join('');
  return `<b>Chép chính tả từng câu${lv>=3?' · đã xong ✓':''}</b>
  <p class="small muted" style="margin:6px 0 4px">Bấm loa để nghe (tốc độ đang chọn), bấm 🐢 để nghe chậm, gõ lại câu rồi Kiểm tra. Không cần dấu câu hay chữ hoa. Câu sai sẽ vào sổ lỗi (một lần mỗi câu). Xong mọi câu là xong lượt 3.</p>
  <div class="small" id="ng-dprog" style="margin-bottom:4px">Đã kiểm tra ${D.done}/${L.lines.length} câu</div>${rows}
  <div class="row" style="margin-top:12px"><button class="btn sm ghost" data-act="nn1-nghe-redo">Làm lại lượt 3</button></div>`;
}
ACT['nn1-nghe-check'] = el=>{
  const L=nn1NgheFind(NGHE.id), i=+el.dataset.i, D=NGHE.dict, inp=document.getElementById('ng-in-'+i);
  if(!D||!inp) return;
  const typed=inp.value.trim();
  if(!typed){toast('Hãy gõ câu bạn nghe được trước.'); inp.focus(); return}
  const line=L.lines[i], ops=nn1NgheDiff(line[1],typed), ok=ops.every(o=>o[0]==='ok');
  D.val[i]=typed; D.res[i]=nn1NgheResultHtml(ops,line);
  document.getElementById('ng-rs-'+i).innerHTML=D.res[i];
  if(!D.seen[i]){   // chỉ tính một lần mỗi câu mỗi lượt
    D.seen[i]=true; D.done++;
    stat('listening',ok);
    if(!ok) addMistake('vocab',typed,line[1],'Chép chính tả: '+L.t,line[1]);
    document.getElementById('ng-dprog').textContent='Đã kiểm tra '+D.done+'/'+L.lines.length+' câu';
    if(D.done>=L.lines.length){nn1Best('l',L.id,3); nn1NgheRefresh(); toast('Xong lượt 3 🎉')}
  }
};
ACT['nn1-nghe-redo'] = ()=>{NGHE.dict=null; nn1NgheStop(); $('#ng-panel').innerHTML=nn1NghePanelHtml(NGHE.id)};
// Enter trong ô gõ = Kiểm tra.
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||!e.target.id||!e.target.id.startsWith('ng-in-')) return;
  const b=document.querySelector('[data-act="nn1-nghe-check"][data-i="'+e.target.id.slice(6)+'"]'); if(b) ACT['nn1-nghe-check'](b);
});

/* =====================================================================
   PHÁT ÂM THEO UNIT (tab "Theo Unit (Anh 1)"… của trang Phát âm: #/pron/nn1, #/pron/nn1/<n>)
   ===================================================================== */
const nn1PronOf = n=>(HP.U[n]&&HP.U[n].pron)||null;
// Phần trong ngoặc (tình huống tiếng Việt, vd 'Did you? (bạn ngạc nhiên)') chỉ để hiện, máy không đọc.
const nn1PronSay = t=>String(t).replace(/\s*\([^)]*\)/g,'').trim();
// Mỗi học phần có nội dung: một tab "Theo Unit" trong trang Phát âm.
function nn1PronPage(a){
  const n=+a[0];
  if(!HP.UNITS.some(u=>u.n===n)) return `<div class="stack">
  <div class="card"><h3>Phát âm theo Unit</h3><p class="small muted" style="margin:6px 0 0">Mỗi Unit có một bài phát âm riêng, gắn với nội dung học: quy tắc ngắn, từ/câu mẫu để nghe, rồi bài luyện có giải thích.</p></div>
  <div class="card">${HP.UNITS.map(u=>{const p=nn1PronOf(u.n);
    return p?`<a class="task" href="#/pron/${HP.id}/${u.n}"><span class="ck">${u.n}</span><span style="flex:1;min-width:0"><b class="tt">Unit ${u.n}: ${esc(p.t||u.pron)}</b><br><span class="small muted">${p.items.length} câu luyện</span></span></a>`
      :`<div class="task"><span class="ck">${u.n}</span><span style="flex:1;min-width:0"><b class="tt">Unit ${u.n}: ${esc(u.pron||'')}</b><br><span class="small muted">Đang soạn</span></span></div>`}).join('')}</div></div>`;
  const u=HP.UNITS.find(x=>x.n===n), p=nn1PronOf(n);
  if(!p) return `<div class="stack"><a class="small back" href="#/pron/${HP.id}">← Các Unit</a>${nn1Soon('Phát âm Unit '+n)}</div>`;
  const intonation=p.items.some(it=>it[1].some(o=>/[↗↘]/.test(o)));
  return `<div class="stack">
  <div class="card"><a class="small back" href="#/pron/${HP.id}">← Các Unit</a><h2 style="margin:6px 0 0">Unit ${n}: ${esc(p.t)}</h2></div>
  <div class="card"><h3>Quy tắc</h3><ul style="margin:8px 0 0;padding-left:20px">${p.rule.map(r=>`<li style="margin-bottom:6px">${esc(r)}</li>`).join('')}</ul></div>
  <div class="card"><h3>Nghe mẫu</h3><p class="small muted" style="margin:4px 0 8px">Bấm loa để nghe, nhắc lại to.</p>
    ${p.items.map(it=>`<div class="row" style="flex-wrap:nowrap;padding:6px 0;border-top:1px dashed var(--line)">${sayBtn(nn1PronSay(it[0]))}${sayBtn(nn1PronSay(it[0]),0.6)}<span class="${lopEn(it[0])}" style="flex:1;min-width:0">${esc(it[0])}</span><span class="small muted">${esc(it[1][it[2]])}</span></div>`).join('')}</div>
  <div class="card"><h3>Bài luyện (${p.items.length} câu)</h3>
    ${intonation?`<div class="soft small" style="margin:8px 0">Giọng máy chỉ để tham khảo, có thể không thể hiện rõ ngữ điệu. Hãy dựa vào quy tắc ở trên để chọn.</div>`:''}
    <p class="small muted" style="margin:4px 0 10px">${esc(p.ask)}</p><button class="btn pri" data-act="nn1-pron-quiz" data-n="${n}">▶ Bắt đầu</button></div>
  <div class="row"><a class="btn ghost" href="#/${HP.id}/nghe/${n}">Nghe hội thoại Unit ${n}</a><a class="btn ghost" href="#/${HP.id}">Về Ôn thi NN</a></div>
  ${nn1UnitEnd(n)}
  </div>${quizCard()}`;
}
NN_HP.filter(h=>h.UNITS).forEach(h=>{PRON[h.id]=a=>{nnChon(h); return nn1PronPage(a)}; PRON_TABS.push([h.id,'Theo Unit ('+h.t+')'])});
ACT['nn1-pron-quiz'] = el=>{
  const n=+el.dataset.n, p=nn1PronOf(n); if(!p) return;
  launch(()=>({title:'Phát âm Unit '+n, tiep:()=>nn1PronOf(n+1)&&`#/pron/${HP.id}/${n+1}`,
    items:shuffle(p.items.slice()).map(([text,opts,ans,ex])=>{
      const order=shuffle(opts.map((_,i)=>i));
      // q hiện cả từ/câu và câu hỏi: bài đếm âm tiết, âm câm cần thấy chữ; bài ngữ điệu cần thấy câu.
      return {q:`<span class="big ${lopEn(text)}">${esc(text)}</span><span class="muted">${esc(p.ask)}</span>`, opts:order.map(i=>esc(opts[i])), ans:order.indexOf(ans),
        say:nn1PronSay(text), auto:true, text, order, right:opts[ans], raw:opts, explain:esc(ex), ex};
    }),
    onAnswer:(it,ok,j)=>{
      stat('pron',ok);
      if(!ok) addMistake('pron', j!=null?it.raw[it.order[j]]:'', it.right, it.text+': '+it.ex, nn1PronSay(it.text));
    },
    onDone:()=>complete('pron')}));
};
