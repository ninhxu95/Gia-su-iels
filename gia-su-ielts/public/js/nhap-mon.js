// Trang Nhập môn (Pre-A1): PAGES.start và hướng dẫn lần đầu (showOnboard).

/* =====================================================================
   NHẬP MÔN (Pre-A1) + HƯỚNG DẪN LẦN ĐẦU
   ===================================================================== */
const PRE_WORDS = WORDS.filter(w=>w.lv==='Pre-A1');
function starterSteps(){
  const pron3=[0,1,2].filter(i=>S.pronDone[i]).length, seen=PRE_WORDS.filter(w=>S.words[w.w]).length;
  return [
    ['Bảng chữ cái',(S.starter.alphabet||0)>=8,'#/start/alphabet',`Nghe và nhận ra 26 chữ cái${S.starter.alphabet?` · tốt nhất ${S.starter.alphabet}/10`:''}`],
    ['Nghe đánh vần',(S.starter.spell||0)>=6,'#/start/spell',`Nghe máy đánh vần, chọn đúng từ${S.starter.spell?` · tốt nhất ${S.starter.spell}/8`:''}`],
    ['Phát âm bài 1–3',pron3===3,'#/pron/path/'+Math.min(pron3,2),`${pron3}/3 bài`],
    ['Những từ đầu tiên',seen>=20,'#/start/words',`${seen}/${PRE_WORDS.length} từ đã học (cần 20)`],
    ['Câu đầu tiên',(S.stats.sentence?.t||0)>=2,'#/vocab/sentence','Tùy chọn, cần mã gia sư AI · Ghép 2 câu theo khung mẫu cho gia sư sửa'],
  ];
}
function starterCard(){
  const steps=starterSteps(), can=steps.slice(0,4), done=can.filter(s=>s[1]).length; // bước 5 cần mã gia sư AI nên không bắt buộc
  return `<section class="card"><div class="row between"><h3>🌱 Nhập môn · bắt đầu từ đây</h3><span class="tag ${done===can.length?'ok':'gold'}">${done}/${can.length}</span></div>
  <p class="small muted" style="margin:4px 0 4px">Làm lần lượt từ trên xuống. Xong 4 bước đầu là bạn sẵn sàng lên cấp A1.</p>
  ${steps.map(([t,ok,go,d],i)=>`<a class="task ${ok?'done':''}" href="${go}"><span class="ck">${ok?ICON.check:i+1}</span><span><b class="tt">${t}</b><br><span class="small muted">${d}</span></span><span class="min">→</span></a>`).join('')}
  ${done===can.length?'<div class="row" style="margin-top:10px"><button class="btn pri" data-act="level-up">🎉 Lên cấp A1</button></div>':''}</section>`;
}
ACT['level-up'] = ()=>{S.settings.level='A1'; save(); toast('Chúc mừng! Bạn đã lên cấp A1 🎉',4000); render()};

const START_TABS = [['steps','Các bước'],['alphabet','Bảng chữ cái'],['spell','Đánh vần'],['words','Từ đầu tiên']];
const START = {};
const preDem = list=>{const seen=list.filter(w=>S.words[w.w]).length; return `<span class="tag ${seen===list.length?'ok':''}">${seen}/${list.length}</span>`}; // số từ đã học của một nhóm
PAGES.start = a=>{const t=START[a[0]]?a[0]:'steps'; return tabs('start',START_TABS,t)+START[t]()};

START.steps = ()=>`<div class="stack">${starterCard()}
  <div class="card"><h3>Mẹo cho người mới</h3><ul style="margin:6px 0 0;padding-left:20px">
    <li>Học ít mà đều: 20–30 phút mỗi ngày tốt hơn 3 tiếng một lần.</li>
    <li>Luôn <b>nghe trước, nói theo sau</b>. Nói to, đừng đọc thầm.</li>
    <li>Đừng sợ sai — lỗi được ghi vào <a href="#/progress">Sổ lỗi</a> để ôn lại.</li>
    <li>Chưa quen IPA? Cứ để IPA bật, nhìn dần sẽ quen. Xem thêm <a href="#/docs">giải thích thuật ngữ</a>.</li>
  </ul></div></div>`;

// ---- bảng chữ cái ----
const letterSay = L=>`${L}.`;
START.alphabet = ()=>`<div class="card" id="abcInfo" style="position:sticky;top:calc(env(safe-area-inset-top) + 66px);z-index:5"><b>Bấm vào chữ để nghe tên chữ và một từ ví dụ.</b> <span class="muted">Chấm vàng = chữ người Việt hay đọc nhầm.</span></div>
  <div class="ipagrid" style="margin-top:14px">${ALPHABET.map(([L,ipa,w,tip],i)=>`<button class="ipac ${tip?'hard':''}" data-act="abc" data-i="${i}" aria-pressed="false"><span class="s en">${L}${L.toLowerCase()}</span><span class="ipa">${ipa}</span><span class="w">${w}</span></button>`).join('')}</div>
  <div class="card" style="margin-top:14px"><h3>Kiểm tra: nghe chữ cái</h3><p class="small muted" style="margin:4px 0 10px">10 câu. Máy đọc tên một chữ, bạn chọn chữ đúng. Đạt 8/10 là qua.</p><button class="btn pri" data-act="abc-quiz">▶ Bắt đầu</button></div>${quizCard()}`;
ACT.abc = el=>{
  const [L,ipa,w,tip]=ALPHABET[+el.dataset.i];
  speak(`${L}. ${w}.`);
  document.querySelectorAll('.ipac.sel').forEach(x=>{x.classList.remove('sel'); x.setAttribute('aria-pressed','false')});
  el.classList.add('sel'); el.setAttribute('aria-pressed','true');
  $('#abcInfo').innerHTML=`<div class="row" style="flex-wrap:nowrap"><span class="en" style="font-size:44px;color:var(--pd);line-height:1">${L}${L.toLowerCase()}</span><div style="flex:1"><span class="ipaf">${ipa}</span> · <b class="en">${w}</b><div class="small">${tip||'Đọc giống cách viết IPA bên cạnh.'}</div></div>${sayBtn(letterSay(L))}${checkBtn(w)}</div>`;
};
ACT['abc-quiz'] = ()=>launch(()=>({title:'Nghe chữ cái', can:8, tiep:()=>'#/start/spell',
  items:pick(ALPHABET,10).map(([L,ipa])=>{const all=shuffle([L,...pick(ALPHABET.filter(x=>x[0]!==L).map(x=>x[0]),3)]); return {q:'<span class="muted">Bạn nghe thấy chữ nào?</span>',opts:all.map(x=>`<span class="en" style="font-size:26px">${x}</span>`),ans:all.indexOf(L),say:letterSay(L),auto:true,L,explain:`Chữ <b class="en">${L}</b> đọc là <span class="ipaf">${ipa}</span>`}}),
  onAnswer:(it,ok)=>{stat('pron',ok); if(!ok) addMistake('pron','','Chữ '+it.L,'Nghe nhầm tên chữ cái',letterSay(it.L))},
  onDone:score=>{S.starter.alphabet=Math.max(S.starter.alphabet||0,score); save(); rotDone('letters')}}));

// ---- đánh vần ----
const spellOut = w=>w.toUpperCase().split('').join(', ')+'.';
START.spell = ()=>`<div class="grid g2">
  <div class="card"><h3>Đánh vần là gì?</h3><p class="small">Người bản xứ hay hỏi <span class="en">"How do you spell it?"</span> (Viết thế nào?) và đọc từng chữ cái: <span class="en">cat → C, A, T</span>. Khi đi thi IELTS Listening, bạn sẽ phải nghe đánh vần tên người, tên đường.</p>
    <div class="row">${['cat','book','name'].map(w=>`<button class="btn ghost sm" data-act="say" data-t="${spellOut(w)}" data-rate="0.7"><span class="en">${w}</span> → ${w.toUpperCase().split('').join('-')}</button>`).join('')}</div></div>
  <div class="card"><h3>Đánh vần tên bạn</h3><p class="small muted" style="margin:4px 0 8px">Gõ tên (không dấu) rồi nghe máy đánh vần. Nhắc lại theo nhé.</p>
    <div class="row" style="flex-wrap:nowrap"><input type="text" id="myname" aria-label="Tên của bạn (không dấu)" placeholder="vd: Lan" autocapitalize="words" autocomplete="off"><button class="btn" data-act="spell-name">${ICON.sound} Nghe</button></div></div>
  <div class="card"><h3>Kiểm tra: nghe đánh vần</h3><p class="small muted" style="margin:4px 0 10px">8 câu. Máy đánh vần từng chữ, bạn chọn từ đúng. Đạt 6/8 là qua.</p><button class="btn pri" data-act="spell-quiz">▶ Bắt đầu</button></div>
</div>${quizCard()}`;
ACT['spell-name'] = ()=>{const v=($('#myname').value||'').replace(/[đĐ]/g,'d').normalize('NFD').replace(/[^a-z]/gi,''); if(!v) return toast('Bạn gõ tên trước nhé.'); speak(spellOut(v),{rate:0.7})};
ACT['spell-quiz'] = ()=>launch(()=>({title:'Nghe đánh vần', can:6, tiep:pronGo,
  items:pick(SPELL_WORDS,8).map(w=>{const all=shuffle([w,...pick(SPELL_WORDS.filter(x=>x!==w),3)]); return {q:'<span class="muted">Máy đang đánh vần từ nào?</span>',opts:all.map(x=>`<span class="en">${x}</span>`),ans:all.indexOf(w),say:spellOut(w),auto:true,sayAfter:w,w,explain:`<b class="en">${w}</b> = ${w.toUpperCase().split('').join(' – ')}`}}),
  onAnswer:(it,ok)=>{stat('pron',ok); if(!ok) addMistake('vocab','',`${it.w} = ${it.w.toUpperCase().split('').join('-')}`,'Nghe nhầm khi đánh vần',spellOut(it.w))},
  onDone:score=>{S.starter.spell=Math.max(S.starter.spell||0,score); save(); rotDone('spell')}}));

// ---- những từ đầu tiên ----
START.words = ()=>{
  const groups={}; PRE_WORDS.forEach(w=>(groups[w.tp]=groups[w.tp]||[]).push(w));
  return `<p class="muted small" style="margin-top:0">Học từng nhóm: nghe → nhắc lại${SR?' → bấm 🎤 nói thử':''} → bấm "Học nhóm này" để làm bài và đưa từ vào lịch ôn.</p>
  <div class="grid g2">${Object.entries(groups).map(([tp,list])=>`<div class="card"><div class="row between"><h3>${TOPICS[tp]}</h3><span id="pre-${tp}">${preDem(list)}</span></div>
    ${list.map(w=>`<div class="wrow" data-act="word" data-w="${esc(w.w)}"><span class="sdot ${S.words[w.w]?(S.words[w.w].s>=LEARNED_AT?'m':'l'):''}"></span><button class="m" data-act="word" data-w="${esc(w.w)}"><b class="en">${esc(w.w)}</b> <span class="ipa">${esc(w.ipa)}</span><span class="vi">${esc(w.vi)}</span></button>${sayBtn(w.w)}</div>`).join('')}
    <div class="row" style="margin-top:10px"><button class="btn pri sm" data-act="pre-quiz" data-tp="${tp}">Học nhóm này</button></div></div>`).join('')}</div>${quizCard()}`;
};
ACT['pre-quiz'] = el=>{const list=PRE_WORDS.filter(w=>w.tp===el.dataset.tp); launch(()=>({title:TOPICS[el.dataset.tp],items:shuffle(list).map(w=>vItem(w,Math.random()<.5?'lw':'mw')),onAnswer:(it,ok)=>grade(it.w,ok),onDone:()=>{$('#pre-'+el.dataset.tp).innerHTML=preDem(list); complete('new')}}))};

// ---- hướng dẫn lần đầu ----
function showOnboard(step){
  const s=S.settings, dots=`<div class="dots">${[0,1,2].map(i=>`<i class="${i===step?'on':''}"></i>`).join('')}</div>`;
  const nav=(back,next)=>`<div class="row" style="margin-top:16px">${back!=null?`<button class="btn ghost" data-act="ob" data-to="${back}">← Quay lại</button>`:''}${next}</div>`;
  const body=[
    `<div style="font-size:48px">🌷</div><h2>Chào mừng bạn!</h2><p>Đây là gia sư tiếng Anh của riêng bạn: đi từ con số 0 đến IELTS, mỗi ngày khoảng 30 phút.</p>
     <ul style="padding-left:20px"><li>🔊 Bấm nút loa để nghe máy đọc. Nút 🐢 để nghe chậm.</li>${SR?'<li>🎤 Bấm "Nói thử" để máy kiểm tra bạn phát âm đúng chưa.</li>':''}<li>✨ Gia sư AI sửa câu và giải thích bằng tiếng Việt.</li><li>📒 Lỗi sai tự vào Sổ lỗi để ôn lại.</li></ul>
     ${nav(null,'<button class="btn pri" data-act="ob" data-to="1">Tiếp →</button>')}`,
    `<h2>Bạn đang ở đâu?</h2><p class="muted small">Chọn câu đúng với bạn nhất. Sau này đổi lại được trong Cài đặt.</p>
     ${PLACEMENT.map(([lv,d])=>`<button class="choice ${s.level===lv?'on':''}" data-act="ob-lv" data-lv="${lv}" aria-pressed="${s.level===lv}"><b>${lv}</b> — ${d}</button>`).join('')}
     <div class="grid g2" style="margin-top:10px"><div class="field"><label for="ob-band">Band IELTS mục tiêu</label><select id="ob-band" data-set="band">${BANDS.map(b=>`<option ${b===s.band?'selected':''}>${b}</option>`).join('')}</select></div>
     <div class="field"><label for="ob-months">Trong bao nhiêu tháng?</label><input id="ob-months" type="number" inputmode="numeric" min="1" max="36" data-set="months" value="${esc(s.months)}"></div></div>
     ${nav(0,'<button class="btn pri" data-act="ob" data-to="2">Tiếp →</button>')}`,
    `<h2>Mỗi ngày học thế nào?</h2><ol style="padding-left:20px"><li>Mở <b>Trang chủ</b> → làm lần lượt <b>Việc hôm nay</b> (~30 phút).</li><li>Nút <b>IPA</b> và <b>VI</b> trên cùng dùng để ẩn/hiện phiên âm và bản dịch.</li><li>Trên iPhone/iPad: gạt tắt chế độ im lặng để nghe được tiếng.</li><li>Cài app lên màn hình chính: xem trang <b>Tài liệu</b>.</li></ol>
     ${s.level==='Pre-A1'?'<div class="soft small">Bạn sẽ bắt đầu ở <b>Nhập môn</b>: bảng chữ cái → đánh vần → phát âm → những từ đầu tiên → câu đầu tiên.</div>':''}
     ${nav(1,'<button class="btn pri" data-act="ob-done">Bắt đầu học 🚀</button>')}`,
  ][step];
  openModal(dots+body);
}
ACT.ob = el=>showOnboard(+el.dataset.to);
ACT['ob-lv'] = el=>{S.settings.level=el.dataset.lv; save(); render(); showOnboard(1); $('#modal .choice.on').focus()};
ACT['ob-done'] = ()=>{
  S.onboarded=true; save(); closeModal();
  const to=S.settings.level==='Pre-A1'?'#/start':'#/home';
  if(location.hash===to) render(); else location.hash=to;
};
