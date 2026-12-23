// Trang Phát âm: PAGES.pron và các tab (lộ trình 10 bài, IPA, cặp âm, âm cuối, trọng âm, nghe đoán).

/* =====================================================================
   PHÁT ÂM
   ===================================================================== */
const PRON_TABS = [['path','Lộ trình 10 bài'],['ipa','Bảng IPA đầy đủ'],['pairs','Cặp âm'],['endings','Âm cuối & -s/-ed'],['stress','Trọng âm & ngữ điệu'],['quiz','Nghe đoán âm']];
const PRON = {};
PAGES.pron = a=>{const t=PRON[a[0]]?a[0]:'path'; return tabs('pron',PRON_TABS,t)+PRON[t](a.slice(1))};
const wordBtns = list=>list.split(' ').map(w=>`<button class="btn ghost sm en" data-act="say" data-t="${w}">${w}</button>`).join(' ');
const IPA_FLAT = Object.values(IPA_CHART).flat();
const levelNote = (min,what)=>lvIdx()<min?`<div class="soft small" style="margin-bottom:14px">💡 Phần ${what} hợp hơn khi bạn đã ở cấp ${LEVELS[min]}. Người mới nên học <a href="${pronGo()}">lộ trình phát âm</a> trước.</div>`:'';

// ---- lộ trình 10 bài ----
const PRON_CAN = 6; // số câu đúng (trên 8) để qua bài
// Thẻ danh sách bài và số bài đã xong; vẽ riêng để cập nhật ngay khi làm xong bài nghe.
function pronList(cur){
  const doneN=PRON_LESSONS.filter((_,i)=>S.pronDone[i]).length;
  return `<div class="row between"><h3>Lộ trình phát âm</h3><span class="tag ${doneN===PRON_LESSONS.length?'ok':''}">${doneN}/${PRON_LESSONS.length}</span></div>
    <p class="small muted" style="margin:4px 0 8px">Mỗi bài 5 phút: nghe mẫu → nhắc lại → làm bài nghe. Đạt từ ${PRON_CAN}/8 là qua bài.</p>
    ${SR?`<p class="small muted" style="margin:0 0 8px">${ICON.mic} Nói thử: máy kiểm tra xem có nhận ra đúng từ bạn nói không, chưa chấm từng âm. Nên kết hợp nghe mẫu và tự so.</p>`:''}
    ${PRON_LESSONS.map((l,i)=>`<a class="task ${S.pronDone[i]?'done':''}" href="#/pron/path/${i}" style="${i===cur?'background:var(--pink);border-radius:12px;padding-left:8px':''}"><span class="ck">${S.pronDone[i]?ICON.check:i+1}</span><span class="ipaf tt">${l.t}</span>${S.pronDone[i]?`<span class="min">${S.pronDone[i]}/8</span>`:''}</a>`).join('')}`;
}
PRON.path = a=>{
  const cur=a[0]!=null&&PRON_LESSONS[+a[0]]?+a[0]:(nextLesson()??0), L=PRON_LESSONS[cur];
  return `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));align-items:start">
  <div class="card" id="pronList">${pronList(cur)}</div>
  <div class="stack">
    <div class="card"><div class="small muted">Bài ${cur+1}</div><h2 class="ipaf" style="font-size:24px">${L.t}</h2></div>
    ${L.s.map((sym,k)=>{const info=IPA_FLAT.find(x=>x[0]===sym)||[sym,'','']; return `<div class="card"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><span class="ipaf" style="font-size:40px;color:var(--pd);line-height:1">/${sym}/</span><div style="flex:1">${info[2]}</div></div>
      <div class="row" style="margin-top:10px">${L.w.filter(w=>w[2]===k).map(([w,ipa])=>`<button class="btn ghost sm" data-act="say" data-t="${w}"><span class="en">${w}</span> <span class="ipa">${ipa}</span></button>`).join('')}</div>
      ${SR?`<div class="row small muted" style="margin-top:8px">Nói thử: ${L.w.filter(w=>w[2]===k).slice(0,2).map(([w])=>checkBtn(w)+` <span class="en">${w}</span>`).join(' ')}</div>`:''}</div>`}).join('')}
    <div class="card"><h3>Bài nghe (8 câu)</h3><p class="small muted" style="margin:4px 0 10px">Máy đọc một từ, bạn chọn âm có trong từ đó.</p><button class="btn pri" data-act="lesson-quiz" data-i="${cur}">▶ Bắt đầu</button></div>
  </div></div>${quizCard()}`;
};
ACT['lesson-quiz'] = el=>{
  const i=+el.dataset.i, L=PRON_LESSONS[i];
  launch(()=>({title:'Bài '+(i+1), can:PRON_CAN, tiep:()=>PRON_LESSONS[i+1]?'#/pron/path/'+(i+1):'#/pron/quiz',
    items:shuffle(L.w).map(([w,ipa,k])=>({q:'<span class="muted">Từ vừa nghe có âm nào?</span>',opts:L.s.map(x=>`<span class="ipaf">/${x}/</span>`),ans:k,say:w,auto:true,w,sym:L.s[k],explain:`<b class="en">${w}</b> <span class="ipaf">${ipa}</span>`})),
    onAnswer:(it,ok)=>{stat('pron',ok); if(!ok) addMistake('pron',it.w,'/'+it.sym+'/',`Từ "${it.w}" có âm /${it.sym}/`,it.w)},
    onDone:score=>{if(score<PRON_CAN) return; S.pronDone[i]=Math.max(S.pronDone[i]||0,score); save(); $('#pronList').innerHTML=pronList(i); complete('pron')}}));
};

PRON.ipa = ()=>`<div class="card" id="ipaInfo" style="position:sticky;top:calc(env(safe-area-inset-top) + 66px);z-index:5"><b>Bấm vào một âm để nghe từ ví dụ.</b> <span class="muted">Chấm vàng = âm người Việt hay nhầm.</span></div>
${Object.entries(IPA_CHART).map(([g,list])=>`<h3 style="margin:20px 0 10px">${g} <span class="small muted">(${list.length})</span></h3><div class="ipagrid">${list.map(([s,w,,h],i)=>`<button class="ipac ${h?'hard':''}" data-act="ipa" data-g="${esc(g)}" data-i="${i}" aria-pressed="false"><span class="s">/${s}/</span><span class="w">${w}</span></button>`).join('')}</div>`).join('')}`;
ACT.ipa = el=>{
  const [s,w,tip,h]=IPA_CHART[el.dataset.g][+el.dataset.i];
  speak(w);
  document.querySelectorAll('.ipac.sel').forEach(x=>{x.classList.remove('sel'); x.setAttribute('aria-pressed','false')});
  el.classList.add('sel'); el.setAttribute('aria-pressed','true');
  const c=WMAP[w];
  $('#ipaInfo').innerHTML=`<div class="row" style="flex-wrap:nowrap;align-items:flex-start"><span class="ipaf" style="font-size:38px;color:var(--pd);line-height:1">/${s}/</span><div style="flex:1;min-width:0"><b class="en" style="font-size:21px">${w}</b> ${c?`<span class="ipa">${c.ipa}</span>`:''}<div class="small">${tip}</div>${h?'<span class="tag gold" style="margin-top:6px">Người Việt hay nhầm</span>':''}</div><div class="row" style="flex-direction:column;gap:6px">${sayBtn(w)}${sayBtn(w,0.6)}</div></div>`;
};

PRON.pairs = ()=>{
  const groups={};
  MINIMAL_PAIRS.forEach(p=>(groups[p[4]]=groups[p[4]]||[]).push(p));
  return `<div class="card"><p style="margin:0">Nghe từng từ rồi nhắc lại to 2–3 lần. Chú ý độ dài nguyên âm, vị trí lưỡi và âm cuối. Khi tự tin, làm <a href="#/pron/quiz">bài nghe đoán âm</a>.</p></div>
  <div class="grid g2" style="margin-top:14px">${Object.entries(groups).map(([g,list])=>`<div class="card"><h3 class="ipaf">${g}</h3>${list.map(([a,ia,b,ib])=>`<div class="pair"><button class="w" data-act="say" data-t="${a}"><b>${a}</b><span class="ipa">${ia}</span></button><span class="muted">vs</span><button class="w" data-act="say" data-t="${b}"><b>${b}</b><span class="ipa">${ib}</span></button></div>`).join('')}</div>`).join('')}</div>`;
};

PRON.endings = ()=>`${levelNote(1,'đuôi -s/-ed')}<div class="grid g2">
  <div class="card"><h3>Âm cuối — đừng nuốt!</h3><p class="small muted">Tiếng Việt hay bỏ âm cuối, nhưng trong tiếng Anh mất âm cuối là đổi nghĩa: <span class="en">buy</span> ≠ <span class="en">bike</span>, <span class="en">row</span> ≠ <span class="en">road</span>. Bấm nghe, nhắc lại và giữ âm cuối thật rõ.</p>
    <div class="row">${FINAL_SOUNDS.map(([w,i])=>`<button class="btn ghost sm" data-act="say" data-t="${w}"><span class="en">${w}</span> <span class="ipa">${i}</span></button>`).join('')}</div></div>
  <div class="card"><h3>Đuôi -s / -es: 3 cách đọc</h3><table class="t">
    <tr><th>Đọc</th><th>Khi từ gốc kết thúc bằng</th><th>Ví dụ</th></tr>
    <tr><td class="ipaf">/s/</td><td>âm vô thanh /p/ /t/ /k/ /f/ /θ/</td><td>${wordBtns('cats books')}</td></tr>
    <tr><td class="ipaf">/z/</td><td>âm hữu thanh và nguyên âm</td><td>${wordBtns('dogs plays')}</td></tr>
    <tr><td class="ipaf">/ɪz/</td><td>/s/ /z/ /ʃ/ /ʒ/ /tʃ/ /dʒ/</td><td>${wordBtns('buses watches')}</td></tr></table></div>
  <div class="card"><h3>Đuôi -ed: 3 cách đọc</h3><table class="t">
    <tr><th>Đọc</th><th>Khi từ gốc kết thúc bằng</th><th>Ví dụ</th></tr>
    <tr><td class="ipaf">/t/</td><td>âm vô thanh /p/ /k/ /s/ /ʃ/ /tʃ/ /f/</td><td>${wordBtns('stopped watched')}</td></tr>
    <tr><td class="ipaf">/d/</td><td>âm hữu thanh và nguyên âm</td><td>${wordBtns('played cleaned')}</td></tr>
    <tr><td class="ipaf">/ɪd/</td><td>/t/ hoặc /d/</td><td>${wordBtns('wanted needed')}</td></tr></table>
    <p class="small muted">Mẹo: chỉ /ɪd/ mới thêm một âm tiết. <span class="en">stopped</span> vẫn chỉ có 1 âm tiết: /stɒpt/, không đọc "stóp-pết".</p></div>
  <div class="card"><h3>Kiểm tra nhanh</h3><p class="small muted">10 câu: nghe từ và chọn cách đọc đuôi -s/-ed.</p><button class="btn pri" data-act="end-quiz">Bắt đầu</button></div>
</div>${quizCard()}`;
ACT['end-quiz'] = ()=>launch(()=>({title:'Đuôi -s/-ed',
  items:pick(ENDING_WORDS,10).map(([w,snd,g])=>{
    const opts=g==='s'?['s','z','ɪz']:['t','d','ɪd'];
    return {q:`<span class="big en">${w}</span><span class="muted">Đuôi ${g==='s'?'-s/-es':'-ed'} đọc là?</span>`,opts:opts.map(o=>`<span class="ipaf">/${o}/</span>`),ans:opts.indexOf(snd),say:w,auto:true,word:w,right:snd,explain:`<b class="en">${w}</b> → đuôi đọc /${snd}/`};
  }),
  onAnswer:(it,ok)=>{stat('pron',ok); if(!ok) addMistake('pron',it.word,'/'+it.right+'/',`Đuôi của "${it.word}" đọc là /${it.right}/`,it.word)},
  onDone:()=>rotDone('endings')}));

const stressed = (syl,k)=>syl.map((x,i)=>i===k?`<b style="color:var(--pd)">${x.toUpperCase()}</b>`:x).join('·');
PRON.stress = ()=>`${levelNote(2,'trọng âm và ngữ điệu')}<div class="grid g2">
  <div class="card"><h3>Trọng âm từ</h3><p class="small muted">Âm tiết được nhấn đọc to hơn, dài hơn, cao hơn. Sai trọng âm khiến người nghe khó hiểu dù từng âm đều đúng.</p>
    <table class="t">${STRESS_WORDS.map(([w,syl,k,rule])=>`<tr><td class="en" style="white-space:nowrap">${stressed(syl,k)}</td><td class="small muted">${rule}</td><td>${sayBtn(w)}</td></tr>`).join('')}</table></div>
  <div class="stack">
    <div class="card"><h3>Nối âm</h3><p class="small muted">Phụ âm cuối + nguyên âm đầu của từ sau → đọc dính liền như một từ.</p>
      <table class="t">${LINKING.map(([p,r])=>`<tr><td class="en">${p}</td><td class="muted">→ <span class="en">${r}</span></td><td>${sayBtn(p)}</td></tr>`).join('')}</table></div>
    <div class="card"><h3>Ngữ điệu câu</h3>
      <table class="t">${INTONATION.map(([s,a,n])=>`<tr><td><span class="en">${s}</span> <b style="color:var(--pd)">${a}</b><div class="small muted">${n}</div></td><td>${sayBtn(s)}</td></tr>`).join('')}</table></div>
    <div class="card"><h3>Kiểm tra trọng âm</h3><p class="small muted">8 câu: nghe từ và chọn âm tiết được nhấn.</p><button class="btn pri" data-act="stress-quiz">Bắt đầu</button></div>
  </div>
</div>${quizCard()}`;
ACT['stress-quiz'] = ()=>launch(()=>({title:'Trọng âm',
  items:pick(STRESS_WORDS,8).map(([w,syl,k,rule])=>({q:`<span class="big en">${w}</span><span class="muted">Âm tiết nào được nhấn?</span>`,opts:syl,ans:k,say:w,auto:true,w,syl,k,explain:`${stressed(syl,k)} — ${rule}`})),
  onAnswer:(it,ok)=>{stat('pron',ok); if(!ok) addMistake('pron',it.w,it.syl.map((x,i)=>i===it.k?x.toUpperCase():x).join('·'),'Sai trọng âm',it.w)},
  onDone:()=>rotDone('stress')}));

PRON.quiz = ()=>`<div class="card"><h3>Bài nghe đoán âm</h3><p class="muted">10 câu. Máy đọc một từ, bạn chọn từ vừa nghe. Bấm nút loa để nghe lại bao nhiêu lần cũng được. Nên dùng tai nghe.</p><button class="btn pri" data-act="pq">▶ Bắt đầu nghe</button></div>${quizCard()}`;
ACT.pq = ()=>launch(()=>({title:'Nghe đoán âm',
  items:pick(MINIMAL_PAIRS,10).map(([a,ia,b,ib,g])=>{
    const k=Math.random()<.5?0:1, w=k?b:a;
    return {q:`<span class="muted">Bạn nghe thấy từ nào? <span class="tag ipaf">${g}</span></span>`,opts:[`${a}<br><span class="ipa">${ia}</span>`,`${b}<br><span class="ipa">${ib}</span>`],ans:k,say:w,auto:true,w,other:k?a:b,g,
      explain:`Từ đúng: <b class="en">${w}</b> <span class="ipa">${k?ib:ia}</span>`};
  }),
  onAnswer:(it,ok)=>{stat('pron',ok); if(!ok) addMistake('pron',it.other,it.w,'Nhầm '+it.g,it.w)},
  onDone:()=>complete('pron')}));
