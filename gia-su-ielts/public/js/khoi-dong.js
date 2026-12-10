// Khởi động: vẽ giao diện, kiểm tra AI, hướng dẫn lần đầu, đăng ký service worker.
// Phải nạp cuối cùng.

/* =====================================================================
   KHỞI ĐỘNG
   ===================================================================== */
addEventListener('hashchange',()=>{closeModal(); Q=null; render(); scrollTo(0,0)});
renderNav(); applyPrefs(); renderTools(); render(); checkAI();
if(!S.onboarded) showOnboard(0);
if(TTS){loadVoices(); speechSynthesis.onvoiceschanged=loadVoices}
if('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(()=>{});
