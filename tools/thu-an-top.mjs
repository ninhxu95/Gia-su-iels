// Giả lập cuộn để thử thanh trên ẩn/hiện (body.an-top) trong js/khoi-dong.js.
// Chạy: node tools/thu-an-top.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const lop = new Set(), nghe = {}, focusTop = {}, rong = () => {};
let dangGo = false;
const ctx = {
  scrollY: 0, innerHeight: 800, history: { state: { cuon: 'a' } }, location: { hash: '' }, navigator: {},
  sessionStorage: { getItem: () => null }, S: { onboarded: true }, TTS: false,
  document: { documentElement: { scrollHeight: 5000 }, body: { classList: { add: (c) => lop.add(c), remove: (c) => lop.delete(c) } } },
  $: (s) => (s === '.tim :focus' ? dangGo : { addEventListener: (t, f) => { focusTop[t] = f; } }),
  addEventListener: (t, f) => { nghe[t] = f; }, scrollTo: rong,
  renderNav: rong, applyPrefs: rong, renderTools: rong, render: rong, checkAI: rong,
};
vm.runInNewContext(readFileSync(new URL('../gia-su-ielts/public/js/khoi-dong.js', import.meta.url), 'utf8'), ctx);
const den = (y) => { ctx.scrollY = y; nghe.scroll(); return lop.has('an-top'); };

assert.deepEqual([60, 100, 95, 90, 300].map(den), [false, true, true, false, true]); // sát đầu trang, nhích dưới 8px, cuộn lên
assert.deepEqual([4200, 4260, 4200].map(den), [true, true, true]); // iPhone nảy quá cuối trang
focusTop.focusin();
assert.equal(lop.has('an-top'), false);
den(2000); dangGo = true;
assert.equal(den(2200), false); // đang gõ ở ô tìm
dangGo = false;
assert.deepEqual([2400, 0].map(den), [true, false]);
console.log('KẾT QUẢ: ĐẠT');
