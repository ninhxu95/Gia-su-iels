// Trang Tiến độ & Sổ lỗi: PAGES.progress, ôn lại lỗi sai.

/* =====================================================================
   TIẾN ĐỘ & SỔ LỖI
   ===================================================================== */
const WEEKDAYS = ['CN','T2','T3','T4','T5','T6','T7'];
const hbar = (label,p,text)=>`<div class="hb"><span>${label}</span><div class="bar"><i style="width:${p}%"></i></div><b class="small">${text}</b></div>`;
const mistakeSay = m=>m.say||m.right;
PAGES.progress = a=>{
  const mt=MISTAKE_TYPES[a[0]]?a[0]:'pron', items=S.mistakes.filter(m=>m.type===mt), open=items.filter(m=>!m.done).length;
  const days=[...Array(7)].map((_,i)=>dayNum()-6+i), vals=days.map(n=>S.minutes[dayKey(n)]||0);
  const max=Math.max(DAILY_GOAL*1.25,...vals), H=140, week=Math.round(vals.reduce((x,y)=>x+y,0));
  return `<div class="stack">
  <div class="grid g3">
    <div class="tile"><span class="ic">📚</span><b style="font-size:28px">${learnedCount()}</b><span class="small muted">từ đã thuộc / ${Object.keys(S.words).length} từ đang học</span></div>
    <div class="tile"><span class="ic">🔥</span><b style="font-size:28px">${streak()}</b><span class="small muted">ngày học liên tiếp</span></div>
    <div class="tile"><span class="ic">⏱</span><b style="font-size:28px">${week}</b><span class="small muted">phút trong 7 ngày (mục tiêu ${DAILY_GOAL*7})</span></div>
  </div>
  <div class="grid g2">
    <div class="card"><h3>Độ chính xác theo kỹ năng</h3>${Object.entries(SKILLS).map(([k,l])=>{const s=S.stats[k]; const p=s&&s.t?Math.round(s.c/s.t*100):0; return hbar(l,p,s&&s.t?p+'%':'—')}).join('')}<p class="small muted" style="margin-bottom:0">— = chưa có bài làm. Ngữ pháp, Đọc, Nghe, Nói luyện ở trang Ôn thi NN; Viết mở ở giai đoạn sau.</p></div>
    <div class="card"><h3>Từ đã thuộc theo cấp</h3>${LIST_LEVELS.map(l=>{const tot=WORDS.filter(w=>w.lv===l).length, n=learnedCount(l); return hbar(l,tot?n/tot*100:0,`${n}/${tot}`)}).join('')}<p class="small muted" style="margin-bottom:0">"Đã thuộc" = trả lời đúng liên tiếp đến mốc ôn 4 ngày.</p></div>
  </div>
  <div class="card"><div class="row between"><h3>Phút học 7 ngày qua</h3><span class="small muted">Mục tiêu ${DAILY_GOAL} phút/ngày</span></div>
    <div class="vb"><div class="goal" style="bottom:${20+DAILY_GOAL/max*H}px"><span>${DAILY_GOAL}'</span></div>
    ${days.map((n,i)=>`<div class="c ${vals[i]>=DAILY_GOAL?'hit':''}"><span>${Math.round(vals[i])}</span><i style="height:${vals[i]/max*H}px"></i><span class="d">${i===6?'Nay':WEEKDAYS[new Date(dayKey(n)+'T00:00').getDay()]}</span></div>`).join('')}</div></div>
  <div class="card"><div class="row between"><h3>Sổ lỗi hay mắc</h3><button class="btn sm pri" data-act="m-review" data-type="${mt}" ${open?'':'disabled'}>Ôn lại ${open} lỗi</button></div>
    <nav class="tabs" style="margin-top:12px">${Object.entries(MISTAKE_TYPES).map(([k,v])=>`<a href="#/progress/${k}" class="${k===mt?'on':''}">${v} (${S.mistakes.filter(m=>m.type===k&&!m.done).length})</a>`).join('')}</nav>
    ${items.length?items.slice(0,100).map(m=>`<div class="err" style="${m.done?'opacity:.55':''}"><div class="row between" style="flex-wrap:nowrap"><span class="${lopEn(m.wrong+m.right)}" style="min-width:0">${m.wrong?`<mark class="bad">${esc(m.wrong)}</mark> → `:''}<mark>${esc(m.right)}</mark>${m.n>1?` <span class="tag">×${m.n}</span>`:''}</span><span class="row" style="gap:6px;flex-wrap:nowrap">${sayBtn(mistakeSay(m))}<button class="btn sm ${m.done?'ghost':''}" data-act="m-done" data-id="${m.id}">${m.done?'↺ Học lại':'✓ Đã nhớ'}</button></span></div>${m.note?`<div class="small muted">${esc(m.note)}</div>`:''}</div>`).join('')
    :'<p class="muted">Chưa có lỗi nào ở mục này. Lỗi sẽ tự được ghi lại khi bạn luyện tập.</p>'}
  </div></div>`;
};
let MR = null;
ACT['m-review'] = el=>{
  const list=S.mistakes.filter(m=>m.type===el.dataset.type&&!m.done);
  if(!list.length) return toast('Không còn lỗi nào cần ôn 🎉');
  MR={list:shuffle(list).slice(0,15),i:0}; showMR();
};
function showMR(){
  if(MR.i>=MR.list.length){closeModal(); toast('Ôn xong sổ lỗi 👏'); render(); return}
  const m=MR.list[MR.i];
  openModal(`<div class="small muted">Ôn lỗi ${MR.i+1}/${MR.list.length} · ${MISTAKE_TYPES[m.type]}</div>
  <div class="qq">${m.wrong?`<div class="en" style="font-size:20px"><mark class="bad">${esc(m.wrong)}</mark></div>`:''}<span class="big ${lopEn(m.right)}" style="font-size:28px">${esc(m.right)}</span><div style="margin:10px 0">${sayBtn(mistakeSay(m))} ${slowBtn(mistakeSay(m))}</div><p>${esc(m.note)}</p></div>
  <div class="opts"><button class="opt" data-act="mr" data-ok="0">Chưa nhớ</button><button class="opt ok" data-act="mr" data-ok="1">Đã nhớ ✓</button></div>`);
}
ACT.mr = el=>{if(el.dataset.ok==='1'){const m=S.mistakes.find(x=>x.id===MR.list[MR.i].id); if(m) m.done=true; save()} MR.i++; showMR()};
ACT['m-done'] = el=>{const m=S.mistakes.find(x=>x.id===el.dataset.id); if(m){m.done=!m.done; save(); render()}};
