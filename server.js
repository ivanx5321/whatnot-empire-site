const http = require('http');
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: /render\.com/.test(process.env.DATABASE_URL || '') ? { rejectUnauthorized: false } : false,
});

async function init() {
  await pool.query(`CREATE TABLE IF NOT EXISTS people (
    key TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    shoe TEXT, pants TEXT, shirt TEXT, sweater TEXT, notes TEXT,
    updated_at TIMESTAMPTZ DEFAULT now()
  )`);
}

const half = (a, b) => { const o = []; for (let x = a; x <= b; x += 0.5) o.push(String(x)); return o; };
const LETTERS = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'];
const KIDS = ['Baby 0-3 months', 'Baby 3-6 months', 'Baby 6-9 months', 'Baby 12 months', 'Baby 18 months', 'Baby 24 months', '2T', '3T', '4T', '5T', 'Kids XS (4-5)', 'Kids S (6-7)', 'Kids M (8)', 'Kids L (10-12)', 'Kids XL (14-16)'];
const OPTIONS = {
  shoe: [
    ['Men', half(6, 15).map(s => "Men's " + s)],
    ['Women', half(5, 12).map(s => "Women's " + s)],
    ['Kids', [...half(10, 13).map(s => 'Kids ' + s), ...half(1, 7).map(s => 'Kids ' + s + 'Y')]],
    ['Toddler and baby', [...[2,3,4,5,6,7,8,9,10].map(s => 'Toddler ' + s), 'Baby 0-3 months', 'Baby 3-6 months', 'Baby 6-12 months']],
  ],
  pants: [
    ['Regular sizes', LETTERS],
    ["Men's waist", [28,29,30,31,32,33,34,36,38,40,42,44].map(w => 'Waist ' + w)],
    ["Women's", [0,2,4,6,8,10,12,14,16,18,20].map(n => "Women's " + n)],
    ['Kids and baby', KIDS],
  ],
  shirt: [['Regular sizes', LETTERS], ['Kids and baby', KIDS]],
  sweater: [['Regular sizes', LETTERS], ['Kids and baby', KIDS]],
};
const FIELDS = [
  ['shoe', 'Shoe size', 'Zapatos', '👟'],
  ['pants', 'Pant size', 'Pantalón', '👖'],
  ['shirt', 'Shirt size', 'Camisa', '👕'],
  ['sweater', 'Sweater / hoodie', 'Suéter', '🧥'],
];

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const allowed = f => new Set(OPTIONS[f].flatMap(g => g[1]));

function select(f, label) {
  const groups = OPTIONS[f].map(([g, opts]) => `<optgroup label="${esc(g)}">${opts.map(o => `<option>${esc(o)}</option>`).join('')}</optgroup>`).join('');
  return `<select id="${f}" name="${f}"><option value="">Pick ${esc(label.toLowerCase())}…</option>${groups}<option value="Not sure">Not sure</option></select>`;
}

function page(rows, msg) {
  const cards = rows.length ? rows.map(r => `
    <li class="card">
      <h3>${esc(r.name)}</h3>
      <dl>${FIELDS.map(([f, l, , i]) => `<div><dt>${i} ${l}</dt><dd>${esc(r[f]) || '<span class="na">—</span>'}</dd></div>`).join('')}</dl>
      ${r.notes ? `<p class="notes">🎁 ${esc(r.notes)}</p>` : ''}
    </li>`).join('') : `<li class="empty">No one yet. Be the first! 🎄</li>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Family Christmas sizes</title>
<meta property="og:title" content="🎄 Family Christmas Sizes">
<meta property="og:description" content="Add your sizes so we know what to get you this Christmas!">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Mountains+of+Christmas:wght@700&family=Nunito:wght@500;700;800&display=swap" rel="stylesheet">
<style>
:root{--red:#b3121c;--deep:#7a0b12;--green:#14532d;--gold:#f2c14e;--snow:#fffaf2;--ink:#1d1d1d}
*{box-sizing:border-box;min-width:0}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--snow);color:var(--ink);font:18px/1.5 Nunito,system-ui,sans-serif}
header{position:relative;overflow:hidden;background:linear-gradient(180deg,var(--deep),var(--red));color:#fff;text-align:center;padding:calc(env(safe-area-inset-top,0px) + 28px) max(5vw,16px) 70px}
header h1{font-family:'Mountains of Christmas',Georgia,serif;font-size:clamp(40px,11vw,68px);line-height:1;margin:6px 0 10px;text-shadow:0 3px 0 rgba(0,0,0,.25)}
header p{margin:0 auto;max-width:30em;font-size:19px;font-weight:700}
header .es{display:block;font-weight:500;opacity:.85;font-size:16px}
.snow{position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(#fff 1.6px,transparent 2px),radial-gradient(#fff 1px,transparent 1.5px);background-size:46px 46px,23px 23px;background-position:0 0,11px 17px;opacity:.5}
.trees{position:absolute;left:0;right:0;bottom:-1px;height:60px}
main{max-width:760px;margin:-34px auto 0;padding:0 max(4vw,14px) 60px;position:relative}
.box{background:#fff;border-radius:22px;box-shadow:0 10px 30px rgba(122,11,18,.15);padding:24px clamp(16px,4vw,32px);border-top:8px solid var(--green)}
.box h2{margin:0 0 4px;font-size:26px;color:var(--green)}
.hint{margin:0 0 18px;color:#555;font-size:16px}
label{display:block;font-weight:800;font-size:19px;margin:16px 0 6px}
label small{font-weight:500;color:#666;font-size:15px}
input,select,textarea{width:100%;font:inherit;font-size:19px;padding:14px;border:2px solid #cfc6b8;border-radius:14px;background:#fff;color:var(--ink);min-height:56px}
select{appearance:none;-webkit-appearance:none;background-image:linear-gradient(45deg,transparent 50%,var(--red) 50%),linear-gradient(135deg,var(--red) 50%,transparent 50%);background-position:calc(100% - 22px) 50%,calc(100% - 15px) 50%;background-size:7px 7px;background-repeat:no-repeat;padding-right:40px}
input:focus,select:focus,textarea:focus{outline:3px solid var(--gold);border-color:var(--red)}
button{margin-top:24px;width:100%;min-height:64px;border:0;border-radius:16px;background:var(--green);color:#fff;font:800 22px Nunito,system-ui,sans-serif;box-shadow:0 5px 0 #0b3a1e;cursor:pointer}
button:active{transform:translateY(3px);box-shadow:0 2px 0 #0b3a1e}
.msg{background:#e7f6ec;border:2px solid var(--green);color:var(--green);font-weight:800;border-radius:14px;padding:14px 16px;margin:0 0 18px;font-size:19px}
.list h2{font-family:'Mountains of Christmas',Georgia,serif;font-size:40px;color:var(--red);text-align:center;margin:44px 0 12px}
ul{list-style:none;margin:0;padding:0;display:grid;gap:14px}
.card{background:#fff;border-radius:18px;padding:16px 18px;border-left:8px solid var(--red);box-shadow:0 4px 14px rgba(0,0,0,.07)}
.card:nth-child(even){border-left-color:var(--green)}
.card h3{margin:0 0 8px;font-size:23px}
dl{margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px 14px}
dt{font-size:14px;color:#666;font-weight:700}
dd{margin:0;font-size:19px;font-weight:800}
.na{color:#bbb}
.notes{margin:10px 0 0;padding-top:10px;border-top:1px dashed #ddd;font-size:17px}
.empty{text-align:center;color:#777;padding:20px}
footer{text-align:center;color:#888;font-size:15px;padding:0 16px 40px}
@media(prefers-reduced-motion:no-preference){.snow{animation:fall 14s linear infinite}@keyframes fall{to{background-position:0 460px,11px 247px}}}
</style></head><body>
<header>
  <div class="snow"></div>
  <div style="font-size:44px" aria-hidden="true">🎄🎁⭐</div>
  <h1>Family Christmas Sizes</h1>
  <p>Put your sizes below so we know what to get you!<span class="es">¡Pon tus tallas para saber qué regalarte!</span></p>
  <svg class="trees" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path fill="#fffaf2" d="M0 60V40l20-28 20 28 15-18 22 30 18-34 24 34 16-20 20 26 22-36 22 36 18-22 20 24 22-32 22 32 16-18 22 26 20-30 22 30 20-22 20 22V60z"/></svg>
</header>
<main>
  <form class="box" method="post" action="/">
    ${msg ? `<p class="msg">${esc(msg)}</p>` : ''}
    <h2>Add your sizes</h2>
    <p class="hint">Type your name, then tap each box and pick. Need to fix something? Just put your same name again.<br><i>Escribe tu nombre y escoge tus tallas.</i></p>
    <label for="name">Your name <small>· Tu nombre</small></label>
    <input id="name" name="name" required maxlength="60" autocomplete="name" placeholder="Example: Grandma Rosa">
    ${FIELDS.map(([f, l, es, i]) => `<label for="${f}">${i} ${l} <small>· ${es}</small></label>${select(f, l)}`).join('')}
    <label for="notes">🎁 Anything else? <small>· Colors you like, wish list</small></label>
    <textarea id="notes" name="notes" rows="2" maxlength="300" placeholder="Example: likes red, no wool"></textarea>
    <button type="submit">Save my sizes 🎅</button>
  </form>
  <section class="list">
    <h2>Everyone's sizes</h2>
    <ul>${cards}</ul>
  </section>
</main>
<footer>Merry Christmas! ❤️</footer>
</body></html>`;
}

async function readBody(req) {
  let b = '';
  for await (const c of req) { b += c; if (b.length > 1e5) break; }
  return Object.fromEntries(new URLSearchParams(b));
}

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (url.pathname === '/healthz') { res.writeHead(200); return res.end('ok'); }
    if (url.pathname !== '/') { res.writeHead(302, { Location: '/' }); return res.end(); }
    if (req.method === 'POST') {
      const b = await readBody(req);
      const name = String(b.name || '').trim().replace(/\s+/g, ' ').slice(0, 60);
      if (name) {
        const v = {};
        for (const [f] of FIELDS) { const x = String(b[f] || ''); v[f] = allowed(f).has(x) || x === 'Not sure' ? x : null; }
        const notes = String(b.notes || '').trim().slice(0, 300) || null;
        await pool.query(`INSERT INTO people(key,name,shoe,pants,shirt,sweater,notes) VALUES($1,$2,$3,$4,$5,$6,$7)
          ON CONFLICT(key) DO UPDATE SET name=$2,
            shoe=COALESCE($3,people.shoe), pants=COALESCE($4,people.pants), shirt=COALESCE($5,people.shirt),
            sweater=COALESCE($6,people.sweater), notes=COALESCE($7,people.notes), updated_at=now()`,
          [name.toLowerCase(), name, v.shoe, v.pants, v.shirt, v.sweater, notes]);
      }
      res.writeHead(303, { Location: name ? '/?saved=' + encodeURIComponent(name) : '/' });
      return res.end();
    }
    const { rows } = await pool.query('SELECT * FROM people ORDER BY lower(name)');
    const saved = url.searchParams.get('saved');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(page(rows, saved ? `Saved! Thank you, ${saved.slice(0, 60)} 🎄` : ''));
  } catch (e) {
    console.error(e);
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('Something went wrong. Please try again in a minute.');
  }
}).listen(process.env.PORT || 3000, () => init().catch(e => console.error('init failed', e)));
