// Lõi ứng dụng: hằng số, lưu trữ (giaSuIELTS.v1), giọng đọc, micro, gia sư AI,
// giao diện chung, điều hướng (PAGES, ACT) và bộ câu hỏi dùng chung.

/* =====================================================================
   LÕI ỨNG DỤNG
   ===================================================================== */
const LEVELS = ['Pre-A1','A1','A2','B1','B2'];
const BANDS = ['4.0','4.5','5.0','5.5','6.0','6.5','7.0','7.5']; // band mục tiêu chọn được (Cài đặt, hướng dẫn lần đầu)
const ROADMAP = [
  ['Pre-A1','~2.0–3.0','Bảng chữ cái, IPA, chào hỏi, số đếm'],
  ['A1','3.0–3.5','Câu đơn, to be, hiện tại đơn, từ vựng hằng ngày'],
  ['A2','3.5–4.5','Quá khứ, tương lai, so sánh, kể chuyện ngắn'],
  ['B1','4.5–5.5','Điều kiện, bị động, nêu và giải thích ý kiến'],
  ['B2','5.5–6.5','Viết học thuật, tranh luận, từ vựng chủ đề IELTS'],
];
const INTERVALS = [1,2,4,7,15,30];
const LEARNED_AT = 3; // "đã thuộc" khi đã qua mốc ôn 4 ngày
const DAILY_GOAL = 30;
const SKILLS = {pron:'Phát âm',vocab:'Từ vựng',sentence:'Đặt câu',grammar:'Ngữ pháp',writing:'Viết',speaking:'Nói',listening:'Nghe',reading:'Đọc'};
const MISTAKE_TYPES = {pron:'Phát âm',vocab:'Từ vựng / chính tả',gram:'Ngữ pháp',read:'Đọc hiểu',med:'Thuật ngữ Y'};
const TASKS = [
  {k:'pron',min:5,t:'Luyện phát âm'},
  {k:'review',min:7,t:'Ôn từ đến hạn',go:'#/vocab/review',get tuyChon(){return !today().done.review&&!dueWords().length}}, // không có từ đến hạn thì không tính vào số việc phải xong
  {k:'new',min:6,t:'5 từ mới',d:'Học theo chủ đề, nghe và kiểm tra',go:'#/vocab/new'},
  {k:'sent',min:5,t:'Đặt 2 câu cho gia sư sửa',go:'#/vocab/sentence',tuyChon:true}, // cần mã gia sư AI: không tính vào số việc phải xong
  {k:'rot',min:8,t:'Kỹ năng hôm nay'},
];
// Kỹ năng xoay vòng, mở dần theo trình độ (min/max = chỉ số trong LEVELS)
const ROTATION = [
  {id:'letters',t:'Nghe chữ cái',go:'#/start/alphabet',min:0,max:0},
  {id:'spell',t:'Nghe đánh vần',go:'#/start/spell',min:0,max:1},
  {id:'listen',t:'Nghe → chọn từ',go:'#/vocab/review/lw',min:0},
  {id:'endings',t:'Âm cuối & đuôi -s/-ed',go:'#/pron/endings',min:1},
  {id:'stress',t:'Trọng âm & ngữ điệu',go:'#/pron/stress',min:2},
];

const $ = (s,r=document)=>r.querySelector(s);
const esc = s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick = (a,n)=>shuffle(a).slice(0,n);
const dayNum = (d=new Date())=>Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5);
const dayKey = n=>new Date(n*864e5).toISOString().slice(0,10);

// ---------- từ vựng ----------
const WORDS = [], WMAP = {};
WORD_LISTS.forEach(g=>g.words.trim().split('\n').forEach(line=>{
  const [w,ipa,pos,vi] = line.split('|').map(s=>s.trim());
  if(!w || WMAP[w.toLowerCase()]) return;
  const o = {w,ipa,pos,vi,lv:g.level,tp:g.topic};
  WORDS.push(o); WMAP[w.toLowerCase()] = o;
}));
const DMAP = {};
WORD_DETAILS.forEach(([w,ex,exVi,col,fam,conf])=>DMAP[w]={ex,exVi,col,fam,conf});

// ---------- lưu trữ ----------
const KEY = 'giaSuIELTS.v1';
const DEFAULTS = {settings:{band:'6.0',months:12,level:'Pre-A1',accent:'en-GB',voice:'',rate:0.8,theme:'light',ipa:true,vi:true},
  onboarded:false,starter:{},pronDone:{},words:{},aiCards:{},mistakes:[],stats:{},minutes:{},days:[],today:{},drafts:{}};
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}}
const dungS = d=>Object.assign(JSON.parse(JSON.stringify(DEFAULTS)), d, {settings:{...DEFAULTS.settings,...(d.settings||{})}});
const S = dungS(load());
let banLuu = JSON.stringify(S); // bản tab này đọc hoặc ghi gần nhất, để biết tab khác có lưu gì mới không
function save(){try{const t=JSON.stringify(S); localStorage.setItem(KEY,t); banLuu=t}catch(e){toast('Không lưu được tiến độ (bộ nhớ trình duyệt đầy hoặc bị chặn).')}}
// Lưu gộp: nhiều lần gọi gần nhau chỉ ghi localStorage một lần, sau 500ms (dùng cho chỗ gọi dày: gõ phím, đếm phút).
// Khi ẩn trang hoặc rời trang thì hủy hẹn giờ và lưu ngay để không mất dữ liệu.
let saveTimer=null;
function saveSoon(){clearTimeout(saveTimer); saveTimer=setTimeout(()=>{saveTimer=null; save()},500)}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){clearTimeout(saveTimer); saveTimer=null; save()}});
addEventListener('pagehide',()=>{clearTimeout(saveTimer); saveTimer=null; save()});
// Hai tab cùng mở: tab khác vừa lưu thì nạp lại S, nếu không lần lưu sau của tab này sẽ ghi đè mất tiến độ của tab kia.
// Nghe thêm lúc tab hiện lại, vì điện thoại có thể tạm dừng tab nền nên sự kiện storage không tới.
addEventListener('storage',e=>{if(e.key===KEY) dongBo()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible') dongBo()});
function dongBo(){
  let t, d;
  try{t=localStorage.getItem(KEY); d=JSON.parse(t)}catch(e){return}
  if(!d||t===banLuu) return; // khóa bị xóa hoặc hỏng: giữ tiến độ đang có trong tab này
  banLuu=t;
  for(const k in S) delete S[k];
  Object.assign(S,dungS(d));
  const o=document.activeElement;
  if(saveTimer&&o.matches('input,textarea')) o.dispatchEvent(new Event('input')); // chữ vừa gõ chưa kịp lưu: ghi lại vào S mới
  applyPrefs(); renderTools();
  if(!dangLamDo()) render(); // đang làm dở thì chỉ nạp số liệu, trang tự vẽ lại khi chuyển trang
}
// Trang đang có việc mà render() sẽ làm mất: bài trắc nghiệm, micro, hộp thoại, thi nói thử, đang phát hội thoại,
// gia sư đang trả lời hoặc đã trả lời, chữ gõ dở.
const dangLamDo = ()=>!!(Q||MIC||$('#modalT')||$('#noi-clock,#ng-play:not(.pri),#view .loading,#view .aibox:not(:empty)')
  ||[...document.querySelectorAll('#view input,#view textarea')].some(x=>x.value!==x.defaultValue));

const card = w=>Object.assign({}, WMAP[String(w).toLowerCase()], DMAP[w], S.aiCards[w]);
const learnedCount = lv=>WORDS.filter(w=>(!lv||w.lv===lv) && (S.words[w.w]?.s>=LEARNED_AT)).length;
const dueWords = ()=>WORDS.filter(w=>S.words[w.w] && S.words[w.w].due<=dayNum());
const lvIdx = ()=>Math.max(0,LEVELS.indexOf(S.settings.level));
const isBeginner = ()=>lvIdx()<=1;
function rotToday(){const i=lvIdx(), list=ROTATION.filter(r=>i>=r.min&&(r.max==null||i<=r.max)); return list[dayNum()%list.length]}
const nextLesson = ()=>{const i=PRON_LESSONS.findIndex((_,k)=>!S.pronDone[k]); return i<0?null:i};
const pronGo = ()=>{const i=nextLesson(); return i==null?'#/pron/quiz':'#/pron/path/'+i};

function today(){const k=dayKey(dayNum()); if(S.today.date!==k) S.today={date:k,done:{},sent:0}; return S.today}
function touchDay(){const k=dayKey(dayNum()); if(!S.days.includes(k)){S.days.push(k); if(S.days.length>400) S.days=S.days.slice(-400)}}
function streak(){const set=new Set(S.days); let n=dayNum(); if(!set.has(dayKey(n))) n--; let c=0; while(set.has(dayKey(n))){c++;n--} return c}
function complete(k){const t=today(); if(t.done[k]) return; t.done[k]=true; touchDay(); save(); const task=TASKS.find(x=>x.k===k); toast('✓ Xong: '+(k==='rot'?rotToday().t:task.t)+' 🎉')}
function rotDone(id){if(rotToday().id===id) complete('rot')}
function stat(skill,ok){const s=S.stats[skill]||(S.stats[skill]={c:0,t:0}); s.t++; if(ok) s.c++; touchDay(); save()}
function addMistake(type,wrong,right,note,say){
  const m=S.mistakes.find(x=>x.type===type&&x.wrong===wrong&&x.right===right);
  if(m){m.n=(m.n||1)+1; m.done=false; m.ts=Date.now(); if(note) m.note=note}
  else S.mistakes.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),type,wrong,right,note:note||'',say:say||'',n:1,done:false,ts:Date.now()});
  if(S.mistakes.length>500) S.mistakes.length=500;
  save();
}
function grade(w,ok){
  const r=S.words[w]||(S.words[w]={s:0,due:0,ok:0,bad:0});
  if(ok){r.s=Math.min(r.s+1,INTERVALS.length); r.ok++}
  else {r.s=0; r.bad++; addMistake('vocab','',`${w} = ${card(w).vi}`,'Quên nghĩa — ôn lại thẻ từ này',w)}
  r.due=dayNum()+INTERVALS[Math.max(r.s-1,0)];
  stat('vocab',ok);
}

// Đếm phút học: cộng 15 giây mỗi lần nếu đang mở app và có thao tác trong 2 phút gần nhất
let lastAct=Date.now();
['pointerdown','keydown'].forEach(e=>addEventListener(e,()=>lastAct=Date.now(),{passive:true}));
setInterval(()=>{if(document.visibilityState==='visible' && Date.now()-lastAct<12e4){const k=dayKey(dayNum()); S.minutes[k]=Math.round(((S.minutes[k]||0)+0.25)*100)/100; saveSoon()}},15000);

// ---------- giọng đọc ----------
const TTS = 'speechSynthesis' in window;
let voices = [];
function loadVoices(){voices=TTS?speechSynthesis.getVoices():[]; veLaiCaiDat()}
const voicesFor = lang=>voices.filter(v=>v.lang.replace('_','-').toLowerCase().startsWith(lang.toLowerCase()));
// Giọng đọc chính: giọng đã chọn trong Cài đặt, không có thì giọng nâng cao, rồi giọng đầu tiên của máy.
function giongDoc(){const list=voicesFor(S.settings.accent); return list.find(x=>x.name===S.settings.voice)||list.find(x=>/enhanced|premium|natural/i.test(x.name))||list[0]}
// Trên iPhone/iPad chỉ gọi hàm này trực tiếp trong lượt bấm của người dùng.
function speak(text,opt={}){
  if(!TTS){toast('Trình duyệt này chưa hỗ trợ đọc tiếng Anh.'); return}
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text), v=giongDoc();
  u.lang=S.settings.accent;
  if(v) u.voice=v;
  u.rate=opt.rate||S.settings.rate;
  u.pitch=opt.pitch||1;
  speechSynthesis.speak(u);
}

// ---------- micro (giọng nói → chữ) ----------
// MIC_LOG: nhật ký chẩn đoán, chỉ bật khi địa chỉ có ?mic=log (vd /?mic=log#/pron).
// MIC_REUSE: true = dùng một đối tượng nhận giọng nói cho mọi lượt; false = tạo mới mỗi lượt.
// Chỉ đọc reuse khi có mic=log: ?mic=log&reuse=0 → false (để so hai cách trên iPhone); học viên bình thường luôn true.
const MIC_LOG = /(^|&)mic=log(&|$)/.test(location.search.slice(1));
const MIC_REUSE = !(MIC_LOG && /(^|&)reuse=0(&|$)/.test(location.search.slice(1)));
// MIC_REOPEN: tự mở lại micro khi onaudiostart đến quá nhanh (micro "giả"). ?mic=log&fast=0 → tắt (để so trên iPhone); không có mic=log thì luôn bật.
const MIC_REOPEN = !(MIC_LOG && /(^|&)fast=0(&|$)/.test(location.search.slice(1)));
const SR = window.SpeechRecognition||window.webkitSpeechRecognition;
// dai=true: lượt dài cho bài thi nói (xem listen).
const micBtn = (target,dai)=>SR?`<button class="btn ghost" data-act="mic" data-target="${target}"${dai?' data-dai="1"':''}>${ICON.mic} Nói</button>`:'';
// Nút "Nói thử": nói một từ/câu, máy nghe và so với mẫu
const checkBtn = t=>SR?`<button class="btn sm ghost" data-act="check" data-t="${esc(t)}">${ICON.mic} Nói thử</button>`:'';
const normSay = s=>String(s).toLowerCase().replace(/[^a-z' ]/g,' ').replace(/\s+/g,' ').trim();
// Mã lỗi của SpeechRecognition → câu dễ hiểu; mã khác dùng câu chung (other)
const MIC_ERR = {
  'not-allowed':'Bạn cần cho phép app dùng micro (trong cài đặt của trình duyệt).',
  'service-not-allowed':'Máy chưa cho nhận giọng nói. Trên iPhone/iPad, bật Siri và Đọc chính tả trong Cài đặt rồi thử lại.',
  'no-speech':'Máy chưa nghe thấy tiếng. Bạn nói to và gần micro hơn nhé.',
  'network':'Nhận giọng nói cần có mạng. Kiểm tra kết nối rồi thử lại nhé.',
  'audio-capture':'Micro đang bị app khác dùng hoặc chưa sẵn sàng, thử lại sau 1 giây.'
};
const micErr = (code,other)=>MIC_ERR[code]||other;
// Báo lỗi micro, thêm mã lỗi bằng chữ nhỏ ở cuối (để biết máy báo lỗi gì); msg: câu báo riêng (nếu có)
function micToast(code,other,msg){
  toast(msg||micErr(code,other),4500);
  const t=$('#toast .toast'); if(t){const s=document.createElement('small'); s.textContent=' (mã: '+code+')'; t.append(s)}
}

// Nhật ký micro (MIC_LOG). Không có ?mic=log thì không hiện khung, không ghi gì (mọi chỗ ghi đều viết dạng L&&L(...)).
// Dòng đầu (MIC_HEAD): chế độ reuse và phiên bản iOS; luôn đứng đầu, không bị Xóa hay đẩy ra khỏi 40 dòng.
let micLines = [], micBox = null, MIC_HEAD = '';
function micHead(){
  const ua=navigator.userAgent||'', m=ua.match(/(?:iPhone|iPad|iPod).*? OS (\d+(?:_\d+)*)/), v=ua.match(/Version\/([\d.]+)/);
  const os=m?'iOS '+m[1].replace(/_/g,'.'):(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1?'iPad (trình duyệt báo là Mac)':'không phải iOS');
  return 'reuse='+(MIC_REUSE?1:0)+(MIC_REOPEN?'':' · fast=0')+' · '+os+(v?' · Safari '+v[1]:'');
}
function mlog(T,s){
  micLines.push('#'+T.n+' +'+Math.round(performance.now()-T.t0)+'ms  '+s);
  if(micLines.length>40) micLines.shift();
  if(micBox) micBox.querySelector('pre').textContent=micLines.join('\n');
}
function micCopy(){
  const t=[MIC_HEAD].concat(micLines).join('\n'), done=()=>toast('Đã chép nhật ký micro');
  const old=()=>{const a=document.createElement('textarea'); a.value=t; a.setAttribute('readonly',''); a.style.cssText='position:fixed;top:0;opacity:0';
    document.body.append(a); a.select(); try{document.execCommand('copy'); done()}catch(e){} a.remove()};
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done,old); else old();
}
if(MIC_LOG){
  MIC_HEAD=micHead();
  micBox=document.createElement('div');
  micBox.style.cssText='position:fixed;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 66px);z-index:70;max-height:35vh;display:flex;flex-direction:column;background:rgba(20,14,16,.92);color:#fff;font:12px/1.4 ui-monospace,Menlo,monospace';
  const bt='style="min-height:36px;padding:4px 14px;border:0;border-radius:8px;background:#fff;color:#222;font:inherit"';
  micBox.innerHTML=`<div style="display:flex;gap:8px;align-items:center;padding:4px 8px"><b style="flex:1">Nhật ký micro</b><button type="button" data-mlog="xoa" ${bt}>Xóa</button><button type="button" data-mlog="chep" ${bt}>Chép</button></div><div style="padding:0 8px;opacity:.8">${esc(MIC_HEAD)}</div><pre style="margin:0;padding:0 8px 6px;overflow:auto;white-space:pre-wrap"></pre>`;
  micBox.addEventListener('click',e=>{const k=e.target.dataset&&e.target.dataset.mlog;
    if(k==='xoa'){micLines=[]; micBox.querySelector('pre').textContent=''} else if(k==='chep') micCopy()});
  document.body.append(micBox);
}

// Một lượt nghe, dùng chung cho nút "Nói" (ACT.mic) và "Nói thử" (ACT.check).
// onText(alts) được gọi đúng 1 lần mỗi lượt: alts[0] là câu nghe được, sau đó là các phương án khác (nếu có).
// Không nghe được gì thì báo lỗi; other = câu báo khi mã lỗi lạ.
// match(alts) (tùy chọn): câu tạm khớp thì dừng và xử lý ngay, không chờ im lặng (dùng cho "Nói thử").
// dai (tùy chọn, bài thi nói): cho nghỉ lấy hơi, chỉ dừng sau MIC_IDLE_DAI im lặng hoặc MIC_MAX_DAI; continuous=true để Chrome không tự chốt sau câu đầu.
// iPhone/iPad: start() phải chạy đồng bộ trong lượt bấm (không setTimeout trước start()).
// ms: im lặng sau câu nghe được thì dừng; tối đa một lượt; chờ onend thật sau stop(); micro đã mở mà chưa nghe thấy giọng thì dừng
const MIC_IDLE = 800, MIC_MAX = 7000, MIC_WAIT = 3000, MIC_DEAF = 5000;
const MIC_IDLE_DAI = 2500, MIC_MAX_DAI = 30000;
// iPhone: onaudiostart đến dưới MIC_FAST ms sau start() thì micro không thu thật (lượt hỏng) → mở lại một lần.
// Lần mở lại không có onaudiostart sau MIC_REWAIT ms thì coi như thất bại (không để nút treo tới 7 giây).
const MIC_FAST = 120, MIC_REWAIT = 2000;
// Micro "nóng": lượt trước vừa nghe được giọng thật (onspeechstart/onresult) chưa quá MIC_WARM_MS thì Safari còn giữ phiên âm thanh,
// onaudiostart nhanh ở lượt mới là thật → không mở lại (mở lại lúc này dễ bị từ chối vì không còn trong lượt bấm → báo fast-audiostart).
// Micro thật sự không thu thì vẫn còn hẹn 5 giây (MIC_DEAF) báo "Máy chưa nghe thấy giọng bạn".
const MIC_WARM_MS = 10000;
let MIC_HEARD = 0;    // performance.now() lần gần nhất nghe được giọng thật (0 = chưa có)
let MIC = null;       // lượt đang nghe (phía app): {b, stop, cancel}
let MIC_REC = null;   // đối tượng nhận giọng nói để dùng lại (khi MIC_REUSE)
let MIC_OPEN = null;  // đối tượng đã start() mà Safari chưa gọi onend thật; null = lượt trước đã kết thúc thật
let MIC_N = 0;        // số thứ tự lượt (chỉ dùng cho nhật ký)
function listen(b,onText,other,match,dai){
  const IDLE=dai?MIC_IDLE_DAI:MIC_IDLE;
  const T=MIC_LOG?{n:++MIC_N,t0:performance.now()}:null, L=T&&(s=>mlog(T,s));
  L&&L('bấm');
  // Bấm lại chính nút đang nghe: dừng sớm, dùng câu đã nghe. Bấm nút micro khác: hủy lượt cũ, không báo gì.
  if(MIC){if(MIC.b===b){MIC.stop(); return} MIC.cancel()}
  const old=b.innerHTML, prevOpen=!!MIC_OPEN;
  const warmMs=MIC_HEARD?Math.round(performance.now()-MIC_HEARD):-1, warm=warmMs>=0&&warmMs<MIC_WARM_MS;   // micro còn nóng từ lượt trước
  let r=null, reused=false, heard=[], err='', done=false, ended=false, byApp=false, cancelled=false, uiDone=false, idle=0, max=0;
  let stopping=false, heardAny=false, deaf=false, quiet=0;   // đã stop(); đã nghe thấy giọng; dừng vì 5 giây không nghe thấy; hẹn giờ 5 giây
  let reopened=false, audioOk=false, t1=0, wd=0;                   // đã mở lại (tối đa 1 lần mỗi lượt); đã có onaudiostart hợp lệ; lúc start() đối tượng hiện tại; hẹn chờ lần mở lại
  const clear=()=>{clearTimeout(idle); clearTimeout(max); clearTimeout(quiet); clearTimeout(wd)};
  // Trả nút về như cũ (chỉ 1 lần mỗi lượt, để không đè lên nút của lượt sau)
  const resetUI=()=>{if(uiDone) return; uiDone=true; b.classList.remove('nghe'); b.innerHTML=old; if(MIC===me) MIC=null};
  const abort=x=>{L&&L('abort()'); try{x.abort()}catch(e){}};
  // Dừng do app (hết giờ, im lặng, bấm lại): mã 'aborted' sau đó không tính là lỗi.
  // Không có onend thật sau MIC_WAIT thì tự kết thúc lượt (đối tượng vẫn được ghi là chưa onend).
  // Mỗi lượt chỉ stop() một lần; gọi lại (hết giờ, im lặng, bấm lại) thì bỏ qua.
  const stop=()=>{if(stopping) return; stopping=true; byApp=true; clearTimeout(idle); clearTimeout(quiet); L&&L('stop()'); try{r.stop()}catch(e){}
    setTimeout(()=>{if(!ended){L&&L('không có onend thật sau 3 giây: tự kết thúc'); abort(r); end()}},MIC_WAIT)};
  const deliver=()=>{if(done) return; done=true; clear(); resetUI(); onText(heard)};  // có kết quả: trả nút ngay
  const me={b,stop,cancel:()=>{cancelled=true; byApp=true; clear(); resetUI(); abort(r)}};
  const end=()=>{
    if(ended) return; ended=true; clear();
    if(cancelled) return;
    resetUI();
    if(done) return;
    if(heard.length) return deliver();                       // chưa có kết quả cuối: dùng câu tạm
    const code=err&&!(err==='aborted'&&byApp)?err:'no-speech';
    if(prevOpen&&(code==='no-speech'||code==='audio-capture')){
      L&&L('lượt trước chưa onend → báo micro chưa sẵn sàng');
      return micToast(code,other,'Micro chưa sẵn sàng sau lượt trước, đợi 2 giây rồi bấm lại nhé.');
    }
    if(deaf&&code==='no-speech') return micToast(code,other,'Máy chưa nghe thấy giọng bạn. Bấm lại và nói rõ một lần nữa nhé.');
    micToast(code,other);
  };
  // Mở lại thất bại: dừng ngay, trả nút, báo (không chờ 5 giây). onend sau đó của đối tượng không báo thêm vì ended=true.
  const failFast=()=>{if(ended) return; ended=true; byApp=true; clear(); resetUI(); abort(r); if(MIC_REC===r) MIC_REC=null;
    micToast('fast-audiostart',other,'Micro chưa sẵn sàng, bấm lại và nói nhé.')};
  // Mở lại một lần: bỏ đối tượng "giả", dùng đối tượng mới (đối tượng dùng lại cho lượt sau cũng đổi sang nó)
  // start() mới ném lỗi: đối tượng cũ vừa abort() chưa onend nên MIC_OPEN trả về nó (onend của nó sẽ xóa).
  const reopen=()=>{reopened=true; const a=r; abort(a); r=new SR(); if(MIC_REUSE) MIC_REC=r; L&&L('đối tượng mới (mở lại)'); wire(r);
    try{begin(r)}catch(e){if(MIC_OPEN===r) MIC_OPEN=a; L&&L('mở lại: start() lỗi '+e.name+' → dừng'); return failFast()}
    wd=setTimeout(()=>{if(!audioOk){L&&L('mở lại: '+MIC_REWAIT/1000+' giây không có onaudiostart → dừng'); failFast()}},MIC_REWAIT)};
  // Gắn các hàm xử lý của lượt này vào đối tượng x (đối tượng dùng lại thì gắn lại mỗi lượt)
  const wire=x=>{
    // Kiểm tra máy có onaudiostart trước khi gắn hàm (đối tượng dùng lại đã có thuộc tính do lượt trước gắn)
    if(x.__coAudio===undefined) x.__coAudio='onaudiostart' in x;
    const hasAudio=x.__coAudio;
    // Micro đã thu: đổi nút, và hẹn 5 giây nếu chưa nghe thấy giọng
    const ready=()=>{audioOk=true; clearTimeout(wd); if(ended||cancelled||done||stopping) return; b.innerHTML='🎙 Mời bạn nói'; b.classList.add('nghe');
      if(!heardAny&&!quiet) quiet=setTimeout(()=>{L&&L('hết 5 giây không nghe thấy'); deaf=true; stop()},MIC_DEAF)};
    const hearing=()=>{heardAny=true; MIC_HEARD=performance.now(); clearTimeout(quiet)};   // có onspeechstart hoặc onresult: hủy hẹn 5 giây, ghi lúc nghe được giọng
    // Sự kiện của đối tượng đã bị thay khi mở lại: chỉ ghi nhật ký, không đụng tới lượt (nút, báo lỗi, chấm)
    const stale=k=>{if(x===r) return false; L&&L(k+' (đối tượng cũ)'); return true};
    x.lang=S.settings.accent; x.interimResults=true; x.maxAlternatives=5; x.continuous=!!dai;
    x.onstart=()=>{if(stale('onstart')) return; L&&L('onstart'); if(!hasAudio) ready()};
    x.onaudiostart=()=>{
      if(stale('onaudiostart')) return; L&&L('onaudiostart');
      const ms=Math.round(performance.now()-t1);
      if(MIC_REOPEN&&ms<MIC_FAST&&!warm&&!ended&&!cancelled&&!done&&!stopping){
        if(!reopened){L&&L('audiostart quá nhanh ('+ms+' ms) → mở lại'); return reopen()}
        L&&L('lần mở lại vẫn audiostart quá nhanh ('+ms+' ms) → dừng'); return failFast();
      }
      if(MIC_REOPEN&&ms<MIC_FAST&&warm) L&&L('audiostart nhanh ('+ms+' ms) nhưng micro còn nóng (nghe được giọng '+(warmMs/1000).toFixed(1)+' giây trước) → không mở lại');
      ready();
    };
    x.onspeechstart=()=>{if(stale('onspeechstart')) return; L&&L('onspeechstart'); hearing()};
    if(L) ['soundstart','speechend','soundend','audioend'].forEach(k=>{x['on'+k]=()=>L('on'+k+(x===r?'':' (đối tượng cũ)'))});
    x.onresult=e=>{
      if(stale('onresult')) return;
      const R=Array.from(e.results);
      // Chrome Android ở lượt dài gửi mỗi kết quả lặp lại cả phần trước ("my", "my name"): kết quả sau chứa kết quả trước thì thay, không nối.
      const text=R.map(y=>y[0].transcript.trim()).reduce((a,t)=>dai&&t.toLowerCase().startsWith(a.toLowerCase())?t:a+' '+t,'').replace(/\s+/g,' ').trim();
      const fin=R.length>0&&R.every(y=>y.isFinal);
      L&&L('onresult "'+text+'" isFinal='+fin);
      // Nhật ký: mọi phương án và confidence máy trả về (để xem Safari có trả confidence thật không; '?' = không có)
      L&&R.forEach((y,i)=>L('  kết quả '+i+': '+Array.from(y).map(a=>'"'+a.transcript+'" '+(typeof a.confidence==='number'?a.confidence.toFixed(3):'?')).join(' | ')));
      hearing();
      if(!text||ended||done) return;
      const alts=R.length===1?Array.from(R[0]).map(a=>a.transcript.trim()).filter(Boolean):[text];
      heard=alts.length?alts:[text];
      if(fin&&(!dai||stopping)){deliver(); stop(); return}      // lượt dài: xong một câu vẫn nghe tiếp
      if(match&&match(heard)){L&&L('chấm sớm'); deliver(); stop(); return}
      if(stopping) return;                                     // đang chờ onend: onend sẽ dùng câu tạm
      clearTimeout(idle); idle=setTimeout(()=>{L&&L('im lặng '+String(IDLE/1000).replace('.',',')+' giây → stop'); stop()},IDLE);
    };
    x.onerror=e=>{
      if(stale('onerror '+e.error)) return; L&&L('onerror '+e.error); err=e.error;
      // Lần mở lại báo lỗi (vd not-allowed vì không còn trong lượt bấm) trước khi micro thu, mà không phải do app dừng: dừng ngay
      if(reopened&&!audioOk&&!byApp){L&&L('mở lại: onerror '+e.error+' → dừng'); failFast()}
    };
    // onend thật của Safari. MIC_OPEN chỉ xóa khi đúng là đối tượng này (không xóa của đối tượng mới khi mở lại).
    x.onend=()=>{if(MIC_OPEN===x) MIC_OPEN=null; if(stale('onend')) return; L&&L('onend'); end()};
  };
  const begin=x=>{L&&L('start()'); MIC_OPEN=x; t1=performance.now(); x.start()};
  const fail=e=>{if(MIC_OPEN===r) MIC_OPEN=null; L&&L('start() lỗi: '+e.name); ended=true; resetUI(); micToast(e.name||'start',other)};
  // Chọn đối tượng: chỉ dùng lại khi lượt trước đã có onend thật; chưa có thì abort() nó và dùng đối tượng mới.
  if(MIC_REUSE&&MIC_REC&&!prevOpen){r=MIC_REC; reused=true; L&&L('dùng lại đối tượng cũ')}
  else{
    if(prevOpen){L&&L('lượt trước chưa onend'); abort(MIC_OPEN)}
    r=new SR(); if(MIC_REUSE) MIC_REC=r; L&&L('đối tượng mới');
  }
  wire(r);
  b.innerHTML='Đang mở micro…';
  MIC=me;
  // Chỉ tắt giọng đọc khi đang đọc / còn câu chờ đọc
  if(TTS&&(speechSynthesis.speaking||speechSynthesis.pending)){L&&L('cancel TTS'); speechSynthesis.cancel()}
  try{begin(r)}catch(e){
    if(!reused) return fail(e);
    // Đối tượng dùng lại không start() được: thử ngay một đối tượng mới (vẫn trong lượt bấm)
    if(MIC_OPEN===r) MIC_OPEN=null; L&&L('start() lỗi: '+e.name+' → thử đối tượng mới');
    r=new SR(); MIC_REC=r; wire(r);
    try{begin(r)}catch(e2){return fail(e2)}
  }
  max=setTimeout(stop,dai?MIC_MAX_DAI:MIC_MAX);
}

// ---------- gia sư AI ----------
// AIST.student: trạng thái mã truy cập của máy này, do máy chủ báo (mã nằm trong cookie, không lưu vào giaSuIELTS.v1)
let AIST = {s:'off',providers:[],student:{state:'none'}};
const AI_LABEL = {ok:'Gia sư đã kết nối',need:'Cần mã',nokey:'Chưa có nguồn AI',off:'Chưa kết nối máy chủ'};
const aiDot = ()=>AIST.s==='ok'?'ok':AIST.s==='need'?'need':AIST.s==='nokey'?'warn':'';
async function checkAI(){
  try{const r=await fetch('/api/ai',{cache:'no-store'}); const j=await r.json(); const st=j.student||{state:'none'};
    AIST={s:!j.ready?'nokey':st.state==='ok'?'ok':'need',providers:j.providers||[],student:st}}
  catch(e){AIST={s:'off',providers:[],student:{state:'none'}}}
  renderTools(); veLaiCaiDat();
}
// ---------- mã truy cập gia sư AI (máy chủ: /api/ma, xem huong-dan/ma-truy-cap.md) ----------
const MA_DETAIL = {
  locked:'Mã đang bị khóa. Liên hệ người quản lý để mở lại.',
  removed:'Thiết bị này đã được gỡ khỏi mã. Nhập lại mã để dùng tiếp.',
  revoked:'Mã trên máy này không còn hiệu lực. Liên hệ người quản lý để được cấp mã mới.',
};
function maStatus(){
  const st=AIST.student||{state:'none'};
  if(AIST.s==='off') return {t:'Chưa kiểm tra được mã (chưa kết nối máy chủ)',c:''};
  if(st.state==='ok') return {t:'Đã kích hoạt: '+(st.name||(st.admin?'Quản trị viên':'học viên')),c:'ok'};
  if(MA_DETAIL[st.state]) return {t:'Mã bị khóa / quá số thiết bị',c:'need',d:MA_DETAIL[st.state]};
  if(st.state==='error') return {t:'Chưa kiểm tra được mã (máy chủ lưu trữ đang lỗi)',c:'warn',d:'Thử lại sau ít phút.'};
  if(st.state==='setup') return {t:'Máy chủ chưa cài đặt mã truy cập',c:'warn'};
  return {t:'Chưa có mã',c:'need'};
}
const maForm = ()=>`<form class="ma-form stack" autocomplete="off">
  <div class="field"><label>Mã truy cập gia sư AI</label><input name="code" placeholder="HMTU-XXXX-XXXX-XXXX" autocapitalize="characters" autocorrect="off" spellcheck="false" aria-label="Mã truy cập gia sư AI" required></div>
  <div class="row"><button class="btn pri" type="submit">Gửi mã</button></div>
  <div class="ma-msg small" role="status"></div></form>`;
function askCode(msg){
  openModal(`<h2 style="padding-right:40px">Gia sư AI cần mã truy cập</h2><p class="muted">${esc(msg||'Nhập mã người quản lý gửi cho bạn.')}</p>${maForm()}
  <p class="small muted">Phát âm, từ vựng, nhập môn và các phần khác vẫn dùng được mà không cần mã.</p>`);
  setTimeout(()=>{const i=$('#modal input[name=code]'); if(i) i.focus()},60);
}
async function sendCode(form,takeover){
  const code=form.code.value.trim(), msg=form.querySelector('.ma-msg'), btn=form.querySelector('button[type=submit]');
  const say=(t,cls)=>{msg.className='ma-msg small '+(cls||''); msg.textContent=t};
  if(!code) return say('Bạn chưa nhập mã.','bad');
  const mo=()=>{btn.disabled=false; if(document.activeElement===document.body) btn.focus({preventScroll:true})}; // nút bị khóa làm rơi focus
  btn.disabled=true; say('Đang kiểm tra mã…','muted');
  let r, j={};
  try{r=await fetch('/api/ma',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,takeover:!!takeover}),cache:'no-store'}); j=await r.json().catch(()=>({}))}
  catch(e){mo(); return say('Không kết nối được máy chủ — kiểm tra mạng nhé.','bad')}
  mo();
  if(r.ok){closeModal(); toast('Đã kích hoạt gia sư AI'+(j.name?': '+j.name:''),3500); return checkAI()}
  say(j.error||('Máy chủ báo lỗi '+r.status),'bad');
  if(j.state==='full'||j.state==='locked'){const st=document.querySelector('.ma-st'); if(st) st.textContent='Mã bị khóa / quá số thiết bị'}
  if(j.state==='full'&&j.canTakeover) msg.insertAdjacentHTML('beforeend','<div style="margin-top:8px"><button class="btn sm" type="button" data-act="ma-giu">Gỡ thiết bị dùng lâu nhất và dùng máy này</button></div>');
}
document.addEventListener('submit',e=>{const f=e.target.closest('.ma-form'); if(f){e.preventDefault(); sendCode(f,false)}});
// Các nút ACT['ma-…'] khai báo ở mục điều hướng bên dưới (sau khi có ACT)
const tutor = ()=>`Bạn là gia sư tiếng Anh thân thiện cho người Việt học từ con số 0, mục tiêu IELTS band ${S.settings.band}, trình độ hiện tại ${S.settings.level}. Luôn giải thích bằng tiếng Việt đơn giản, ngắn gọn; kèm IPA khi nói về phát âm.${isBeginner()?' Học viên rất mới: mỗi giải thích tối đa 1–2 câu tiếng Việt ngắn, chỉ nêu tối đa 3 lỗi quan trọng nhất, tránh thuật ngữ (nếu dùng thì giải thích ngay), câu gợi ý phải đơn giản.':''} Chỉ trả về MỘT đối tượng JSON hợp lệ, không thêm chữ nào khác.`;
function parseJSON(t){
  try{return JSON.parse(t)}catch(e){
    const a=t.indexOf('{'), b=t.lastIndexOf('}');
    if(a>=0&&b>a) return JSON.parse(t.slice(a,b+1));
    throw new Error('Gia sư trả lời không đúng định dạng');
  }
}
async function ai(prompt){
  const ctl=new AbortController(), timer=setTimeout(()=>ctl.abort(),45000);
  let r;
  try{r=await fetch('/api/ai',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt}),signal:ctl.signal})}
  catch(e){throw new Error(e.name==='AbortError'?'Gia sư trả lời quá lâu — bấm thử lại nhé':'Không kết nối được máy chủ — kiểm tra mạng nhé')}
  finally{clearTimeout(timer)}
  const j=await r.json().catch(()=>({}));
  // 401: chưa có mã hợp lệ → cập nhật chấm trạng thái và mở hộp nhập mã
  if(r.status===401){AIST.s='need'; AIST.student={state:j.state||'none'}; renderTools(); askCode(j.state==='none'?'':j.error)}
  if(!r.ok) throw new Error(j.error||('Máy chủ báo lỗi '+r.status));
  return parseJSON(j.text||'');
}
function runAI(el,prompt,render){
  if(el.querySelector('.loading')) return; // đang chờ gia sư: bấm lần nữa không gửi thêm
  const tra=giuFocus(); // nút "Thử lại" nằm trong el
  el.innerHTML='<div class="loading"><i></i><i></i><i></i> Gia sư đang xem…</div>'; tra();
  ai(prompt).then(d=>render(d,el)).catch(e=>{
    el.innerHTML=`<div class="soft"><b>Gia sư chưa trả lời được 🌷</b><div class="small muted">${esc(e.message)}</div><button class="btn sm" style="margin-top:8px">Thử lại</button></div>`;
    el.querySelector('button').onclick=()=>runAI(el,prompt,render);
  });
}

// ---------- giao diện chung ----------
const sv = p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICON = {
  home:sv('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
  pron:sv('<path d="M4 11v2M8 8v8M12 5v14M16 8v8M20 11v2"/>'),
  vocab:sv('<rect x="3" y="6" width="13" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v13"/>'),
  practice:sv('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
  progress:sv('<path d="M5 20V11M11 20V5M17 20v-6M2 20h20"/>'),
  docs:sv('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>'),
  settings:sv('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>'),
  sound:sv('<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>'),
  mic:sv('<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/>'),
  moon:sv('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
  sun:sv('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  check:sv('<path d="M5 12l5 5L20 7"/>'),
  nn:sv('<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>'),
  start:sv('<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.3 6L12 16.4 6.6 19.4l1.3-6L3.4 9.3l6-.7z"/>'),
};
const sayBtn = (t,rate)=>`<button class="say" data-act="say" data-t="${esc(t)}"${rate?` data-rate="${rate}"`:''} aria-label="Nghe">${ICON.sound}</button>`;
const slowBtn = t=>`<button class="btn sm ghost" data-act="say" data-t="${esc(t)}" data-rate="0.6">🐢 Chậm</button>`;
// 'en' nếu chuỗi thuần tiếng Anh; có dấu tiếng Việt (vd "cough = cơn ho") thì '' để dùng font tiếng Việt. Không xét é vì có trong café.
const lopEn = s=>/[ăâđêôơưàáãèìíòóõùúýĩũ\u1ea0-\u1ef9]/i.test(s)?'':'en';
// Một lỗi gia sư AI sửa: đoạn sai → đoạn đúng, giải thích; the = HTML nhãn đặt sau (tùy chọn).
const dongLoi = (e,the='')=>`<div class="err"><span class="en"><mark class="bad">${esc(e.wrong)}</mark> → <mark>${esc(e.right)}</mark></span>${the}<div>${esc(e.explain)}</div></div>`;
const tabs = (base,list,cur)=>`<nav class="tabs">${list.map(([k,t])=>`<a href="#/${base}/${k}" class="${k===cur?'on':''}"${k===cur?' aria-current="page"':''}>${t}</a>`).join('')}</nav>`;
const quizCard = ()=>`<div class="card hide" id="quizCard" style="margin-top:14px"><div id="quiz"></div><div class="sr" id="quizSt" role="status"></div></div>`;
function ring(v,total,label){
  const r=56, c=2*Math.PI*r, p=total?Math.min(v/total,1):0;
  return `<div class="ring"><svg viewBox="0 0 132 132"><circle cx="66" cy="66" r="${r}" fill="none" stroke="var(--pink)" stroke-width="12"/><circle cx="66" cy="66" r="${r}" fill="none" stroke="var(--p)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-p)}"/></svg><div class="in"><div><b>${v}</b><span class="small muted">/${total} ${label}</span></div></div></div>`;
}
// Hộp thoại vừa đóng (toast.doi, đặt ở closeModal) thì lùi 100ms: #toast vừa đổi chỗ, ghi chữ ngay thì trình đọc màn hình bỏ qua.
// Các lúc khác phải ghi ngay: phần micro gắn mã lỗi vào .toast liền sau khi gọi.
function toast(m,ms=2800){
  clearTimeout(toast.h);
  if(toast.doi){toast.h=setTimeout(toast,100,m,ms); return}
  const t=$('#toast'); t.innerHTML=`<div class="toast">${esc(m)}</div>`; toast.h=setTimeout(()=>t.innerHTML='',ms);
}
// ---------- giữ focus (bàn phím, trình đọc màn hình) ----------
// khoaFocus nhớ một nút/ô nhập theo id, data-*, href, name, type + thứ tự, để tìm lại sau khi innerHTML vẽ nút mới thay nút cũ.
const FOC = 'a[href],button,input,select,textarea';
let nutBam = null, moTu = null; // khóa của nút vừa bấm (Safari không focus nút khi bấm chuột/chạm); của nút đã mở hộp thoại
function khoaFocus(el){
  if(el&&!el.matches(FOC)) el=el.dataset.act?el.querySelector(FOC):null; // bấm vào dòng từ: lấy nút trong dòng
  if(!el) return null;
  const at=[...el.attributes].filter(a=>/^(id|data-.+|href|name|type)$/.test(a.name)).map(a=>`[${a.name}="${CSS.escape(a.value)}"]`).join('');
  const s=at?el.localName+at:':not(*)', n=[...document.querySelectorAll(s)].indexOf(el), cha=[]; // nút không có dấu hiệu riêng thì không tìm lại, tránh nhầm nút
  for(let p=el.parentElement;p&&p!==document.body;p=p.parentElement) cha.push(p);
  return {s,n,cha};
}
// Đưa focus về nút có khóa k; nút không còn thì về khối gần nhất còn lại quanh nó.
function veFocus(k){
  const l=k?document.querySelectorAll(k.s):[], el=k&&l[k.n]||l[0];
  if(el) el.focus({preventScroll:true});
  if(document.activeElement!==document.body) return;
  const p=k&&k.cha.find(x=>x.isConnected)||$('#view'); p.tabIndex=-1; p.focus({preventScroll:true});
}
// Gọi trước khi vẽ lại; chạy hàm trả về sau khi vẽ: focus bị rơi thì đưa về chỗ cũ.
function giuFocus(){const k=khoaFocus(document.activeElement); return ()=>{if(k&&document.activeElement===document.body) veFocus(k)}}

// ---------- hộp thoại ----------
// Hộp đang mở mà gọi lại thì chỉ thay nội dung. Focus vào tiêu đề (h2, hoặc dòng chữ mờ đầu tiên) để trình đọc màn hình đọc tên hộp trước.
// Lúc mở, #toast (và khung nhật ký micro) nằm trong hộp: để ngoài thì bị lớp trên cùng che và trình đọc màn hình không đọc được.
const ngoaiHop = ()=>[$('#toast'),micBox].filter(Boolean);
function openModal(html){
  const d=$('#modal'), cu=$('.sheet',d);
  if(cu) cu.remove();
  else{moTu=nutBam||khoaFocus(document.activeElement); document.activeElement.blur()} // blur: lúc đóng, dialog không tự trả focus về ô đang gõ (bật lại bàn phím ảo)
  d.insertAdjacentHTML('afterbegin',`<div class="sheet"><button class="x" data-act="close" aria-label="Đóng">×</button>${html}</div>`);
  const t=$('h2,.muted',d); t.id='modalT'; t.tabIndex=-1; t.autofocus=true;
  if(!cu){d.append(...ngoaiHop()); d.showModal?d.showModal():d.setAttribute('open','')} // trình duyệt cũ: hiện như lớp phủ thường
  t.focus({preventScroll:true});
}
// Mọi cách đóng đều qua đây. Đóng hướng dẫn lần đầu bằng cách nào cũng tính là đã xem, lần mở sau không hiện lại.
function closeModal(){
  const d=$('#modal'), s=$('.sheet',d), k=moTu; if(!s) return;
  s.remove(); moTu=null;
  if(d.open) d.close(); else d.removeAttribute('open');
  document.body.append(...ngoaiHop()); toast.doi=true; setTimeout(()=>toast.doi=false,100);
  if(!S.onboarded){S.onboarded=true; save()}
  veFocus(k);
}
$('#modal').oncancel = e=>{e.preventDefault(); closeModal()}; // Esc
$('#modal').onclose = e=>{if(!e.target.open) closeModal()}; // trình duyệt tự đóng; sự kiện đến trễ khi hộp đã mở lại thì bỏ qua

const NAV = [['home','Trang chủ'],['pron','Phát âm'],['vocab','Từ vựng'],['practice','Luyện'],['progress','Tiến độ']];
const EXTRA = [['nn','Ôn thi NN'],['start','Nhập môn'],['docs','Tài liệu'],['settings','Cài đặt']];
const TITLES = {nn:'Ôn thi NN',start:'Nhập môn',home:'Trang chủ',pron:'Phát âm',vocab:'Từ vựng',practice:'Luyện tập',progress:'Tiến độ',docs:'Tài liệu',settings:'Cài đặt'};
function renderNav(){
  const link=([k,t])=>`<a href="#/${k==='nn'?HP.id:k}" data-nav="${k}" aria-label="${t}">${ICON[k]}<span>${t}</span></a>`;
  $('#side').innerHTML=`<div class="brand"><img src="/icon.svg" alt=""><div><b>Gia sư IELTS</b><span>Từ con số 0 đến band mục tiêu</span></div></div>${NAV.map(link).join('')}<div class="grow"></div>${EXTRA.map(link).join('')}<hr><button id="gonBtn" class="gon-btn" data-act="gon"></button>`;
  $('#bnav').innerHTML=NAV.map(link).join('');
}
function renderTools(){
  const s=S.settings, tra=giuFocus();
  $('#tools').innerHTML=`<button class="pill ${s.ipa?'on':''}" data-act="tog-ipa" title="Bật/tắt IPA" aria-label="Phiên âm IPA" aria-pressed="${!!s.ipa}">IPA</button><button class="pill ${s.vi?'on':''}" data-act="tog-vi" title="Bật/tắt bản dịch tiếng Việt" aria-label="Bản dịch tiếng Việt" aria-pressed="${!!s.vi}">VI</button><button class="pill" data-act="rate" title="Tốc độ đọc">${s.rate}x</button><button class="pill" data-act="theme" aria-label="Chế độ sáng/tối">${s.theme==='dark'?ICON.sun:ICON.moon}</button><a class="pill" href="#/settings" title="${AI_LABEL[AIST.s]}" aria-label="Cài đặt. Gia sư AI: ${AI_LABEL[AIST.s]}"><span class="ai-ic">${ICON.settings}<span class="dot ${aiDot()}"></span></span><span class="m-hide">${AIST.s==='need'?'Cần mã':'AI'}</span></a><a class="pill m-only" href="#/docs" aria-label="Tài liệu">${ICON.docs}</a>`;
  const m=$('#ssMa'); if(m) m.innerHTML=canMa(); // trang Đặt câu: báo cần mã, đổi theo trạng thái gia sư AI
  tra();
}
function applyPrefs(){
  const s=S.settings;
  document.documentElement.dataset.theme=s.theme;
  document.body.classList.toggle('no-ipa',!s.ipa);
  document.body.classList.toggle('no-vi',!s.vi);
  $('meta[name=theme-color]').content=s.theme==='dark'?'#1C1517':'#E05A6D';
  // Thu gọn thanh bên: sửa nút tại chỗ để không mất focus.
  document.body.classList.toggle('gon',!!s.gon);
  const g=$('#gonBtn');
  if(g){g.textContent=s.gon?'»':'« Thu gọn'; g.setAttribute('aria-expanded',!s.gon); g.setAttribute('aria-label',s.gon?'Mở rộng thanh bên':'Thu gọn thanh bên')}
}

// ---------- điều hướng ----------
let route = {p:'home',a:[]};
const PAGES = {}, ACT = {}, mount = [];
const later = fn=>mount.push(fn);
function render(){
  const tra=giuFocus();
  const parts=location.hash.replace(/^#\/?/,'').split('/').filter(Boolean);
  const p=PAGES[parts[0]]?parts[0]:'home';
  route={p,a:parts.slice(1)};
  const muc=p.replace(/^nn\d+$/,'nn'); // #/nn1, #/nn2… chung một mục menu
  document.querySelectorAll('[data-nav]').forEach(a=>{const on=a.dataset.nav===muc; a.classList.toggle('on',on); on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  $('#title').textContent=TITLES[muc];
  const v=$('#view'); v.classList.remove('view'); void v.offsetWidth; v.classList.add('view');
  v.innerHTML=PAGES[p](route.a);
  mount.splice(0).forEach(f=>f());
  centerTab(); tra();
}
// Vẽ lại trang Cài đặt (nếu đang mở) mà không làm mất mã truy cập đang gõ dở và vị trí con trỏ (render() giữ focus).
function veLaiCaiDat(){
  if(route.p!=='settings') return;
  const sel='#view .ma-form input[name=code]', cu=$(sel);
  const v=cu&&cu.value, a=cu&&cu.selectionStart, b=cu&&cu.selectionEnd;
  render();
  const moi=cu&&$(sel); if(!moi) return;
  moi.value=v; if(document.activeElement===moi) moi.setSelectionRange(a,b);
}
// Thanh tab cuộn ngang: đưa tab đang chọn vào giữa bằng scrollLeft (không dùng scrollIntoView để trang không nhảy);
// còn tab phía sau thì thêm lớp .more để mép phải mờ dần.
function centerTab(){
  document.querySelectorAll('#view .tabs').forEach(tb=>{
    const on=tb.querySelector('.on');
    if(on) tb.scrollLeft+=on.getBoundingClientRect().left-tb.getBoundingClientRect().left-(tb.clientWidth-on.offsetWidth)/2;
    const fade=()=>tb.classList.toggle('more',tb.scrollLeft+tb.clientWidth<tb.scrollWidth-2);
    tb.onscroll=fade; fade();
  });
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]'), tra=giuFocus();
  if(!$('#modalT')) nutBam=khoaFocus(e.target.closest('[data-act],'+FOC));
  if(el&&ACT[el.dataset.act]) ACT[el.dataset.act](el,e);
  tra();
  const f=document.activeElement; if(!e.detail&&f.matches(FOC)) f.scrollIntoView({block:'nearest'}); // bấm bằng phím: nút đang focus phải nhìn thấy được
});
ACT.say = el=>speak(el.dataset.t,{rate:+el.dataset.rate||0});
ACT.close = closeModal;
// .muot chỉ thêm khi bấm, để tải trang không chạy hiệu ứng.
ACT.gon = ()=>{$('.app').classList.add('muot'); S.settings.gon=!S.settings.gon; save(); applyPrefs()};
// Tooltip tên mục khi thu gọn: đặt ngang giữa icon, tính theo màn hình vì thanh bên có thể đang cuộn.
for(const t of ['mouseover','focusin']) $('#side').addEventListener(t,e=>{
  const a=e.target.closest('a'); if(!a) return;
  const r=a.getBoundingClientRect(); a.lastElementChild.style.top=r.top+r.height/2+'px';
});
ACT['close-bg'] = (el,e)=>{if(e.target===el) closeModal()};
const prefChanged = ()=>{save(); applyPrefs(); renderTools(); veLaiCaiDat()};
ACT['tog-ipa'] = ()=>{S.settings.ipa=!S.settings.ipa; prefChanged()};
ACT['tog-vi'] = ()=>{S.settings.vi=!S.settings.vi; prefChanged()};
ACT.rate = ()=>{const r=[0.6,0.8,1]; S.settings.rate=r[(r.indexOf(S.settings.rate)+1)%r.length]; prefChanged(); toast('Tốc độ đọc: '+S.settings.rate+'x')};
ACT.theme = ()=>{S.settings.theme=S.settings.theme==='dark'?'light':'dark'; prefChanged()};
ACT['theme-set'] = el=>{S.settings.theme=el.dataset.v; prefChanged()};
// Mã truy cập gia sư AI (xem mục gia sư AI ở trên)
ACT['ma-giu'] = b=>sendCode(b.closest('.ma-form'),true);
ACT['ma-thoat'] = ()=>openModal(`<h2 style="padding-right:40px">Bỏ mã trên máy này?</h2><p class="muted">Máy này sẽ không dùng được gia sư AI nữa và nhả 1 lượt thiết bị của mã. Muốn dùng lại thì nhập lại mã.</p><div class="row"><button class="btn pri" data-act="ma-thoat-ok">Bỏ mã</button><button class="btn ghost" data-act="close">Thôi</button></div>`);
ACT['ma-thoat-ok'] = async()=>{
  try{await fetch('/api/ma/thoat',{method:'POST',cache:'no-store'})}catch(e){return toast('Không kết nối được máy chủ — kiểm tra mạng nhé.')}
  closeModal(); toast('Đã bỏ mã trên máy này.'); checkAI();
};
ACT.mic = b=>listen(b,alts=>{
  const id=b.dataset.target, el=document.getElementById(id)||b.getRootNode().querySelector('#'+id); // rời trang khi micro đang nghe: điền vào ô cũ, oninput của ô vẫn giữ lại chữ
  el.value=(el.value.trim()?el.value.trim()+' ':'')+alts[0]; el.dispatchEvent(new Event('input'));
},'Micro chưa nghe được. Bạn gõ câu trả lời nhé.',null,b.dataset.dai);
// Cặp âm tối thiểu (MINIMAL_PAIRS) chứa từ mẫu t mà từ còn lại có trong ws (các từ máy nghe được, đã normSay và tách từ).
// Nhiều cặp khớp (vd ship: sheep, sip) thì lấy cặp có từ còn lại đứng sớm nhất trong ws; không có thì null.
// Nhóm '/ɪ/ – /iː/': âm thứ nhất thuộc từ 1, âm thứ hai thuộc từ 2 → ts = âm của t. Nhóm không có ký hiệu (vd 'Âm cuối') → ts=''.
function pronPair(t,ws){
  let best=null, at=Infinity;
  for(const p of MINIMAL_PAIRS){
    const i=p[0]===t?0:p[2]===t?2:-1; if(i<0) continue;
    const j=2-i, k=ws.indexOf(p[j]); if(k<0||k>=at) continue;
    const s=(p[4].match(/\/[^/]+\//g)||[]).map(x=>x.slice(1,-1)), two=s.length===2;
    at=k; best={t:p[i],ti:p[i+1],h:p[j],hi:p[j+1],g:p[4],ts:two?s[i/2]:''};
  }
  return best;
}
// Mẹo đọc một âm trong IPA_CHART (cột 3): chỉ lấy câu đầu, chữ cái đầu viết thường; không có thì ''
const pronTip = s=>{const x=s&&Object.values(IPA_CHART).flat().find(y=>y[0]===s); if(!x) return '';
  const c=(x[2].match(/^.*?[.!?](?=\s|$)/)||[x[2]])[0]; return c.charAt(0).toLowerCase()+c.slice(1)};
// "Nói thử": máy chỉ kiểm tra có nhận ra đúng từ không, chưa chấm từng âm. 3 mức:
// Chuẩn: phương án đầu khớp từ mẫu. Gần đúng: từ mẫu chỉ có ở phương án 2 trở đi. Chưa đúng: không phương án nào khớp.
// Khớp = có từ mẫu (đúng ranh giới từ, "a sheep" vẫn khớp sheep) và không có từ còn lại của cặp âm ("ship sheep" không khớp ship).
// Chỉ "Chuẩn" tính stat('pron',true); hai mức kia stat false và addMistake đúng 1 lần (listen gọi onText 1 lần mỗi lượt).
// Câu báo ngắn (tối đa 120 ký tự, hiện 5 giây): từ mẫu dài quá 30 ký tự thì cắt; câu nghe được cắt theo chỗ còn lại (8–30 ký tự),
// cắt thì giữ từ còn lại của cặp âm ("…sheep") để học viên thấy máy nghe nhầm thành gì.
ACT.check = b=>{
  const target=b.dataset.t, want=normSay(target), ws=a=>normSay(a).split(' ').filter(Boolean);
  const others=MINIMAL_PAIRS.flatMap(p=>p[0]===want?[p[2]]:p[2]===want?[p[0]]:[]);   // từ còn lại của mọi cặp chứa từ mẫu
  const hitOne=a=>{const w=ws(a); return (' '+w.join(' ')+' ').includes(' '+want+' ')&&!others.some(o=>w.includes(o))};
  // Bỏ vào ngoặc kép, dài quá n thì cắt; w: từ cần giữ (bắt đầu từ chỗ có w nếu w không ở đầu câu)
  const q=(s,n=30,w)=>{if(s.length>n&&w){const i=s.search(new RegExp('\\b'+w+'\\b','i')); if(i>0) s='…'+s.slice(i)}
    return '"'+(s.length>n?s.slice(0,n-1)+'…':s)+'"'};
  const fit=used=>Math.max(8,Math.min(30,120-used-2));   // số ký tự còn cho câu nghe được (2 = hai dấu ngoặc kép)
  listen(b,alts=>{
    const h0=alts[0], P=pronPair(want,ws(h0)), T=q(target);
    if(hitOne(h0)){stat('pron',true); return toast('✓ Chuẩn rồi! Máy nghe đúng '+T,5000)}
    stat('pron',false);
    if(alts.slice(1).some(hitOne)){
      const head='Gần đúng: máy phân vân giữa ', rest=' và '+T+'. '+(P&&P.ts?'Nói rõ âm /'+P.ts+'/ hơn nhé.':'Nói rõ từng âm hơn nhé.');
      toast(head+q(h0,fit(head.length+rest.length),P&&P.h)+rest,5000);
      return addMistake('pron',h0,target,'Nói thử – gần đúng: máy phân vân giữa "'+h0+'" và "'+target+'"',target);
    }
    const tip=P&&pronTip(P.ts), head='Chưa đúng: máy nghe thành ';
    const tail=tip?'Âm /'+P.ts+'/: '+tip
      :P?P.t+' '+P.ti+' và '+P.h+' '+P.hi+' khác ở '+P.g.toLowerCase()+'. Bấm loa nghe mẫu rồi so nhé.'
      :'Bấm loa nghe mẫu rồi thử lại nhé.';
    toast(head+q(h0,fit(head.length+2+tail.length),P&&P.h)+'. '+tail,5000);
    addMistake('pron',h0,target,'Nói thử – chưa đúng: máy nghe thành "'+h0+'"'+(P?' (cặp '+P.g+': '+P.t+'/'+P.h+')':''),target);
  },'Chưa nghe rõ, thử nói to và gần micro hơn nhé.',alts=>hitOne(alts[0]));   // chấm sớm chỉ khi phương án đầu của câu tạm khớp
};

// ---------- bộ máy câu hỏi dùng chung ----------
// item: {q, opts[], ans, say?, auto?, explain?, sayAfter?} hoặc thẻ lật {flip:true, q, back, ans:1}
// onAnswer(item, ok, j): j là chỉ số phương án người học bấm.
// can (tùy chọn): số câu đúng cần để đạt. tiep() (tùy chọn): bài kế tiếp, trả '#/…' hoặc thuộc tính nút 'data-act="…"'; không có thì lấy viecTiep().
let Q = null;
function launch(make){
  const c=make();
  if(!c.items.length){toast('Không còn mục nào để luyện 🎉'); return}
  Q={...c,make,i:0,score:0,picked:null,flipped:false,ended:false};
  const box=$('#quizCard'); box.classList.remove('hide');
  renderQuiz(); speakItem();
  box.scrollIntoView({behavior:'smooth',block:'start'});
}
// Việc hôm nay chưa xong đầu tiên, bỏ trang đang mở, việc đặt câu khi chưa dùng được gia sư AI và việc ôn khi không có từ đến hạn.
function viecTiep(){
  const t=today(), go=k=>k.k==='rot'?rotToday().go:k.k==='pron'?pronGo():k.go;
  const k=TASKS.find(k=>!t.done[k.k]&&go(k)!==location.hash&&(k.k!=='sent'||AIST.s==='ok')&&(k.k!=='review'||dueWords().length));
  return k&&go(k);
}
function speakItem(){const it=Q&&Q.items[Q.i]; if(it&&it.auto) speak(it.say)}
function renderQuiz(){
  const box=$('#quiz'); if(!box||!Q) return;
  $('#quizSt').textContent='';
  const n=Q.items.length;
  if(Q.i>=n){
    if(!Q.ended){Q.ended=true; Q.onDone&&Q.onDone(Q.score,n)}
    const pct=Math.round(Q.score/n*100), dat=Q.can==null||Q.score>=Q.can, go=(Q.tiep&&Q.tiep())||viecTiep();
    const nut=(c,html)=>`class="btn ${c?'pri':'ghost'}" ${html}`; // c: nút chính
    const tiep=go?(go[0]==='#'?`<a ${nut(dat,`href="${go}"`)}>Bài tiếp →</a>`:`<button ${nut(dat,go)}>Bài tiếp →</button>`):'', lai=`<button ${nut(!dat,'data-act="q-again"')}>Làm lại</button>`;
    box.innerHTML=`<div class="qq" tabindex="-1"><div style="font-size:56px">${pct>=80?'🏆':pct>=50?'👏':'🌱'}</div><h2>${Q.score}/${n} câu đúng</h2>${Q.can==null?'':`<p style="margin:0 0 6px"><span class="tag ${dat?'ok':'gold'}">${dat?'✓ Đạt':'Chưa đạt'}</span> Cần ${Q.can}/${n} để đạt.</p>`}<p class="muted">${pct>=80?'Xuất sắc! Giữ phong độ nhé.':pct>=50?'Khá lắm! Câu sai đã được ghi vào sổ lỗi.':'Không sao — nghe lại vài lần rồi làm lại nhé.'}</p><div class="row" style="justify-content:center">${dat?tiep+lai:lai+tiep}<a ${nut(dat&&!go,'href="#/home"')}>Về trang chủ</a></div></div>`;
    return vaoQuiz();
  }
  const it=Q.items[Q.i], ans=Q.picked!=null;
  let body;
  if(it.flip){
    body=Q.flipped
      ? `<div class="flip" tabindex="-1"><div>${it.back}</div></div><div class="opts"><button class="opt no" data-act="q-ans" data-j="0">Chưa nhớ</button><button class="opt ok" data-act="q-ans" data-j="1">Đã nhớ</button></div>`
      : `<div class="flip" tabindex="-1"><div>${it.q}</div></div><div class="row" style="justify-content:center;margin-top:14px">${sayBtn(it.say)}<button class="btn pri" data-act="q-flip">Lật thẻ</button></div>`;
  } else {
    body=`<div class="qq" tabindex="-1">${it.q}</div>${it.say?`<button class="play" data-act="q-say" aria-label="Nghe lại">${ICON.sound}</button>`:''}
    <div class="opts">${it.opts.map((o,j)=>`<button class="opt ${lopEn(it.opts.join())} ${ans&&j===it.ans?'ok':''} ${ans&&j===Q.picked&&j!==it.ans?'no':''}" data-act="q-ans" data-j="${j}" ${ans?'disabled':''}>${o}</button>`).join('')}</div>
    ${ans?`<div class="fb ${Q.picked===it.ans?'ok':'no'}">${Q.picked===it.ans?'✓ Chính xác!':'✗ Chưa đúng.'} ${it.explain||''}</div><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn pri" data-act="q-next">${Q.i+1<n?'Câu tiếp →':'Xem kết quả'}</button></div>`:''}`;
  }
  box.innerHTML=`<div class="row between small muted"><span>${esc(Q.title||'')}</span><span>Câu ${Q.i+1}/${n} · ✓ ${Q.score}</span></div><div class="bar" style="margin:8px 0 14px"><i style="width:${Q.i/n*100}%"></i></div>${body}`;
  vaoQuiz();
}
// Focus sau khi vẽ: đã trả lời thì vào nút Câu tiếp; câu mới, mặt thẻ mới, kết quả thì vào khối chữ
// (không vào nút đáp án: giữ Enter ở "Câu tiếp" sẽ chọn nhầm).
function vaoQuiz(){($('#quiz [data-act="q-next"]')||$('#quiz .qq,#quiz .flip')).focus({preventScroll:true})}
ACT['q-say'] = ()=>{const it=Q&&Q.items[Q.i]; if(it) speak(it.say)};
ACT['q-flip'] = ()=>{Q.flipped=true; renderQuiz()};
ACT['q-ans'] = el=>{
  const it=Q.items[Q.i];
  if(Q.picked!=null && !it.flip) return;
  const ok=+el.dataset.j===it.ans;
  if(ok) Q.score++;
  Q.onAnswer&&Q.onAnswer(it,ok,+el.dataset.j);
  if(it.flip){Q.i++; Q.flipped=false; renderQuiz(); return}
  Q.picked=+el.dataset.j;
  if(it.sayAfter) speak(it.sayAfter);
  renderQuiz();
  $('#quizSt').textContent=(ok?'Chính xác!':'Chưa đúng. Đáp án: '+chuThuan(it.opts[it.ans])+'.')+' '+chuThuan(it.explain||'');
};
// HTML → chữ thuần cho trình đọc màn hình (<template> không chạy script, không tải ảnh).
function chuThuan(h){const t=document.createElement('template'); t.innerHTML=String(h).replace(/<(br|div|p|li)\b/gi,' <$1'); return t.content.textContent.trim()}
ACT['q-next'] = ()=>{Q.i++; Q.picked=null; renderQuiz(); speakItem()};
ACT['q-again'] = ()=>launch(Q.make);
