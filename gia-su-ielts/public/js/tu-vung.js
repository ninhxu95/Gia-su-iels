// Trang Từ vựng: PAGES.vocab với các tab Danh sách, Ôn tập, Từ mới, Đặt câu.

/* =====================================================================
   TỪ VỰNG
   ===================================================================== */
const VOCAB_TABS = [['list','Danh sách'],['review','Ôn tập'],['new','Từ mới'],['sentence','Đặt câu']];
const VOCAB = {};
PAGES.vocab = a=>{const t=VOCAB[a[0]]?a[0]:'list'; return tabs('vocab',VOCAB_TABS,t)+VOCAB[t](a.slice(1))};
const LIST_LEVELS = ['Pre-A1','A1','A2','B1','B2','AWL'];

// ---- danh sách + tìm kiếm ----
const VL = {q:'',lv:'',tp:'',n:60};
VOCAB.list = ()=>{
  later(drawList);
  return `<div class="filters">
    <input type="search" id="vq" placeholder="Tìm từ hoặc nghĩa…" aria-label="Tìm từ hoặc nghĩa" value="${esc(VL.q)}" autocapitalize="off" autocomplete="off">
    <select id="vlv" aria-label="Cấp"><option value="">Mọi cấp</option>${LIST_LEVELS.map(l=>`<option ${VL.lv===l?'selected':''}>${l}</option>`).join('')}</select>
    <select id="vtp" aria-label="Chủ đề"><option value="">Mọi chủ đề</option>${Object.entries(TOPICS).map(([k,v])=>`<option value="${k}" ${VL.tp===k?'selected':''}>${v}</option>`).join('')}</select>
  </div>
  <div class="row between small muted" style="margin:10px 2px"><span id="vcount"></span><span><span class="sdot l" style="display:inline-block"></span> đang học &nbsp;<span class="sdot m" style="display:inline-block"></span> đã thuộc</span></div>
  <div class="card" style="padding:4px 14px" id="vlist"></div>
  <div class="row" style="justify-content:center;margin-top:12px"><button class="btn ghost hide" id="vmore" data-act="vmore">Xem thêm 60 từ</button></div>`;
};
function drawList(){
  const q=VL.q.trim().toLowerCase();
  const list=WORDS.filter(w=>(!VL.lv||w.lv===VL.lv)&&(!VL.tp||w.tp===VL.tp)&&(!q||w.w.toLowerCase().includes(q)||w.vi.toLowerCase().includes(q)));
  $('#vcount').textContent=list.length+' từ';
  $('#vlist').innerHTML=list.slice(0,VL.n).map(w=>{
    const st=S.words[w.w];
    return `<div class="wrow" data-act="word" data-w="${esc(w.w)}"><span class="sdot ${st?(st.s>=LEARNED_AT?'m':'l'):''}"></span><button class="m" data-act="word" data-w="${esc(w.w)}"><b class="en">${esc(w.w)}</b> <span class="ipa">${esc(w.ipa)}</span> <span class="small muted">${esc(w.pos)}</span><span class="vi">${esc(w.vi)}</span></button><span class="tag">${w.lv}</span>${sayBtn(w.w)}</div>`;
  }).join('')||'<p class="muted">Không tìm thấy từ nào.</p>';
  $('#vmore').classList.toggle('hide',list.length<=VL.n);
  const reset=()=>{VL.n=60; drawList()};
  // Chờ 150ms sau lần gõ cuối mới lọc lại danh sách; hẹn giờ để trong VL.t. Rời trang Danh sách thì bỏ qua.
  $('#vq').oninput=e=>{VL.q=e.target.value; clearTimeout(VL.t); VL.t=setTimeout(()=>{if($('#vlist')) reset()},150)};
  $('#vlv').onchange=e=>{VL.lv=e.target.value; reset()};
  $('#vtp').onchange=e=>{VL.tp=e.target.value; reset()};
}
ACT.vmore = ()=>{const n=VL.n; VL.n+=60; drawList(); $('#vlist').children[n].querySelector('.m').focus({preventScroll:true})}; // focus vào từ mới hiện đầu tiên

// Ô tìm ở thanh trên (index.html): Enter là mở Danh sách với từ khóa đó, bỏ bộ lọc cũ.
document.addEventListener('submit',e=>{
  if(!e.target.matches('.tim')) return;
  e.preventDefault();
  Object.assign(VL,{q:e.target.q.value,lv:'',tp:'',n:60}); e.target.reset(); e.target.q.blur(); // blur: hạ bàn phím ảo
  if(location.hash==='#/vocab/list') render(); else location.hash='#/vocab/list';
});

// ---- thẻ từ ----
const detailHTML = c=>`<dl class="kv">
  <dt>Ví dụ</dt><dd><span class="en">${esc(c.ex)}</span> ${sayBtn(c.ex)}<div class="vi">${esc(c.exVi||'')}</div></dd>
  ${c.col?`<dt>Collocation (cụm hay đi kèm)</dt><dd>${String(c.col).split(';').map(x=>`<span class="tag ${lopEn(x)}" style="margin:2px">${esc(x.trim())}</span>`).join('')}</dd>`:''}
  ${c.fam?`<dt>Họ từ (word family)</dt><dd class="${lopEn(c.fam)}">${esc(c.fam)}</dd>`:''}
  ${c.conf?`<dt>Dễ nhầm</dt><dd>⚠️ ${esc(c.conf)}</dd>`:''}
</dl>`;
const aiCardBtn = (w,box)=>`<div class="soft small">Từ này chưa có ví dụ, collocation và họ từ.<br><button class="btn sm pri" style="margin-top:8px" data-act="ai-card" data-w="${esc(w)}" data-box="${box}">✨ Nhờ gia sư soạn thẻ</button></div>`;
ACT.word = el=>openWord(el.dataset.w);
function openWord(w){
  const c=card(w), st=S.words[w];
  openModal(`<div class="row" style="gap:12px;padding-right:40px"><div style="flex:1"><h2 class="en" style="font-size:32px">${esc(c.w)}</h2><span class="ipa" style="font-size:18px">${esc(c.ipa)}</span> <span class="muted">${esc(c.pos)}</span></div>${sayBtn(c.w)}${slowBtn(c.w)}</div>
  ${checkBtn(c.w)}
  <div class="row" style="margin:8px 0;gap:6px"><span class="tag">${c.lv}</span><span class="tag">${TOPICS[c.tp]}</span>${st?`<span class="tag ${st.s>=LEARNED_AT?'ok':'gold'}">${st.s>=LEARNED_AT?'Đã thuộc':'Đang học'} · ôn ${st.due<=dayNum()?'hôm nay':'sau '+(st.due-dayNum())+' ngày'}</span>`:''}</div>
  <p style="font-size:20px;margin:6px 0">${esc(c.vi)}</p>
  <div id="wdetail"${c.ex?'':' role="status"'}>${c.ex?detailHTML(c):aiCardBtn(w,'wdetail')}</div>
  <div class="row" style="margin-top:16px">${st?'':`<button class="btn pri" data-act="learn" data-w="${esc(w)}">+ Thêm vào ôn tập</button>`}<a class="btn ghost" href="#/vocab/sentence/${encodeURIComponent(w)}">✍️ Đặt câu với từ này</a></div>`);
}
ACT.learn = el=>{const w=el.dataset.w; S.words[w]={s:0,due:dayNum(),ok:0,bad:0}; save(); toast('Đã thêm "'+w+'" vào lịch ôn'); openWord(w); if(route.p==='vocab'&&$('#vlist')) drawList()};
ACT['ai-card'] = el=>{
  const w=el.dataset.w, c=card(w);
  runAI(document.getElementById(el.dataset.box),
`${tutor()}
Soạn thẻ từ vựng cho từ "${w}" (${c.pos||''}, nghĩa: ${c.vi||''}, cấp ${c.lv||''}, chủ đề ${TOPICS[c.tp]||''}). Câu ví dụ ngắn, dễ hiểu, đúng cấp độ, hợp chủ đề IELTS.
Trả về JSON: {"ipa":"IPA Anh-Anh trong dấu /","ex":"câu ví dụ","exVi":"nghĩa tiếng Việt của câu ví dụ","col":"3 collocation, cách nhau bằng dấu ;","fam":"họ từ, vd: decide (v) – decision (n) – decisive (adj)","conf":"từ dễ nhầm và cách phân biệt ngắn bằng tiếng Việt"}`,
  (d,box)=>{
    if(!d.ex) throw new Error('Gia sư chưa soạn được câu ví dụ');
    const keep={ex:d.ex,exVi:d.exVi||'',col:Array.isArray(d.col)?d.col.join('; '):(d.col||''),fam:d.fam||'',conf:d.conf||''};
    if(d.ipa) keep.ipa=d.ipa;
    S.aiCards[w]=keep; save();
    box.innerHTML=detailHTML(card(w))+'<p class="small muted">✨ Gia sư đã soạn và lưu thẻ này.</p>';
  });
};

// ---- ôn tập giãn cách ----
const REVIEW_MODES = [['mix','Trộn'],['wm','Từ → nghĩa'],['mw','Nghĩa → từ'],['lw','Nghe → chọn từ']];
VOCAB.review = a=>{
  const mode=REVIEW_MODES.some(m=>m[0]===a[0])?a[0]:'mix', due=dueWords(), known=WORDS.filter(w=>S.words[w.w]);
  return `<div class="card">
    <div class="row between" style="align-items:flex-start"><div><h3>Ôn tập giãn cách</h3><p class="muted small" style="margin:4px 0 0">Lịch ôn: 1 → 2 → 4 → 7 → 15 → 30 ngày. Trả lời sai thì từ quay lại ôn từ đầu.</p></div><span class="tag gold">${due.length} từ đến hạn</span></div>
    <nav class="tabs" style="margin:14px 0 10px">${REVIEW_MODES.map(([k,t])=>`<a href="#/vocab/review/${k}" class="${k===mode?'on':''}">${t}</a>`).join('')}</nav>
    <div class="row">${due.length?`<button class="btn pri" data-act="review" data-mode="${mode}">Ôn ${Math.min(due.length,20)} từ đến hạn</button>`:`<span class="muted">${today().done.review?'🎉 Đã ôn hết từ đến hạn hôm nay.':'Hôm nay không cần ôn.'}</span>`}
    ${known.length?`<button class="btn ghost" data-act="review" data-mode="${mode}" data-extra="1">Ôn thêm ${Math.min(known.length,10)} từ đã học</button>`:'<a class="btn ghost" href="#/vocab/new">Học 5 từ mới</a>'}</div>
  </div>${quizCard()}`;
};
function vItem(w,mode){
  const c=card(w.w);
  if(mode==='mix') mode=['wm','mw','lw'][Math.random()*3|0];
  if(mode==='wm') return {flip:true,ans:1,w:w.w,say:w.w,
    q:`<span class="big en">${esc(w.w)}</span><span class="ipa">${esc(c.ipa)}</span>`,
    back:`<span class="big en" style="font-size:26px">${esc(w.w)}</span><span class="mean">${esc(c.vi)}</span>${c.ex?`<p class="en">${esc(c.ex)}</p>`:''}`};
  const all=shuffle([w,...pick(WORDS.filter(x=>x.lv===w.lv&&x.w!==w.w),3)]), ans=all.indexOf(w), opts=all.map(x=>esc(x.w));
  if(mode==='mw') return {w:w.w,ans,opts,sayAfter:w.w,
    q:`<span class="muted small">Từ tiếng Anh nào có nghĩa là</span><span class="mean">${esc(c.vi)}</span>`,
    explain:`<b class="en">${esc(w.w)}</b> <span class="ipa">${esc(c.ipa)}</span>`};
  return {w:w.w,ans,opts,say:w.w,auto:true,q:'<span class="muted">Nghe và chọn từ đúng</span>',explain:`<b class="en">${esc(w.w)}</b> = ${esc(c.vi)}`};
}
ACT.review = el=>{
  const mode=el.dataset.mode, extra=!!el.dataset.extra;
  launch(()=>({title:extra?'Ôn thêm':'Ôn từ đến hạn',
    items:shuffle(extra?pick(WORDS.filter(w=>S.words[w.w]),10):dueWords().slice(0,20)).map(w=>vItem(w,mode)),
    onAnswer:(it,ok)=>grade(it.w,ok),
    onDone:()=>{if(!extra) complete('review'); if(mode==='lw') rotDone('listen')}}));
};

// ---- 5 từ mới: lấy lần lượt theo thứ tự chủ đề trong danh sách ----
const NW = {pick:'',lv:'',tp:'',list:[]};
VOCAB.new = ()=>{
  const lv=NW.pick||S.settings.level, pool=WORDS.filter(w=>w.lv===lv), topics=[...new Set(pool.map(w=>w.tp))];
  if(NW.tp&&!topics.includes(NW.tp)) NW.tp='';
  if(NW.lv!==lv||!NW.list.length||NW.list.some(w=>S.words[w.w])){NW.lv=lv; NW.list=pool.filter(w=>(!NW.tp||w.tp===NW.tp)&&!S.words[w.w]).slice(0,5)}
  const left=pool.filter(w=>!S.words[w.w]).length;
  return `<div class="card"><div class="row between"><h3>5 từ mới · ${lv}${NW.list[0]?' · '+TOPICS[NW.list[0].tp]:''}</h3>
    <div class="row" style="gap:6px"><select id="nlv" style="width:auto" aria-label="Cấp">${LIST_LEVELS.map(l=>`<option ${l===lv?'selected':''}>${l}</option>`).join('')}</select>
    <select id="ntp" style="width:auto" aria-label="Chủ đề"><option value="">Theo thứ tự chủ đề</option>${topics.map(t=>`<option value="${t}" ${t===NW.tp?'selected':''}>${TOPICS[t]}</option>`).join('')}</select></div></div>
    <p class="muted small" style="margin:6px 0 0">Bấm loa nghe, nhắc lại to 2 lần${SR?', rồi bấm "Nói thử" để máy kiểm tra':''}. Xong thì làm bài kiểm tra nhỏ để đưa từ vào lịch ôn. Cấp ${lv} còn ${left} từ chưa học.</p></div>
  ${NW.list.length?`<div class="grid g2" style="margin-top:14px">${NW.list.map((w,i)=>{const c=card(w.w); return `<div class="card"><div class="row" style="flex-wrap:nowrap"><div style="flex:1;min-width:0"><b class="en" style="font-size:24px">${esc(w.w)}</b> <span class="ipa">${esc(c.ipa)}</span> <span class="muted small">${esc(w.pos)}</span><div style="font-size:18px">${esc(w.vi)}</div></div>${sayBtn(w.w)}${slowBtn(w.w)}</div>${checkBtn(w.w)}<div id="nd${i}"${c.ex?'':' role="status"'}>${c.ex?detailHTML(c):aiCardBtn(w.w,'nd'+i)}</div></div>`}).join('')}</div>
  <div class="row" style="justify-content:center;margin-top:14px"><button class="btn pri" data-act="new-quiz">Kiểm tra ${NW.list.length} từ →</button></div>`
  :`<div class="card" style="margin-top:14px"><p class="muted" style="margin:0">🎉 Bạn đã học hết từ ${NW.tp?'chủ đề này':'cấp '+lv}. Chọn ${NW.tp?'chủ đề':'cấp'} khác ở trên nhé.</p></div>`}
  ${quizCard()}`;
};
document.addEventListener('change',e=>{
  if(e.target.id==='nlv'){NW.pick=e.target.value; NW.tp=''; NW.list=[]; render()}
  if(e.target.id==='ntp'){NW.tp=e.target.value; NW.list=[]; render()}
});
ACT['new-quiz'] = ()=>{const list=NW.list.slice(); launch(()=>({title:'Kiểm tra từ mới',items:shuffle(list).map(w=>vItem(w,'mw')),onAnswer:(it,ok)=>grade(it.w,ok),onDone:()=>complete('new')}))};

// ---- đặt câu cho AI sửa: theo khung (người mới) hoặc tự viết ----
const SF = {mode:'',i:null,auto:''}; // auto: chữ trong ô do app điền hoặc câu vừa sửa xong, được phép ghi đè
const canMa = ()=>AIST.s==='need'?'<div class="soft small" style="margin:10px 0 14px">🔑 <b>Cần mã gia sư AI để gửi câu.</b> Máy này chưa có mã hợp lệ: <a href="#/settings">nhập mã trong Cài đặt</a>. Không có mã thì bỏ qua phần này, các phần khác vẫn học bình thường.</div>':'';
VOCAB.sentence = a=>{
  const w=a[0]?decodeURIComponent(a[0]):'', c=w?card(w):{}, mode=SF.mode||(isBeginner()?'frame':'free'), F=SF.i!=null?SENTENCE_FRAMES[SF.i]:null;
  later(()=>{$('#ss').oninput=e=>{S.drafts.sentence=e.target.value; saveSoon()}});
  return `<div class="card stack">
    <div><h3>Đặt câu cho gia sư sửa</h3><p class="muted small" style="margin:4px 0 0">Gia sư sửa lỗi, giải thích bằng tiếng Việt và chỉ ra từ dễ đọc sai. Hôm nay: <b>${today().sent||0}/2</b> câu.</p><div id="ssMa">${canMa()}</div></div>
    <nav class="tabs" style="margin:0"><button class="${mode==='frame'?'on':''}" data-act="sf-mode" data-m="frame" aria-pressed="${mode==='frame'}">Theo khung câu (dễ)</button><button class="${mode==='free'?'on':''}" data-act="sf-mode" data-m="free" aria-pressed="${mode==='free'}">Tự viết</button></nav>
    ${mode==='frame'?`<input type="hidden" id="sw" value="${esc(w)}"><div><div class="small muted" style="margin-bottom:6px">1. Chọn một khung câu${w?` để dùng từ <b class="en">${esc(w)}</b>`:''}:</div><div class="chips">${SENTENCE_FRAMES.map((f,i)=>`<button class="chip ${SF.i===i?'on':''}" data-act="sf-pick" data-i="${i}" aria-pressed="${SF.i===i}">${esc(f[0])}</button>`).join('')}</div></div>
      ${F?`<div><div class="small muted" style="margin-bottom:6px">2. Bấm một gợi ý để điền vào chỗ trống, hoặc tự gõ từ của bạn <span class="vi">— ${esc(F[1])}</span></div><div class="chips">${F[2].split(';').map(x=>`<button class="chip" data-act="sf-fill" data-t="${esc(x.trim())}">${esc(x.trim())}</button>`).join('')}</div></div>`:''}`
    :`<div class="field"><label for="sw">Từ muốn luyện (không bắt buộc)</label><input type="text" id="sw" value="${esc(w)}" placeholder="vd: family" autocapitalize="off" autocomplete="off"></div>`}
    <div class="field"><label for="ss">${mode==='frame'?(F?3:2)+'. Câu của bạn (thay ___ bằng từ của bạn)':'Câu của bạn'}</label><textarea id="ss" placeholder="${mode==='frame'?'Chọn khung câu ở trên…':'vd: My family have four people.'}" autocapitalize="sentences">${esc(S.drafts.sentence||'')}</textarea></div>
    ${c.ex?`<div class="small muted">Câu mẫu: <span class="en">${esc(c.ex)}</span> ${sayBtn(c.ex)}</div>`:''}
    <div class="row"><button class="btn pri" data-act="sent-send">Gửi gia sư sửa</button>${micBtn('ss')}</div>
    <div id="sres" class="aibox" role="status"></div>
  </div>`;
};
ACT['sf-mode'] = el=>{SF.mode=el.dataset.m; render()};
const ownSentence = v=>{v=v.trim(); return !!v&&v!==SF.auto.trim()&&!SENTENCE_FRAMES.some(f=>f[0]===v)};
const pickFrame = i=>{SF.i=i; SF.auto=S.drafts.sentence=SENTENCE_FRAMES[i][0]; save(); render()};
// Hỏi trước khi ghi đè câu tự viết v; đồng ý thì chạy ACT[act], nhận x qua data-x.
const askThay = (v,act,x)=>openModal(`<h2 style="padding-right:40px">Thay câu bạn đang viết?</h2><p class="en" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(v.trim())}</p><div class="row"><button class="btn pri" data-act="${act}" data-x="${esc(x)}">Thay bằng khung</button><button class="btn ghost" data-act="close">Giữ câu của mình</button></div>`);
ACT['sf-pick'] = el=>{const v=$('#ss').value; if(ownSentence(v)) askThay(v,'sf-pick-ok',el.dataset.i); else pickFrame(+el.dataset.i)};
ACT['sf-pick-ok'] = el=>{closeModal(); pickFrame(+el.dataset.x)};
ACT['sf-fill'] = el=>{const v=$('#ss').value; if(!v.includes('___')&&ownSentence(v)) askThay(v,'sf-fill-ok',el.dataset.t); else fillFrame(el.dataset.t)};
ACT['sf-fill-ok'] = el=>{closeModal(); fillFrame(el.dataset.x)};
function fillFrame(t){
  const ta=$('#ss'); let v=ta.value.includes('___')?ta.value:SENTENCE_FRAMES[SF.i][0];
  t.split('/').forEach(p=>v=v.replace('___',p.trim()));
  // khung người học đã tự sửa (còn ___) thì sau khi điền vẫn là câu của họ
  if(!ta.value.includes('___')||!ownSentence(ta.value)) SF.auto=v;
  ta.value=v; S.drafts.sentence=v; save();
  if(!v.includes('___')) speak(v);
}
ACT['sent-send'] = ()=>{
  const s=$('#ss').value.trim(), w=$('#sw')?$('#sw').value.trim():'', F=SF.i!=null&&(SF.mode||(isBeginner()?'frame':'free'))==='frame'?SENTENCE_FRAMES[SF.i]:null;
  if(!s) return toast('Bạn hãy viết một câu trước nhé.');
  if(s.includes('___')) return toast('Còn chỗ trống ___ chưa điền — bấm một gợi ý hoặc tự gõ nhé.');
  if(s.length>500) return toast('Câu hơi dài — tối đa 500 ký tự.');
  runAI($('#sres'),
`${tutor()}
Học viên đặt câu tiếng Anh${w?` với từ "${w}"`:''}${F?` theo khung "${F[0]}"`:''}: "${s}"
Hãy sửa lỗi (ngữ pháp, thì, mạo từ, giới từ, đuôi -s/-ed, từ vựng, chính tả). Giữ nguyên ý của học viên. Nếu câu đúng thì khen ngắn và gợi ý cách nói tự nhiên hơn.
Trả về JSON: {"correct":true hoặc false,"corrected":"câu đã sửa","errors":[{"wrong":"đoạn sai, chép nguyên văn từ câu gốc","right":"đoạn đúng","type":"grammar|vocab|spelling","explain":"giải thích tiếng Việt ngắn"}],"better":"câu tự nhiên hơn ở band ${S.settings.band}","vi":"nghĩa tiếng Việt của câu đã sửa","pron":[{"word":"từ trong câu dễ đọc sai","ipa":"/.../","tip":"mẹo tiếng Việt"}],"tip":"một lời khuyên ngắn"}`,
  (d,box)=>{
    renderFix(d,s,box);
    const t=today(); t.sent=(t.sent||0)+1;
    (d.errors||[]).forEach(e=>addMistake(e.type==='grammar'?'gram':'vocab',e.wrong||'',e.right||'',e.explain||'',e.right));
    (d.pron||[]).forEach(p=>addMistake('pron','',`${p.word} ${p.ipa||''}`.trim(),p.tip||'',p.word));
    S.drafts.sentence=''; SF.auto=s;
    stat('sentence',!!d.correct);
    if(t.sent>=2) complete('sent');
  });
};
function renderFix(d,orig,box){
  const errs=Array.isArray(d.errors)?d.errors:[], pron=Array.isArray(d.pron)?d.pron:[];
  let marked=esc(orig);
  errs.forEach(e=>{const w=esc(e.wrong||''); if(w&&marked.includes(w)) marked=marked.replace(w,()=>`<mark class="bad">${w}</mark>`)});
  const fixed=d.corrected||orig;
  box.innerHTML=`<div class="fb ${d.correct?'ok':'no'}">${d.correct?'✓ Câu đúng rồi! 👏':'Có vài chỗ cần sửa — xem bên dưới nhé.'}</div>
  <dl class="kv"><dt>Câu của bạn</dt><dd class="en">${marked}</dd>
  <dt>Câu đã sửa</dt><dd><b class="en">${esc(fixed)}</b> ${sayBtn(fixed)}<div class="vi">${esc(d.vi||'')}</div></dd></dl>
  ${errs.map(e=>dongLoi(e,` <span class="tag">${e.type==='grammar'?'Ngữ pháp':e.type==='spelling'?'Chính tả':'Từ vựng'}</span>`)).join('')}
  ${d.better?`<dl class="kv"><dt>Cách nói hay hơn (band ${esc(S.settings.band)})</dt><dd><span class="en">${esc(d.better)}</span> ${sayBtn(d.better)}</dd></dl>`:''}
  ${pron.length?`<dl class="kv"><dt>Từ dễ đọc sai</dt>${pron.map(p=>`<dd><b class="en">${esc(p.word)}</b> <span class="ipaf">${esc(p.ipa)}</span> ${sayBtn(p.word)} ${esc(p.tip)}</dd>`).join('')}</dl>`:''}
  ${d.tip?`<p class="muted">💡 ${esc(d.tip)}</p>`:''}`;
}
ACT.lv = el=>{VL.lv=el.dataset.lv; VL.tp=''; VL.q=''; VL.n=60};
