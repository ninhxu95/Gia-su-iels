// Khởi động: vẽ giao diện, kiểm tra AI, hướng dẫn lần đầu, đăng ký service worker.
// Phải nạp cuối cùng.

/* =====================================================================
   KHỞI ĐỘNG
   ===================================================================== */
// Nhớ vị trí cuộn theo từng mục lịch sử (id trong history.state): Back/Forward và tải lại về đúng chỗ cũ, link mới lên đầu trang.
history.scrollRestoration='manual';
let viTri={}, mucId, mucHash;
try{viTri=JSON.parse(sessionStorage.getItem('giaSu.cuon'))||{}}catch(e){}
// Gắn id cho mục đang đứng (mục mới thì tạo), trả về vị trí đã nhớ của nó.
function denMuc(){
  mucHash=location.hash; mucId=history.state&&history.state.cuon;
  if(!mucId){mucId=Date.now().toString(36)+Math.random().toString(36).slice(2); history.replaceState({cuon:mucId},'')}
  return viTri[mucId]||0;
}
// Lúc hashchange trang cũ còn nguyên và trình duyệt không tự cuộn, nên scrollY vẫn là vị trí của mục vừa rời.
addEventListener('hashchange',()=>{viTri[mucId]=scrollY; closeModal(); Q=null; render(); scrollTo(0,denMuc())});
// Bấm lại link của chính trang đang mở: trình duyệt xóa state mà không phát hashchange.
addEventListener('popstate',()=>{if(!history.state&&location.hash===mucHash) history.replaceState({cuon:mucId},'')});
addEventListener('pagehide',()=>{viTri[mucId]=scrollY; try{sessionStorage.setItem('giaSu.cuon',JSON.stringify(viTri))}catch(e){}});
// Thanh trên: cuộn xuống thì ẩn (body.an-top), cuộn lên hoặc focus vào thì hiện; đang gõ ở ô tìm thì không ẩn.
// Bỏ qua nhích dưới 8px do tay run, và đoạn iPhone nảy quá cuối trang.
let topY=scrollY;
addEventListener('scroll',()=>{
  const y=Math.min(scrollY,document.documentElement.scrollHeight-innerHeight), xuong=y>topY;
  if(Math.abs(y-topY)<8) return;
  topY=y;
  if(!xuong||y<=80) document.body.classList.remove('an-top');
  else if(!$('.tim :focus')) document.body.classList.add('an-top');
},{passive:true});
$('.top').addEventListener('focusin',()=>document.body.classList.remove('an-top'));
renderNav(); applyPrefs(); renderTools(); render(); scrollTo(0,denMuc()); checkAI();
if(!S.onboarded) showOnboard(0);
if(TTS){loadVoices(); speechSynthesis.onvoiceschanged=loadVoices}
if('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(()=>{});
