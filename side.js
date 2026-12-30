// Legg inn e-postadressen her når den er klar. Da åpner skjemaet et e-postutkast i stedet for å kopiere.
const EPOST = '';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rolig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (navn, attr, far) => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', navn);
  for (const k in attr) e.setAttribute(k, attr[k]);
  far?.append(e); return e;
};
const velg = (knapper, valgt) => knapper.forEach(k => k.setAttribute('aria-pressed', k === valgt));

// En C med åpningen mot høyre. Den snus mot det den ser på.
const cform = r => { const a = .72, x = r * Math.cos(a), y = r * Math.sin(a); return `M${x} ${-y}A${r} ${r} 0 1 0 ${x} ${y}`; };

// Toppen: alle C-er ser på den lille Z-en
{
  const topp = $('.topp'), svg = $('.oyne');
  let cer = [], z, W, H, rute, pos, maal, gaar = 0, styrt = false;
  function tegn() {
    W = topp.clientWidth; H = topp.clientHeight; svg.replaceChildren(); cer = [];
    const kol = Math.max(6, Math.round(W / 104)); rute = W / kol;
    const boks = topp.getBoundingClientRect();
    const sperret = [$('nav', topp), ...$('.topp-tekst').children].map(e => {
      const o = document.createRange(); o.selectNodeContents(e);
      const b = e.matches('.knapp') ? e.getBoundingClientRect() : o.getBoundingClientRect();
      return [b.left - boks.left, b.top - boks.top, b.right - boks.left, b.bottom - boks.top];
    });
    const r = rute * .3;
    for (let y = rute / 2; y < H + rute / 2; y += rute) for (let k = 0; k < kol; k++) {
      const x = (k + .5) * rute, m = rute * .46;
      if (sperret.some(b => x + m > b[0] && x - m < b[2] && y + m > b[1] && y - m < b[3])) continue;
      const e = el('path', { class: 'c', d: cform(r), 'stroke-width': rute * .19 }, svg);
      cer.push({ e, x, y });
    }
    z = el('path', { class: 'z', d: 'M-10-11H10V-5L-2 5H10V11H-10V5L2-5H-10Z' }, svg);
  }
  function vis() {
    const s = rute / 46;
    z.setAttribute('transform', `translate(${pos.x} ${pos.y}) scale(${s})`);
    for (const c of cer) {
      const dx = pos.x - c.x, dy = pos.y - c.y, d = Math.hypot(dx, dy);
      const st = Math.min(1, Math.max(0, (d - rute * .45) / (rute * .45)));
      c.e.setAttribute('transform', `translate(${c.x} ${c.y}) rotate(${Math.atan2(dy, dx) * 180 / Math.PI}) scale(${st})`);
    }
  }
  function steg() {
    const dx = maal.x - pos.x, dy = maal.y - pos.y;
    pos.x += dx * .13; pos.y += dy * .13; vis();
    gaar = Math.hypot(dx, dy) > .4 ? requestAnimationFrame(steg) : 0;
  }
  const hvile = () => ({ x: W * (W < 760 ? .67 : .7), y: H * (W < 760 ? .27 : .36) });
  const start = () => { tegn(); pos = hvile(); vis(); };
  start();
  document.fonts.ready.then(start).then(() => {
    if (rolig) return;
    const h = hvile(), t0 = performance.now();
    (function inn(t) {
      if (styrt) return;
      const p = Math.min(1, Math.max(0, (t - t0) / 2600)), f = 1 - (1 - p) ** 3;
      pos = { x: W * 1.05 + (h.x - W * 1.05) * f, y: h.y + Math.sin(f * Math.PI * 2) * H * .16 }; vis();
      if (p < 1) requestAnimationFrame(inn);
    })(t0);
  });
  const flytt = e => {
    const b = topp.getBoundingClientRect(); styrt = true;
    maal = { x: e.clientX - b.left, y: e.clientY - b.top };
    if (rolig) { pos = maal; vis(); } else if (!gaar) gaar = requestAnimationFrame(steg);
  };
  topp.addEventListener('pointermove', flytt); topp.addEventListener('pointerdown', flytt);
  let bredde = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== bredde || Math.abs(topp.clientHeight - H) > 90) { bredde = innerWidth; styrt = true; start(); } });
}

// Byen
{
  const by = $('.bybilde'); let s = 11;
  const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  const rad = (farge, vindu, min, maks, bredde, hopp) => {
    for (let x = -20; x < 1620;) {
      const b = bredde * (.7 + r() * .7), h = min + r() * (maks - min);
      if (!hopp || x + b < 742 || x > 858) {
        const y = 700 - h, g = el('g', {}, by), type = r();
        el('rect', { x, y, width: b + 1, height: h, fill: farge }, g);
        if (type < .25) el('path', { d: `M${x} ${y}l${b / 2}-${b * .35} ${b / 2 + 1} ${b * .35}Z`, fill: farge }, g);
        else if (type < .5) el('rect', { x: x + b * .2, y: y - 26, width: b * .35, height: 27, fill: farge }, g);
        else if (type < .65) el('path', { d: `M${x + b * .7} ${y}v-60`, stroke: farge, 'stroke-width': 5 }, g);
        if (vindu) {
          const n = Math.max(2, Math.floor(b / 34)), d = b / n; let v = '';
          for (let j = y + 24; j < 680; j += 44) for (let i = 0; i < n; i++) if (r() > .12) v += `M${x + d * (i + .28)} ${j}h${d * .44}v22h${-d * .44}Z`;
          el('path', { d: v, fill: vindu }, g);
        }
        x += b;
      } else x += x < 742 ? Math.max(6, 742 - x) : 20;
    }
  };
  rad('#c9c9c9', '', 330, 600, 120);
  rad('#a6a6a6', '#b8b8b8', 230, 460, 130);
  rad('#6f6f6f', '#888', 150, 350, 120, true);
  el('rect', { x: 0, y: 686, width: 1600, height: 14, fill: '#111' }, by);
  const rek = el('g', { class: 'reklame' }, by);
  el('path', { d: 'M700 610V430M900 610V430M700 610h200M700 520l200 90M900 520l-200 90', stroke: '#111', 'stroke-width': 9, fill: 'none' }, rek);
  el('rect', { x: 575, y: 190, width: 450, height: 250, fill: '#ff5a0a' }, rek);
  el('text', { x: 800, y: 374, 'text-anchor': 'middle', 'font-size': 190, 'font-weight': 800, 'letter-spacing': -7, fill: '#111' }, rek).textContent = 'Her!';
  const hus = el('g', { class: 'hus-lite' }, by);
  el('path', { d: 'M773 686v-42l27-24 27 24v42Z', fill: '#fff' }, hus);
  el('path', { d: 'M764 650l36-32 36 32', stroke: '#111', 'stroke-width': 7, fill: 'none' }, hus);
  el('path', { d: 'M781 686v-28h15v28Z', fill: '#111' }, hus);
  el('path', { d: 'M804 658h14v12h-14Z', fill: '#111' }, hus);
  const k = $('#skiltknapp');
  k.onclick = () => {
    const paa = by.classList.toggle('paa'); 
    k.textContent = paa ? 'Ta ned skiltet' : 'Sett opp skilt';
    by.setAttribute('aria-label', paa ? 'Et stort oransje skilt på det lille huset sier: Her!' : 'En grå by med høye blokker. Midt i står et bitte lite hus.');
  };
}

// Plakaten
{
  const p = $('#plakat'), ut = $('#plakatstatus');
  const mangler = { t: 'Uten tekst må leseren finne poenget selv.', i: 'Uten illustrasjon ser ingen at sykkelen er lei seg.', d: 'Uten design ligner den et oppslag i trappa.' };
  const vis = () => {
    const av = [...'tid'].filter(k => !p.classList.contains(k));
    ut.textContent = av.length === 0 ? 'Tekst, illustrasjon og design er på.' : av.length === 3 ? 'Nå er bare beskjeden igjen.' : av.map(k => mangler[k]).join(' ');
    const lest = p.classList.contains('t') ? 'Sykkelen din savner deg. Åse fikser den.' : $('.lang', p).textContent;
    p.setAttribute('aria-label', `Plakat: ${lest}${p.classList.contains('i') ? ' Tegning av en sykkel med flatt dekk og en tåre.' : ''}`);
  };
  $$('.brytere button').forEach(b => b.onclick = () => { b.setAttribute('aria-checked', p.classList.toggle(b.dataset.del)); vis(); });
  vis();
}

// Teksten: tallet er rekkefølgen ordene strykes i, 0 blir stående
{
  const ord = 'Velkommen:5 innom:6 oss:7 i:8 butikken:9 vår:10 på:11 hjørnet,:12 hvor:13 vi:0 faktisk:1 har:0 åpent:0 for:14 alle:15 våre:16 kunder:17 hver:0 eneste:2 dag,:0 året:3 rundt.:4'.split(' ').map(o => o.split(':'));
  const s = $('#setning'), inn = $('#stryk'), ut = $('#ordtall'), maks = ord.filter(o => +o[1]).length;
  const sp = ord.map(([t]) => { const e = document.createElement('span'); e.textContent = t; s.append(e, ' '); return e; });
  inn.max = maks;
  const vis = () => {
    const n = +inn.value, ferdig = n === maks;
    sp.forEach((e, i) => { const k = +ord[i][1]; e.classList.toggle('ut', k > 0 && k <= n); });
    sp[9].textContent = ferdig ? 'Vi' : 'vi'; sp[19].textContent = ferdig ? 'dag.' : 'dag,';
    s.classList.toggle('ferdig', ferdig);
    ut.textContent = `${ord.length - n} av ${ord.length} ord igjen`;
    inn.setAttribute('aria-valuetext', ut.textContent);
  };
  inn.oninput = vis; vis();
}

// Måken
{ const d = $('.illdel'), k = $$('.stiler button'); k.forEach(b => b.onclick = () => { d.dataset.stil = b.dataset.stil; velg(k, b); }); }

// Avstand: størrelsen følger 2 delt på antall meter
{ const v = $('#vegg'), k = $$('.avstand button'); k.forEach(b => b.onclick = () => { v.style.setProperty('--m', b.dataset.m); velg(k, b); }); }

// Navnet på skiltet, med C-er som publikum
{
  const t = $('#tavle'), s = $('#tavletekst'), inn = $('#navn'), pub = $('.publikum'), k = $$('.farger button');
  const pass = () => {
    s.textContent = inn.value.trim() || 'Navnet ditt';
    s.style.fontSize = '100px';
    s.style.fontSize = Math.min(100 * t.clientWidth * .92 / s.offsetWidth, t.clientHeight * .82) + 'px';
  };
  const folk = () => {
    pub.replaceChildren();
    const W = pub.clientWidth, H = pub.clientHeight, n = Math.max(6, Math.round(W / 92)), b = W / n;
    for (let i = 0; i < n; i++) {
      const x = (i + .5) * b, y = H * (.52 + (i * 7 % 5 - 2) * .05), a = Math.atan2(-H * 1.7 - y, W / 2 - x) * 180 / Math.PI;
      el('path', { class: 'c', d: cform(Math.min(b * .32, H * .3)), 'stroke-width': b * .2, transform: `translate(${x} ${y}) rotate(${a})` }, pub);
    }
  };
  const alt = () => { pass(); folk(); };
  inn.oninput = pass; addEventListener('resize', alt); document.fonts.ready.then(alt);
  k.forEach(b => b.onclick = () => { t.dataset.farge = b.dataset.farge; velg(k, b); });
}

// Kontakt
{
  const f = $('#skjema'), st = $('#skjemastatus'), hva = $('#hva');
  if (EPOST) { $('#kontaktinfo').innerHTML = `Skriv til oss på <a href="mailto:${EPOST}">${EPOST}</a>, eller fyll ut her og få et ferdig utkast i e-posten din.`; $('#send').textContent = 'Åpne e-postutkast'; }
  f.onsubmit = async e => {
    e.preventDefault();
    const valg = $$('fieldset input:checked', f).map(i => i.value);
    if (!hva.value.trim()) { st.textContent = 'Skriv kort hva det gjelder først.'; hva.focus(); return; }
    const liste = valg.length > 1 ? valg.slice(0, -1).join(', ') + ' og ' + valg.at(-1) : valg[0];
    const tekst = ['Hei, C og bli Z!', '', ...(liste ? [`Jeg trenger ${liste}.`] : []), `Det gjelder: ${hva.value.trim()}`, ...($('#naar').value.trim() ? [`Når: ${$('#naar').value.trim()}`] : [])].join('\n');
    if (EPOST) { location.href = `mailto:${EPOST}?subject=${encodeURIComponent('Oppdrag')}&body=${encodeURIComponent(tekst)}`; return; }
    try { await navigator.clipboard.writeText(tekst); st.textContent = 'Utkastet er kopiert.'; }
    catch { st.textContent = 'Nettleseren lot oss ikke kopiere. Marker teksten i feltet og kopier den selv.'; }
  };
}
