// Trang chủ và trang Luyện: PAGES.home, PAGES.practice.

/* =====================================================================
   TRANG CHỦ & LUYỆN TẬP
   ===================================================================== */
PAGES.home = ()=>{
  const s=S.settings, t=today(), lvI=LEVELS.indexOf(s.level), due=dueWords().length, rot=rotToday();
  const mins=Math.round(S.minutes[dayKey(dayNum())]||0), can=TASKS.filter(k=>!k.tuyChon), doneN=can.filter(k=>t.done[k.k]).length;
  const openMistakes=S.mistakes.filter(m=>!m.done).length;
  const h=new Date().getHours(), buoi=h<4||h>=18?'tối':h<11?'sáng':h<13?'trưa':'chiều';
  const sub = k=>k.k==='review'?(due?due+' từ đến hạn':'Chưa có từ đến hạn')
    : k.k==='sent'?`Tùy chọn, cần mã gia sư AI · ${t.sent||0}/2 câu`
    : k.k==='pron'?(nextLesson()==null?'Bài nghe đoán âm':`Bài ${nextLesson()+1}: ${PRON_LESSONS[nextLesson()].t}`)
    : k.k==='rot'?'Xoay vòng mỗi ngày, mở dần theo trình độ' : k.d||'';
  return `<div class="stack">
  <div class="chao"><h2>Chào buổi ${buoi}!</h2><p class="muted">${new Date().toLocaleDateString('vi-VN',{weekday:'long',day:'numeric',month:'long'})} · đã xong ${doneN}/${can.length} việc hôm nay</p></div>
  ${nn1Home()}
  ${s.level==='Pre-A1'?starterCard():''}
  <section class="card hero">
    <div class="row between" style="align-items:flex-start;gap:18px">
      <div style="flex:1;min-width:220px">
        <h2>Mục tiêu <i>IELTS ${esc(s.band)}</i></h2>
        <p class="muted" style="margin:6px 0 12px">Trong ${esc(s.months)} tháng · Trình độ hiện tại: <b>${esc(s.level)}</b> · <a href="#/settings">Đổi</a></p>
        <div class="row"><div class="streak">🔥 <b>${streak()}</b> ngày liên tiếp</div><span class="tag gold">⏱ ${mins}/${DAILY_GOAL} phút hôm nay</span></div>
      </div>
      ${ring(learnedCount(),WORDS.length,'từ đã thuộc')}
    </div>
    <div class="small muted" style="margin:16px 0 6px">Lộ trình CEFR → IELTS</div>
    <div class="road">${ROADMAP.map((r,i)=>`<div class="${i===lvI?'on':i<lvI?'done':''}"><b>${r[0]}</b>${r[1]}</div>`).join('')}</div>
  </section>
  <section class="card">
    <div class="row between"><h3>Việc hôm nay · ~30 phút</h3><span class="tag ${doneN===can.length?'ok':''}">${doneN}/${can.length}</span></div>
    ${TASKS.map(k=>{
      const title=k.k==='rot'?'Kỹ năng hôm nay: '+rot.t:k.t, go=k.k==='rot'?rot.go:k.k==='pron'?pronGo():k.go;
      return `<a class="task ${t.done[k.k]?'done':''}" href="${go}"><span class="ck">${t.done[k.k]?ICON.check:''}</span><span><b class="tt">${title}</b><br><span class="small muted">${k.k==='review'&&k.tuyChon?'Hôm nay không cần ôn':sub(k)}</span></span><span class="min">${k.min}'</span></a>`;
    }).join('')}
  </section>
  <section class="grid g3">
    <a class="tile" href="#/pron/ipa"><span class="ic">🔤</span><b>Bảng IPA</b><span class="small muted">44 âm, bấm để nghe</span></a>
    <a class="tile" href="#/vocab/list"><span class="ic">📚</span><b>Kho từ vựng</b><span class="small muted">${WORDS.length} từ theo cấp và chủ đề</span></a>
    <a class="tile" href="#/progress"><span class="ic">📒</span><b>Sổ lỗi hay mắc</b><span class="small muted">${openMistakes} lỗi cần ôn</span></a>
  </section>
  </div>`;
};

PAGES.practice = ()=>{
  const open=[
    ['🩺','Ôn thi NN',`Lộ trình ${HP.PLAN.length} buổi, luyện theo Unit, thi thử`,'#/'+HP.id],
    ['🌱','Nhập môn','Chữ cái, đánh vần, những từ đầu tiên','#/start'],
    ['👄','Lộ trình phát âm','10 bài từ dễ đến khó',pronGo()],
    ['🔊','Nghe đoán âm','Phân biệt ship/sheep, think/sink…','#/pron/quiz'],
    ['🃏','Ôn flashcard',dueWords().length+' từ đến hạn hôm nay','#/vocab/review'],
    ['✨','5 từ mới','Học, nghe và kiểm tra nhanh','#/vocab/new'],
    ['✍️','Đặt câu cho gia sư sửa','AI sửa và giải thích bằng tiếng Việt','#/vocab/sentence'],
    ['🎧','Nghe → chọn từ','Luyện tai với từ đã học','#/vocab/review/lw'],
    ['〰️','Âm cuối & -s/-ed','Không nuốt âm cuối nữa','#/pron/endings'],
    ['🎵','Trọng âm & ngữ điệu','Nhấn đúng âm tiết, lên xuống giọng','#/pron/stress'],
  ];
  const soon=[['📐','Ngữ pháp','Giai đoạn 2'],['📝','Viết IELTS','Giai đoạn 2'],['🗣️','Nói IELTS','Giai đoạn 2'],['🎧','Nghe IELTS','Giai đoạn 3'],['📖','Đọc IELTS','Giai đoạn 3']];
  return `<div class="stack">
    <div class="grid g3">${open.map(([i,t,d,h])=>`<a class="tile" href="${h}"><span class="ic">${i}</span><b>${t}</b><span class="small muted">${d}</span></a>`).join('')}</div>
    <h3 style="margin-top:24px">Sắp mở</h3>
    <div class="grid g3">${soon.map(([i,t,d])=>`<div class="tile lock"><span class="ic">${i}</span><b>${t}</b><span class="small muted">🔒 ${d}</span></div>`).join('')}</div>
  </div>`;
};
