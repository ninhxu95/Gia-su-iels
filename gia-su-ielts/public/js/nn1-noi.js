// Ôn thi NN1 · Nói: tình huống đóng vai theo cặp, câu nối hội thoại, thi nói thử 6 phút.
// Cần nạp sau js/nn1.js (NN1_TAB, nn1(), nn1UnitEnd). Dữ liệu: HP.U[n].speaking, HP.PHRASES, HP.MOCK (data/nnX*.js).
// Đường dẫn (nn1, nn2… theo học phần): #/nn1/noi · #/nn1/noi/<n> (Unit 1–5) · #/nn1/noi/<id> (vd u1-s1) · #/nn1/noi/cau-noi · #/nn1/noi/thu
// iPhone: speak() và micBtn (listen) chỉ chạy được khi gọi TRỰC TIẾP trong lượt bấm, nên mọi lượt máy nói
// đều nằm trong ACT của một nút bấm (Bắt đầu, Lượt tiếp, Nhắc lại…), không bao giờ từ setInterval hay setTimeout.

// ---------- 4 tiêu chí chấm thi nói giữa kỳ: [khóa, tên tiếng Anh, tên tiếng Việt, mô tả mức 3, mô tả mức 5] ----------
const NOI_CRIT = [
  ['gv','Grammar & Vocabulary','Ngữ pháp và từ vựng','Dùng đúng các câu đơn giản, còn lỗi nhưng vẫn hiểu được. Đủ từ để nói chuyện quen thuộc.','Dùng nhiều kiểu câu khá đúng, từ vựng phong phú và hợp ngữ cảnh. Rất ít lỗi.'],
  ['dm','Discourse Management','Triển khai ý','Trả lời dài hơn một cụm ngắn, dùng được từ nối cơ bản (and, but, because). Ý khá rõ.','Nói dài, ý mạch lạc, nối ý tự nhiên, có lý do và ví dụ.'],
  ['pr','Pronunciation','Phát âm','Phần lớn nghe hiểu được. Có lỗi âm hoặc trọng âm nhưng ít gây khó hiểu.','Dễ hiểu gần như mọi lúc. Trọng âm và ngữ điệu khá tự nhiên.'],
  ['ic','Interactive Communication','Tương tác','Giữ được cuộc nói chuyện, ít cần nhắc. Trả lời đúng ý bạn cặp.','Chủ động: hỏi lại bạn cặp, phản hồi, đề nghị, nhường lượt, hỏi lại khi chưa hiểu.'],
];

// ---------- hàm dùng chung ----------
const nn1NoiSits = n=>(HP.U[n]&&HP.U[n].speaking)||[];
function nn1NoiFind(id){
  for(const u of HP.UNITS){const s=nn1NoiSits(u.n).find(x=>x.id===id); if(s) return {s,u}}
  return null;
}
const nn1NoiBack = (href,text)=>`<a class="small back" href="${href}">← ${text}</a>`;
// Một dòng tình huống trong danh sách (có dấu đã luyện).
function nn1NoiRow(s){
  const done=nn1().s[s.id];
  return `<div class="row between" style="padding:10px 0;border-top:1px solid var(--line);align-items:flex-start">
    <div style="flex:1;min-width:0"><b>${esc(s.t)}</b> ${done?'<span class="tag ok">✓ Đã luyện</span>':''}<div class="small muted vi" style="margin-top:2px">${esc(s.vi)}</div></div>
    <a class="btn sm" href="#/${HP.id}/noi/${esc(s.id)}">Luyện</a></div>`;
}
// Câu mẫu mức 3 và mức 5 của một lượt, có nút nghe.
const nn1NoiMau = (m3,m5)=>[['Mức 3',m3],['Mức 5',m5]].map(([l,x])=>`<div class="soft" style="margin-top:12px"><div class="row between"><b>${l}</b><span class="row" style="gap:6px">${sayBtn(x)}${slowBtn(x)}</span></div><div class="en" style="margin-top:6px">${esc(x)}</div></div>`).join('');
// Bỏ dấu nháy kép trong chữ người học trước khi đưa vào lời nhắc gửi gia sư AI.
const nn1NoiQ = t=>String(t).replace(/"/g,'\'').replace(/\s+/g,' ').trim();

// ---------- bộ định tuyến của tab Nói ----------
NN1_TAB.noi = a=>{
  const k=a[0]||'';
  if(k==='cau-noi') return nn1NoiPhrases();
  if(k==='thu') return nn1NoiThu();
  if(nn1UnitArg([k])) return nn1NoiUnit(+k);
  const f=k&&nn1NoiFind(k);
  if(f) return nn1NoiSit(f.s,f.u);
  return nn1NoiHome();
};

// ---------- tổng quan ----------
function nn1NoiHome(){
  return `<div class="stack">
  <div class="card hero"><h2>Thi nói giữa kỳ</h2>
    <p class="muted" style="margin:6px 0 12px">Thi theo cặp, <b>6 phút</b>, tình huống giao tiếp thường ngày. Giám khảo chấm 4 tiêu chí, mỗi tiêu chí 0–5 điểm. Mục tiêu thực tế: đạt <b>mức 3</b> ở cả 4 tiêu chí.</p>
    <div class="row"><a class="btn pri" href="#/${HP.id}/noi/thu">${nn1NoiDo()?'⏸ Thi tiếp bài đang dở':'🗣️ Thi nói thử 6 phút'}</a><a class="btn" href="#/${HP.id}/noi/cau-noi">Câu nối hội thoại</a></div>
  </div>
  <div class="card"><h3>4 tiêu chí chấm</h3>
    <p class="small muted" style="margin:4px 0 8px">Mức 3 là mức "ổn" bạn nên chạm tới. Mức 5 là mức cao nhất.</p>
    <table class="t"><tr><th>Tiêu chí</th><th>Mức 3</th><th>Mức 5</th></tr>
    ${NOI_CRIT.map(c=>`<tr><td><b class="en">${c[1]}</b><div class="small muted vi">${c[2]}</div></td><td class="small">${c[3]}</td><td class="small">${c[4]}</td></tr>`).join('')}</table>
  </div>
  <div class="card"><h3>Tình huống đóng vai theo Unit</h3>
    <p class="small muted" style="margin:4px 0 6px">Máy đóng vai bạn cùng lớp, bạn trả lời bằng cách nói hoặc gõ. Mỗi lượt có mẫu mức 3 và mức 5 để so sánh.</p>
    ${HP.UNITS.map(u=>{const l=nn1NoiSits(u.n); return `<div style="margin-top:12px"><div class="row between"><b>Unit ${u.n} · ${esc(u.t)}</b>${l.length?`<a class="small" href="#/${HP.id}/noi/${u.n}">Mở riêng Unit ${u.n}</a>`:''}</div>
      ${l.length?l.map(nn1NoiRow).join(''):'<div class="small muted" style="padding:8px 0">Đang soạn.</div>'}</div>`}).join('')}
  </div></div>`;
}

// ---------- một Unit ----------
function nn1NoiUnit(n){
  const u=HP.UNITS.find(x=>x.n===n), l=nn1NoiSits(n);
  return `<div class="stack">${nn1NoiBack(`#/${HP.id}/noi`,'Tất cả tình huống')}
  <div class="card"><h3>Unit ${n} · ${esc(u.t)} <span class="muted vi">(${esc(u.vi)})</span></h3>
    ${l.length?l.map(nn1NoiRow).join(''):'<p class="small muted" style="margin:8px 0 0">Tình huống Unit này đang soạn.</p>'}</div>
  ${nn1UnitEnd(n)}</div>`;
}

// ---------- câu nối hội thoại ----------
function nn1NoiPhrases(){
  const groups=[]; HP.PHRASES.forEach(([g,en,vi])=>{let x=groups.find(y=>y[0]===g); if(!x) groups.push(x=[g,[]]); x[1].push([en,vi])});
  return `<div class="stack">${nn1NoiBack(`#/${HP.id}/noi`,'Tab Nói')}
  <div class="card"><h3>Câu nối hội thoại</h3><p class="small muted" style="margin:4px 0 0">Học thuộc vài câu mỗi nhóm. Dùng chúng khi thi để giữ cuộc nói chuyện và không bị đứng hình.</p></div>
  ${groups.map(([g,l])=>`<div class="card"><h3>${esc(g)}</h3>${l.map(([en,vi])=>`<div class="row" style="padding:8px 0;border-top:1px solid var(--line);align-items:flex-start;flex-wrap:nowrap">
    ${sayBtn(en)}<div style="flex:1;min-width:0"><div class="en"><b>${esc(en)}</b></div><div class="small muted vi">${esc(vi)}</div></div></div>`).join('')}</div>`).join('')}
  </div>`;
}

// ---------- luyện một tình huống đóng vai ----------
// Trạng thái chỉ trong bộ nhớ: go = đã bấm Bắt đầu; i = lượt hiện tại; rev = đang hiện mẫu; ans[i] = câu trả lời đã nói/gõ.
const NOI_ST = {id:'', go:false, i:0, rev:false, ans:[]};
function nn1NoiSit(s,u){
  if(NOI_ST.id!==s.id) Object.assign(NOI_ST,{id:s.id,go:false,i:0,rev:false,ans:[]});
  const T=s.turns, st=NOI_ST;
  const head=`${nn1NoiBack(`#/${HP.id}/noi/`+u.n,'Unit '+u.n+' · '+esc(u.t))}
    <div class="card"><h3>${esc(s.t)}</h3><p class="muted vi" style="margin:6px 0 10px">${esc(s.vi)}</p>
    <div class="small"><span class="tag">Máy</span> ${esc(s.a)} &nbsp; <span class="tag gold">Bạn</span> ${esc(s.b)}</div></div>`;
  if(!st.go) return `<div class="stack">${head}
    <div class="soft"><b>Cách luyện</b><ol class="small" style="margin:6px 0 10px;padding-left:20px"><li>Máy nói một câu. Nghe, rồi trả lời bằng micro (bấm lại để dừng) hoặc gõ vào ô.</li><li>Bấm "Xem mẫu" để so với câu mức 3 và mức 5, nghe và đọc theo.</li><li>Bấm "Lượt tiếp" để sang lượt sau. Xong ${T.length} lượt là tính một lần luyện.</li></ol>
    <button class="btn pri" data-act="nn1-noi-go">▶ Bắt đầu (máy nói trước)</button></div></div>`;
  const done=st.i>=T.length;
  const hist=T.slice(0,done?T.length:st.i).map((t,j)=>`<div style="padding:8px 0;border-top:1px solid var(--line)">
    <div class="row" style="flex-wrap:nowrap;align-items:flex-start">${sayBtn(t[0])}<div class="en" style="flex:1;min-width:0"><span class="small muted">${esc(s.a)}:</span> ${esc(t[0])}</div></div>
    <div class="en" style="margin:4px 0 0 46px"><span class="small muted">Bạn:</span> ${st.ans[j]?esc(st.ans[j]):'<span class="muted">(chưa trả lời)</span>'}</div></div>`).join('');
  if(done) return `<div class="stack">${head}
    <div class="card"><div class="fb ok">✓ Xong tình huống! Đã tính một lần luyện nói.</div><h3 style="margin-top:12px">Hội thoại của bạn</h3>${hist}
      <p class="small muted" style="margin:12px 0 0">💡 ${esc(s.tip||'')}</p>
      <div class="row" style="margin-top:12px"><button class="btn pri" data-act="nn1-noi-again">Luyện lại</button><a class="btn ghost" href="#/${HP.id}/noi/${u.n}">Tình huống khác</a></div></div>
    ${nn1UnitEnd(u.n)}</div>`;
  const t=T[st.i];
  later(()=>{const el=$('#noi-sa'); if(el) el.oninput=()=>{st.ans[st.i]=el.value}});
  return `<div class="stack">${head}
  ${hist?`<div class="card"><div class="small muted">Hội thoại đến giờ</div>${hist}</div>`:''}
  <div class="card"><div class="row between"><span class="tag">Lượt ${st.i+1}/${T.length}</span><span class="small muted">${esc(s.a)} nói</span></div>
    <div class="row" style="margin-top:10px;flex-wrap:nowrap;align-items:flex-start">${sayBtn(t[0])}<div style="flex:1;min-width:0"><div class="en" style="font-size:19px"><b>${esc(t[0])}</b></div><div class="muted vi">${esc(t[1])}</div></div></div>
    <div class="row" style="margin-top:8px">${slowBtn(t[0])}</div>
    <div class="soft" style="margin-top:12px"><b>Gợi ý lượt bạn:</b> ${esc(t[2])}</div>
    <div class="field" style="margin-top:12px"><label for="noi-sa">Câu trả lời của bạn (nói hoặc gõ)</label><textarea id="noi-sa" placeholder="Bấm Nói rồi trả lời bằng tiếng Anh, hoặc gõ vào đây…" autocapitalize="sentences">${esc(st.ans[st.i]||'')}</textarea></div>
    <div class="row" style="margin-top:10px">${micBtn('noi-sa')}<button class="btn ghost" data-act="nn1-noi-rev">${st.rev?'Ẩn mẫu':'Xem mẫu mức 3 / mức 5'}</button><button class="btn ghost" data-act="nn1-noi-ai">Nhờ gia sư AI nhận xét</button></div>
    <div id="noi-sai" class="aibox" role="status"></div>
    ${st.rev?nn1NoiMau(t[3],t[4]):''}
    <div class="row" style="margin-top:16px"><button class="btn pri" data-act="nn1-noi-next">${st.i+1<T.length?'Lượt tiếp →':'Xong tình huống ✓'}</button></div>
  </div></div>`;
}
// Bắt đầu: máy nói câu đầu ngay trong lượt bấm (iPhone).
ACT['nn1-noi-go'] = ()=>{
  const f=nn1NoiFind(NOI_ST.id); if(!f) return;
  Object.assign(NOI_ST,{go:true,i:0,rev:false,ans:[]});
  speak(f.s.turns[0][0]); render();
};
ACT['nn1-noi-again'] = ()=>{Object.assign(NOI_ST,{go:false,i:0,rev:false,ans:[]}); render()};
ACT['nn1-noi-rev'] = ()=>{const el=$('#noi-sa'); if(el) NOI_ST.ans[NOI_ST.i]=el.value; NOI_ST.rev=!NOI_ST.rev; render()};
// Micro đang nghe (MIC của loi.js) mà chuyển lượt thì câu máy nói tiếp sẽ cắt micro và mất câu vừa nói:
// nhắc người học bấm lại nút Nói để dừng trước.
function nn1NoiMicBusy(){if(typeof MIC!=='undefined'&&MIC){toast('Micro đang nghe. Bấm lại nút Nói để dừng, rồi chuyển lượt.'); return true} return false}
ACT['nn1-noi-next'] = ()=>{
  if(nn1NoiMicBusy()) return;
  const f=nn1NoiFind(NOI_ST.id), st=NOI_ST; if(!f) return;
  const el=$('#noi-sa'); if(el) st.ans[st.i]=el.value;
  const T=f.s.turns;
  st.i++; st.rev=false;
  if(st.i<T.length) speak(T[st.i][0]);          // gọi trực tiếp trong lượt bấm để iPhone phát được tiếng
  else{
    const N=nn1(); N.s[f.s.id]=1; save();
    stat('speaking',true); toast('Xong tình huống! Giỏi lắm 🎉');
  }
  render();
};
// Nhờ gia sư AI nhận xét câu trả lời của lượt hiện tại (chỉ gọi khi người học bấm).
ACT['nn1-noi-ai'] = ()=>{
  const f=nn1NoiFind(NOI_ST.id), st=NOI_ST; if(!f) return;
  const ans=nn1NoiQ($('#noi-sa').value); st.ans[st.i]=$('#noi-sa').value;
  if(!ans) return toast('Bạn hãy nói hoặc gõ câu trả lời trước nhé.');
  if(ans.length>500) return toast('Câu trả lời hơi dài, tối đa 500 ký tự.');
  const t=f.s.turns[st.i];
  runAI($('#noi-sai'),
`${tutor()}
Học viên Việt Nam luyện thi nói tiếng Anh trình độ A2–B1, theo cặp. Tình huống: ${nn1NoiQ(f.s.vi)} Học viên đóng vai: ${nn1NoiQ(f.s.b)}.
Bạn cùng lớp nói: "${nn1NoiQ(t[0])}"
Học viên trả lời (do nhận dạng giọng nói hoặc tự gõ, hãy bỏ qua lỗi viết hoa và dấu câu): "${ans}"
Hãy nhận xét như giám khảo thân thiện: câu trả lời có đúng ý, đủ dài (hơn một cụm ngắn), có từ nối, ngữ pháp đơn giản có đúng không. Sửa lỗi ngữ pháp và từ vựng, giữ nguyên ý học viên.
Trả về JSON: {"ok":true hoặc false,"feedback":"nhận xét tiếng Việt 1–2 câu","corrected":"câu đã sửa","errors":[{"wrong":"đoạn sai chép nguyên văn","right":"đoạn đúng","type":"grammar|vocab","explain":"giải thích tiếng Việt ngắn"}],"better":"một câu trả lời tự nhiên hơn, đơn giản, trình độ B1"}`,
  (d,box)=>{
    const errs=Array.isArray(d.errors)?d.errors:[];
    box.innerHTML=`<div class="fb ${d.ok?'ok':'no'}">${d.ok?'✓ Trả lời tốt!':'Có vài chỗ nên sửa:'} ${esc(d.feedback||'')}</div>
    ${d.corrected?`<dl class="kv"><dt>Câu đã sửa</dt><dd><b class="en">${esc(d.corrected)}</b> ${sayBtn(d.corrected)}</dd></dl>`:''}
    ${errs.map(e=>dongLoi(e)).join('')}
    ${d.better?`<dl class="kv"><dt>Cách nói hay hơn</dt><dd><span class="en">${esc(d.better)}</span> ${sayBtn(d.better)}</dd></dl>`:''}`;
    errs.forEach(e=>addMistake(e.type==='grammar'?'gram':'vocab',e.wrong||'',e.right||'',e.explain||'',e.right));
  });
};

// =====================================================================
// THI NÓI THỬ 6 PHÚT
// Máy đóng vai giám khảo (g) và bạn cặp (b) theo NN1_MOCK[k]; người học nói (micro, nối nhiều lần) hoặc gõ.
// Trạng thái ở NOI_EX; bài đang dở lưu tạm vào sessionStorage (NOI_KEY) để tải lại trang vẫn thi tiếp được, không nằm trong giaSuIELTS.v1. Điểm tự chấm đủ 4 tiêu chí thì lưu trung bình vào nn1().s.thu.
// phase: start → run ⇄ pause (rời trang giữa chừng) → done.
// Hẹn giờ: setInterval 1 giây chỉ cập nhật đồng hồ; rời trang (hashchange hoặc không còn đúng route) thì dọn hẹn giờ và tạm dừng bài.
// =====================================================================
const NOI_TIME = 360;   // giây
const NOI_EX = {phase:'start', left:0, k:0, turns:[], idx:0, log:[], ask:0, end:0, timer:0, over:false, hide:false, sc:[null,null,null,null]};
const NOI_WHO = {g:'Giám khảo', b:'Bạn cặp'};
// Máy nói một lượt: giám khảo giọng thấp hơn, bạn cặp giọng cao hơn một chút. Chỉ gọi trong lượt bấm.
const nn1NoiSay = (who,text,rate)=>speak(text,{pitch:who==='b'?1.15:0.95,rate});
const nn1NoiOnThu = ()=>route.p===HP.id&&route.a[0]==='noi'&&route.a[1]==='thu';

// Lưu tạm bài đang dở (mỗi giây theo đồng hồ, khi gõ/nói xong một câu, khi tạm dừng); nộp bài hay kết thúc sớm thì xóa (nn1NoiFinish).
const NOI_KEY = 'giaSu.thiNoi';
function nn1NoiLuu(){
  const {phase,k,turns,idx,log,ask,buf,over,hide,end}=NOI_EX; if(phase!=='run'&&phase!=='pause') return;
  const left=phase==='run'?end-Date.now():NOI_EX.left;
  try{sessionStorage.setItem(NOI_KEY,JSON.stringify({hp:HP.id,k,turns,idx,log,ask,buf,over,hide,left}))}catch(e){} // bị chặn hoặc đầy: vẫn còn bản trong bộ nhớ
}
// Có bài đang dở không. Vừa tải lại trang hoặc đổi học phần thì lấy lại từ bản lưu tạm.
function nn1NoiDo(){
  if(NOI_EX.phase==='start') try{
    const {hp,...b}=JSON.parse(sessionStorage.getItem(NOI_KEY))||{};
    if(hp===HP.id&&HP.MOCK[b.k]&&b.turns[b.idx]) Object.assign(NOI_EX,b,{phase:'pause'});
  }catch(e){}
  return NOI_EX.phase==='pause';
}
function nn1NoiDung(){if(NOI_EX.phase==='run'){NOI_EX.left=NOI_EX.end-Date.now(); NOI_EX.phase='pause'; nn1NoiLuu()}}
const nn1NoiPhut = s=>{s=Math.max(0,s); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
// Dọn hẹn giờ và tiếng đang đọc. Đang thi dở mà rời trang thì dừng micro, dừng đồng hồ và giữ bài để "Thi tiếp".
function nn1NoiStop(leave){
  clearInterval(NOI_EX.timer); NOI_EX.timer=0;
  removeEventListener('hashchange',nn1NoiLeave);
  if(leave){if(TTS) speechSynthesis.cancel(); if(NOI_EX.phase==='run'&&MIC) MIC.stop(); nn1NoiDung()}
}
function nn1NoiLeave(){if(!nn1NoiOnThu()) nn1NoiStop(true)}
function nn1NoiTick(){
  if(!nn1NoiOnThu()||NOI_EX.phase!=='run'||!$('#noi-clock')) return nn1NoiStop(!nn1NoiOnThu());
  const left=Math.round((NOI_EX.end-Date.now())/1000);
  nn1NoiClock(left);
  if(left<=0&&!NOI_EX.over){NOI_EX.over=true; toast('Hết 6 phút. Bạn nói nốt lượt này rồi bấm Kết thúc nhé.',4500)}
  nn1NoiLuu();
}
function nn1NoiClock(left){
  const el=$('#noi-clock'); if(!el) return;
  el.textContent=nn1NoiPhut(left);
  el.style.color=left<=60?'var(--bad)':'';
}

function nn1NoiThu(){
  if(!NOI_EX.timer) nn1NoiDung(); // đồng hồ đã dừng mà bài chưa xong: coi như tạm dừng
  return `<div class="stack">${nn1NoiBack(`#/${HP.id}/noi`,'Tab Nói')}<div id="noi-thu">${nn1NoiThuHtml()}</div></div>`;
}
function nn1NoiThuHtml(){
  const E=NOI_EX;
  if(E.phase==='run') return nn1NoiRunHtml();
  if(E.phase==='done') return nn1NoiDoneHtml();
  const dangDo=nn1NoiDo();
  return `${dangDo?`<div class="card"><h3>Bài thi đang dở</h3>
    <p class="small muted" style="margin:4px 0 10px">${esc(HP.MOCK[E.k].t)} · lượt ${E.idx+1}/${E.turns.length} · còn ${nn1NoiPhut(Math.round(E.left/1000))}. Đồng hồ đã dừng khi bạn rời trang. Bắt đầu lại một kịch bản bên dưới thì bài này bị bỏ.</p>
    <button class="btn pri" data-act="nn1-noi-tiep">▶ Thi tiếp</button></div>`:''}
  <div class="card hero"><h2>Thi nói thử 6 phút</h2>
    <p class="muted" style="margin:6px 0 0">Máy đóng vai giám khảo và bạn cặp. Bạn nói, máy ghi lại chữ nghe được. Cuối bài bạn tự chấm 4 tiêu chí, hoặc nhờ gia sư AI chấm.</p></div>
  <div class="soft"><b>Trước khi bắt đầu</b><ul class="small" style="margin:6px 0 0;padding-left:20px">
    <li>Tìm chỗ yên tĩnh, bật tiếng loa, nói to và rõ.</li>
    <li>Mỗi lần bấm <b>Nói</b>, micro nghe tối đa <b>30 giây</b>, bạn cứ nghỉ lấy hơi; im lặng khoảng <b>2,5 giây</b> thì micro tự dừng. Bấm lại để dừng sớm, hoặc bấm nhiều lần để nói tiếp.</li>
    <li>Nghe chưa rõ: bấm <b>Nhắc lại</b>, hoặc <b>Hỏi lại</b> để máy nhắc chậm hơn và ghi vào bài là bạn đã hỏi lại (đây là điểm cộng tương tác).</li>
    <li>Bấm <b>Xong lượt → tiếp</b> để máy nói câu sau. Đồng hồ đếm ngược từ 6:00 khi bấm bắt đầu.</li>
    ${SR?'':'<li>Trình duyệt này chưa có micro nhận giọng: bạn gõ câu trả lời vào ô.</li>'}</ul></div>
  ${HP.MOCK.map((m,k)=>`<div class="card"><div class="row between" style="align-items:flex-start"><div style="flex:1;min-width:0"><b>Kịch bản ${k+1}: ${esc(m.t)}</b><div class="small muted vi" style="margin-top:2px">${esc(m.vi)}</div></div>
    <button class="btn ${dangDo?'ghost':'pri'}" data-act="nn1-noi-start" data-k="${k}">▶ Bắt đầu</button></div></div>`).join('')}`;
}
function nn1NoiPaint(){const el=$('#noi-thu'); if(!el) return; el.innerHTML=nn1NoiThuHtml(); mount.splice(0).forEach(f=>f())}

// Bấm Bắt đầu: máy (giám khảo) nói câu đầu ngay trong lượt bấm.
ACT['nn1-noi-start'] = el=>{
  const E=NOI_EX, m=HP.MOCK[+el.dataset.k]; if(!m) return;
  nn1NoiStop(false);
  E.k=+el.dataset.k; E.idx=0; E.log=[]; E.buf=''; E.ask=0; E.over=false; E.sc=[null,null,null,null];
  E.turns=[]; m.parts.forEach(p=>p.turns.forEach(t=>E.turns.push({part:p.t,who:t[0],en:t[1],vi:t[2],hint:t[3],m3:t[4],m5:t[5]})));
  E.left=NOI_TIME*1000;
  nn1NoiChay();
};
// Chạy đồng hồ từ E.left và cho máy nói lượt hiện tại. Chỉ gọi trong lượt bấm (Bắt đầu, Thi tiếp).
function nn1NoiChay(){
  const E=NOI_EX, t=E.turns[E.idx];
  E.phase='run'; E.end=Date.now()+E.left;
  nn1NoiSay(t.who,t.en);
  E.timer=setInterval(nn1NoiTick,1000); addEventListener('hashchange',nn1NoiLeave);
  nn1NoiPaint(); nn1NoiTick();
}
ACT['nn1-noi-tiep'] = ()=>{if(nn1NoiDo()) nn1NoiChay()};
function nn1NoiRunHtml(){
  const E=NOI_EX, t=E.turns[E.idx], last=E.idx===E.turns.length-1, talk=!!t.hint;
  later(()=>{const ta=$('#noi-ans'); if(ta) ta.oninput=()=>{E.buf=ta.value; nn1NoiLuu()}});
  return `<div class="card" style="text-align:center"><div class="small muted">Thời gian còn lại</div>
    <div id="noi-clock" style="font-size:44px;font-weight:800;font-variant-numeric:tabular-nums">6:00</div>
    <div class="small muted">${esc(t.part)} · lượt ${E.idx+1}/${E.turns.length}</div></div>
  <div class="card"><div class="row between"><span class="tag ${t.who==='b'?'gold':''}">${NOI_WHO[t.who]} nói</span>
    <button class="btn sm ghost" data-act="nn1-noi-hide">${E.hide?'Hiện chữ':'Ẩn chữ'}</button></div>
    <div style="margin-top:10px">${E.hide?'<div class="muted small">Chữ đang ẩn. Nghe thật kỹ rồi trả lời.</div>'
      :`<div class="en" style="font-size:19px"><b>${esc(t.en)}</b></div><div class="muted vi">${esc(t.vi)}</div>`}</div>
    <div class="row" style="margin-top:10px"><button class="btn sm" data-act="nn1-noi-rep">🔁 Nhắc lại</button>
      ${talk?'<button class="btn sm ghost" data-act="nn1-noi-ask">Hỏi lại: Sorry, could you say that again?</button>':''}</div>
    ${talk?`<div class="soft" style="margin-top:12px"><b>Gợi ý:</b> ${esc(t.hint)}</div>
    <div class="field" style="margin-top:12px"><label for="noi-ans">Bạn nói (chữ nghe được sẽ nối vào đây, bạn cũng có thể gõ)</label><textarea id="noi-ans" placeholder="Bấm Nói và trả lời bằng tiếng Anh…" autocapitalize="sentences">${esc(E.buf||'')}</textarea></div>
    <div class="row" style="margin-top:10px">${micBtn('noi-ans',true)}</div>`
    :'<p class="small muted" style="margin:12px 0 0">Lượt này chỉ cần nghe. Bấm tiếp khi sẵn sàng.</p>'}
    <div class="row" style="margin-top:16px"><button class="btn pri" data-act="nn1-noi-next2">${last?'Kết thúc bài thi ✓':talk?'Xong lượt → tiếp':'Tiếp →'}</button>
      ${last?'':'<button class="btn ghost" data-act="nn1-noi-end">Kết thúc sớm</button>'}</div>
  </div>`;
}
ACT['nn1-noi-hide'] = ()=>{const ta=$('#noi-ans'); if(ta) NOI_EX.buf=ta.value; NOI_EX.hide=!NOI_EX.hide; nn1NoiPaint()};
ACT['nn1-noi-rep'] = ()=>{const t=NOI_EX.turns[NOI_EX.idx]; if(t) nn1NoiSay(t.who,t.en)};
// Hỏi lại: đếm số lần (nn1NoiGhi ghi vào bài thi khi xong lượt), rồi máy nhắc lại chậm hơn.
ACT['nn1-noi-ask'] = ()=>{
  const t=NOI_EX.turns[NOI_EX.idx]; if(!t) return;
  NOI_EX.ask++;
  nn1NoiSay(t.who,t.en,0.7);
  toast('Máy nhắc lại chậm hơn. Câu bạn vừa hỏi đã được ghi vào bài.');
};
// Ghi lượt đang thi vào bản ghi theo đúng thứ tự: máy nói → các lần hỏi lại → câu trả lời của người học.
function nn1NoiGhi(){
  const E=NOI_EX, t=E.turns[E.idx], ta=$('#noi-ans');
  E.log.push({who:t.who,en:t.en});
  for(;E.ask>0;E.ask--) E.log.push({who:'me',en:'Sorry, could you say that again?'});
  if(t.hint) E.log.push({who:'me',en:(ta?ta.value:E.buf||'').trim(),t}); // t: để hiện câu mẫu của lượt ở màn hình kết quả
  E.buf='';
}
// Xong lượt: ghi câu của người học, máy nói lượt sau (gọi speak trực tiếp trong lượt bấm).
ACT['nn1-noi-next2'] = ()=>{
  if(nn1NoiMicBusy()) return;
  const E=NOI_EX; if(E.phase!=='run') return;
  nn1NoiGhi();
  E.idx++;
  if(E.idx>=E.turns.length) return nn1NoiFinish();
  const n=E.turns[E.idx]; nn1NoiSay(n.who,n.en);
  nn1NoiPaint(); nn1NoiTick();
};
ACT['nn1-noi-end'] = ()=>{
  const E=NOI_EX;
  if(nn1NoiMicBusy()||E.phase!=='run') return;
  openModal(`<h2 style="padding-right:40px">Kết thúc bài thi sớm?</h2><p class="muted">Bạn đang ở lượt ${E.idx+1}/${E.turns.length}. Kết thúc thì không nói tiếp bài này được nữa; phần đã nói vẫn được giữ để tự chấm.</p><div class="row"><button class="btn pri" data-act="close">Thi tiếp</button><button class="btn ghost" data-act="nn1-noi-end-ok">Kết thúc và chấm</button></div>`);
};
ACT['nn1-noi-end-ok'] = ()=>{
  closeModal();
  if(NOI_EX.phase!=='run') return;
  nn1NoiGhi(); nn1NoiFinish();
};
function nn1NoiFinish(){
  nn1NoiStop(false); if(TTS) speechSynthesis.cancel();
  NOI_EX.phase='done'; try{sessionStorage.removeItem(NOI_KEY)}catch(e){}
  stat('speaking',true); toast('Xong bài thi nói thử! Tự chấm điểm bên dưới nhé.');
  nn1NoiPaint();
}

// ---------- màn hình kết quả ----------
function nn1NoiDoneHtml(){
  const E=NOI_EX, m=HP.MOCK[E.k];
  const lines=E.log.map(x=>x.who==='me'
    ?`<div class="en" style="padding:6px 0 6px 14px;border-left:3px solid var(--p)"><span class="small muted">Bạn:</span> ${x.en?esc(x.en):'<span class="muted">(chưa nghe được gì)</span>'}${x.t?`<details style="font-family:var(--vi)"><summary class="small" style="padding:12px 0;cursor:pointer;color:var(--pd)">Xem câu mẫu</summary>${nn1NoiMau(x.t.m3,x.t.m5)}</details>`:''}</div>`
    :`<div class="en" style="padding:6px 0"><span class="small muted">${NOI_WHO[x.who]}:</span> ${esc(x.en)}</div>`).join('');
  return `<div class="card"><h3>Bản ghi bài thi: ${esc(m.t)}</h3>
    <p class="small muted" style="margin:4px 0 8px">Chữ của bạn là chữ máy nghe được, có thể sai vài chữ. Máy không chấm được phát âm, nên phần Pronunciation bạn tự nghe lại mình nói.</p>${lines}</div>
  <div class="card"><h3>Tự chấm điểm</h3>
    <p class="small muted" style="margin:4px 0 8px">Chọn điểm 0–5 cho từng tiêu chí. Bạn đạt mức 3 khi giống mô tả mức 3.</p>
    <div id="noi-sc">${nn1NoiScHtml()}</div></div>
  <div class="card"><h3>Gia sư AI chấm thử</h3>
    <p class="small muted" style="margin:4px 0 10px">Gửi bản ghi cho gia sư AI để xem điểm 4 tiêu chí, nhận xét và 3 câu gợi ý. Cần mã truy cập. Chỉ gửi khi bạn bấm.</p>
    <button class="btn" data-act="nn1-noi-aithu">Nhờ gia sư AI chấm</button><div id="noi-aires" class="aibox" role="status"></div></div>
  <div class="row"><button class="btn pri" data-act="nn1-noi-start" data-k="${E.k}">Thi lại kịch bản này</button><button class="btn ghost" data-act="nn1-noi-menu">Chọn kịch bản khác</button></div>`;
}
ACT['nn1-noi-menu'] = ()=>{NOI_EX.phase='start'; nn1NoiPaint()};
function nn1NoiScHtml(){
  const sc=NOI_EX.sc, all=sc.every(x=>x!=null), avg=all?sc.reduce((a,b)=>a+b,0)/4:null;
  return `${NOI_CRIT.map((c,i)=>`<div style="padding:10px 0;border-top:1px solid var(--line)"><b class="en">${c[1]}</b> <span class="small muted vi">${c[2]}</span>
    <div class="small" style="margin:4px 0"><b>Mức 3:</b> ${c[3]}<br><b>Mức 5:</b> ${c[4]}</div>
    <div class="row" style="gap:6px">${[0,1,2,3,4,5].map(v=>`<button class="btn sm ${sc[i]===v?'pri':'ghost'}" style="min-width:44px" data-act="nn1-noi-sc" data-c="${i}" data-v="${v}" aria-pressed="${sc[i]===v}">${v}</button>`).join('')}</div></div>`).join('')}
  ${all?`<div class="fb ${avg>=3?'ok':'no'}"><b>Điểm trung bình: ${nn1Num(avg)}/5</b><div class="small" style="margin-top:4px">${avg>=3?'Bạn đang đạt mức 3 trở lên. Thử kịch bản khác để giữ phong độ.':'Chưa tới mức 3. Xem lại câu nối, nói dài hơn một cụm và dùng because, and, but. Thi lại kịch bản này nhé.'}</div></div>`
    :'<p class="small muted" style="margin:10px 0 0">Chấm đủ 4 tiêu chí để xem điểm trung bình.</p>'}`;
}
ACT['nn1-noi-sc'] = el=>{
  const E=NOI_EX; E.sc[+el.dataset.c]=+el.dataset.v;
  if(E.sc.every(x=>x!=null)){nn1().s.thu=Math.round(E.sc.reduce((a,b)=>a+b,0)/4*100)/100; save()}   // điểm tự chấm gần nhất
  const box=$('#noi-sc'); if(box) box.innerHTML=nn1NoiScHtml();
};

// Nhờ gia sư AI chấm bản ghi: trả JSON điểm 4 tiêu chí kèm nhận xét tiếng Việt và 3 câu gợi ý.
ACT['nn1-noi-aithu'] = ()=>{
  const E=NOI_EX;
  const tx=E.log.map(x=>(x.who==='me'?'Học viên':NOI_WHO[x.who])+': '+nn1NoiQ(x.en||'(không nghe được)')).join('\n').slice(0,3000);
  if(!E.log.some(x=>x.who==='me'&&x.en)) return toast('Bản ghi chưa có câu nào của bạn. Thi lại và nói hoặc gõ câu trả lời nhé.');
  runAI($('#noi-aires'),
`${tutor()}
Đây là bản ghi bài thi nói thử giữa kỳ theo cặp (6 phút, trình độ A2–B1, sinh viên Y năm 1). Chữ của học viên do nhận dạng giọng nói hoặc tự gõ nên có thể thiếu dấu câu, viết hoa; hãy bỏ qua các lỗi đó. Không chấm phát âm chắc chắn được, chỉ ước lượng theo độ rõ của chữ nghe được.
${tx}
Chấm 4 tiêu chí, mỗi tiêu chí số nguyên 0–5 (mức 3 = kiểm soát tốt ngữ pháp đơn giản, trả lời dài hơn cụm ngắn, dùng từ nối cơ bản, phát âm phần lớn nghe hiểu, giữ hội thoại ít cần nhắc): gv = Grammar & Vocabulary, dm = Discourse Management, pr = Pronunciation, ic = Interactive Communication.
Trả về JSON: {"scores":{"gv":0,"dm":0,"pr":0,"ic":0},"summary":"nhận xét tổng quát tiếng Việt 2–3 câu","strengths":["điểm tốt bằng tiếng Việt"],"fix":[{"wrong":"đoạn sai chép nguyên văn","right":"đoạn đúng","explain":"giải thích tiếng Việt ngắn"}],"better":["3 câu tiếng Anh học viên có thể nói tốt hơn, đơn giản trình độ B1"]}`,
  (d,box)=>{
    const sc=d.scores||{}, n=x=>{x=Math.round(+x); return x>=0&&x<=5?x:'?'};
    const fix=Array.isArray(d.fix)?d.fix.slice(0,6):[], good=Array.isArray(d.strengths)?d.strengths:[], better=Array.isArray(d.better)?d.better.slice(0,3):[];
    box.innerHTML=`<table class="t"><tr><th>Tiêu chí</th><th>AI chấm</th></tr>${NOI_CRIT.map(c=>`<tr><td>${c[1]}</td><td><b>${n(sc[c[0]])}</b>/5</td></tr>`).join('')}</table>
    <p style="margin:12px 0 0">${esc(d.summary||'')}</p>
    ${good.length?`<div class="small" style="margin-top:8px">👍 ${good.map(esc).join(' · ')}</div>`:''}
    ${fix.map(e=>dongLoi(e)).join('')}
    ${better.length?`<dl class="kv"><dt>3 câu nên nói</dt>${better.map(b=>`<dd><span class="en">${esc(b)}</span> ${sayBtn(b)}</dd>`).join('')}</dl>`:''}`;
    fix.forEach(e=>addMistake('gram',e.wrong||'',e.right||'',e.explain||'',e.right));
  });
};
