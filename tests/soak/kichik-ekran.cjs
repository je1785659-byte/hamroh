// Sinov: o'yinlar juda kichik yoki o'zgaruvchan ekranda (klaviatura ochilganda, oyna bo'linganda) xato bermaydi.
// Ishlatish: node tests/soak/net-srv.mjs &  keyin  node tests/soak/kichik-ekran.cjs
const { chromium } = require('playwright');
const GAMES = (process.argv[2] || 'bilyard,chess,shashka,bog,port,yugur').split(',');
const SIZES = [[360, 640], [360, 150], [120, 300], [60, 60], [1, 1], [900, 200], [360, 640]];
(async () => { const b = await chromium.launch(); let bad = 0;
  for (const g of GAMES) { const p = await b.newPage({ viewport: { width: 360, height: 640 } }); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('frameattached', f => {}); 
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
    await p.exposeFunction('__rep', m => errs.push(m));
    await p.addInitScript(() => { window.hamrohErr = (g, k, m) => window.__rep && window.__rep(k + ': ' + m); window.hamrohHook = (w) => { w.addEventListener('error', e => window.__rep(String(e.message))) } });
    await p.goto('http://localhost:8391/fake?g=' + g); await p.waitForTimeout(1500);
    const f = p.frames().find(x => x.url().includes('/' + g + '/'));
    if (f) f.page().on('pageerror', e => errs.push(e.message));
    // o'yinning o'zini boshlash (menyuda stol chizilmaydi)
    const START = { bilyard: () => { MODE = 'ai'; window.__bil.newGame() } };
    if (f && START[g]) await f.evaluate(START[g]).catch(e => errs.push('start: ' + e.message));
    await p.waitForTimeout(300);
    for (const [w, h] of SIZES) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(250) }
    const real = errs.filter(m => !/Failed to load resource|net::ERR|404/.test(m));
    console.log(g, real.length ? 'XATO: ' + [...new Set(real)].join(' | ').slice(0, 300) : 'ok'); if (real.length) bad++; await p.close() }
  await b.close(); process.exit(bad ? 1 : 0) })();
