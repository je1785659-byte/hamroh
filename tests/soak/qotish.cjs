// Sinov: qotish sezgichi haqiqiy qotishni (asosiy oqim band) xabar qiladi,
// telefon uxlashi / ilova fonga ketishini (sahifa muzlatilgan) esa qotish deb hisoblamaydi.
// Ishlatish: node tests/soak/net-srv.mjs &  keyin  node tests/soak/qotish.cjs
const { chromium } = require('playwright');
const MODES = ['chrome', 'iphone'];
(async () => { const b = await chromium.launch(); let fails = 0;
 for (const mode of MODES) { const p = await b.newPage({ viewport: { width: 400, height: 800 } }); const sent = [];
  // iPhone (Safari) "uzun vazifa"ni bilmaydi — shuni taqlid qilamiz
  if (mode === 'iphone') await p.addInitScript(() => { Object.defineProperty(PerformanceObserver, 'supportedEntryTypes', { value: ['mark', 'measure'] }) });
  await p.addInitScript(() => { window.Telegram = { WebApp: { initData: 'x', platform: 'test', ready() {}, expand() {}, onEvent() {}, offEvent() {}, BackButton: { show() {}, hide() {}, onClick() {}, offClick() {} }, MainButton: { show() {}, hide() {} }, HapticFeedback: null, themeParams: {}, setHeaderColor() {}, setBackgroundColor() {} } } });
  await p.route(/telegram-web-app\.js/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
  await p.route(/hamroh-bot.*\/err$/, async r => { const body = r.request().postData() || ''; const m = body.match(/name="m"\r\n\r\n([^\r]*)/); sent.push(m ? m[1] : body.slice(0, 80)); await r.fulfill({ status: 200, body: '{}' }) });
  await p.goto('http://localhost:8391/index.html'); await p.waitForTimeout(2500);
  const s = await p.context().newCDPSession(p);
  // 1) uxlash: telefon uxlaganda sahifa soati oldinga "sakraydi", lekin hech qanday ish bajarilmagan.
  //    Telegram ichida bunda visibilitychange ko'pincha kelmaydi, shuning uchun soatni 35 s oldinga suramiz.
  await s.send('Page.setWebLifecycleState', { state: 'frozen' }); await p.waitForTimeout(1500);
  await s.send('Page.setWebLifecycleState', { state: 'active' });
  await p.evaluate(() => { const real = performance.now.bind(performance), jump = 35000; performance.now = () => real() + jump; });
  await p.waitForTimeout(2500);
  const afterSleep = sent.length;
  // 2) haqiqiy qotish: asosiy oqim 6 s band
  await p.evaluate(() => setTimeout(() => { const t = performance.now(); while (performance.now() - t < 6000); }, 10)); await p.waitForTimeout(9000);
  const ok = afterSleep === 0 && sent.length === 1;
  console.log(mode, '| uxlashdan keyin:', afterSleep, '| haqiqiy qotishdan keyin:', sent.length, JSON.stringify(sent), ok ? 'OK' : 'XATO');
  if (!ok) fails++; await p.close() }
  await b.close(); process.exit(fails ? 1 : 0) })();
