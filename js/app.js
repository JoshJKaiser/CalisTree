(() => {
  const $ = s => document.querySelector(s);
  const W = 165, H = 122, BASE = 268, R = 36, MID = 10.75;
  let storage; try { storage = window.localStorage; } catch (_) { storage = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } }; }
  const P = new Progress(SKILLS, storage);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const unitWord = { r: 'reps', s: 'sec', R: 'reps per side', H: 'sec per side' };
  const short = (u, n) => ({ r: n === 1 ? `${n} rep` : `${n} reps`, s: `${n} s`, R: n === 1 ? `${n} rep / side` : `${n} reps / side`, H: `${n} s / side` })[u];
  const isTime = u => u === 's' || u === 'H';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const niceDate = d => new Date(d + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  const rest = s => isTime(s.unit) ? (s.tier > 2 ? '2–3 min' : '60–90 s') : (s.tier > 2 ? '3 min' : s.tier > 1 ? '2 min' : '90 s');

  /* ── layout ── */
  for (const s of SKILLS) {
    const b = BRANCHES[s.branch];
    s.x = (b.x + s.col - MID) * W;
    s.y = b.y * (BASE + s.row * H);
  }
  const medCol = { levers: 3, pull: 2.5, overhead: 3, core: 3, legs: 3.5, push: 3 };
  for (const [k, b] of Object.entries(BRANCHES)) { b.mx = (b.x + medCol[k] - MID) * W; b.my = b.y * 146; }

  // Vertical runs joined by a chamfered horizontal run just above the parent row.
  function route(x1, y1, x2, y2, dir, off = 0) {
    if (Math.abs(x1 - x2) < 1) return `M${x1} ${y1}V${y2}`;
    const c = 18, h = Math.sign(x2 - x1), bus = y1 + dir * (H / 2 + off);
    return `M${x1} ${y1}V${bus - dir * c}L${x1 + h * c} ${bus}H${x2 - h * c}L${x2} ${bus + dir * c}V${y2}`;
  }

  /* ── build the map once ── */
  const defs = [], out = [];
  for (const [k, b] of Object.entries(BRANCHES)) {
    defs.push(`<radialGradient id="g-${k}" cx=".35" cy=".28" r=".9"><stop offset="0" stop-color="color-mix(in srgb, ${b.color} 78%, #fff)"/><stop offset=".55" stop-color="${b.color}"/><stop offset="1" stop-color="color-mix(in srgb, ${b.color} 62%, #04101c)"/></radialGradient>
      <radialGradient id="h-${k}"><stop offset="0" stop-color="${b.color}" stop-opacity=".5"/><stop offset="1" stop-color="${b.color}" stop-opacity="0"/></radialGradient>`);
  }
  defs.push('<radialGradient id="gold"><stop offset="0" stop-color="#f7dc62" stop-opacity=".55"/><stop offset="1" stop-color="#f7dc62" stop-opacity="0"/></radialGradient>');
  $('#defs').innerHTML = defs.join('');

  for (const [k, b] of Object.entries(BRANCHES)) {
    const own = SKILLS.filter(s => s.branch === k), xs = own.map(s => s.x), rows = Math.max(...own.map(s => s.row));
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = b.y * (BASE + rows * H / 2), r = rows * H / 2 + 190;
    out.push(`<path class="region" d="M${cx} ${cy - r}L${cx + r} ${cy}L${cx} ${cy + r}L${cx - r} ${cy}Z" style="--c:${b.color}"/>`);
    b.box = { x: Math.min(...xs) - 110, w: Math.max(...xs) - Math.min(...xs) + 220, y: b.y < 0 ? -(BASE + rows * H) - 70 : 40, h: BASE + rows * H + 50 };
  }
  for (const [k, b] of Object.entries(BRANCHES)) out.push(`<path class="edge trunk met" d="M0 0H${b.mx - Math.sign(b.mx) * 18}L${b.mx} ${b.y * 18}V${b.my}"/>`);

  // Links to other branches, or that would run behind another node, are drawn only while a skill is selected.
  const hiddenLink = (p, s) => {
    const q = P.byId.get(p);
    return q.branch !== s.branch || SKILLS.some(o => o.branch === s.branch && Math.abs(o.col - s.col) < .4 && o.row > q.row && o.row < s.row);
  };
  const edges = [];
  for (const s of SKILLS) {
    const dir = BRANCHES[s.branch].y, b = BRANCHES[s.branch];
    const inside = Object.keys(s.pre).filter(p => !hiddenLink(p, s));
    if (!inside.length) edges.push({ from: null, to: s.id, d: route(b.mx, b.my, s.x, s.y, dir, 6) });
    inside.forEach(p => {
      const q = P.byId.get(p);
      edges.push({ from: p, to: s.id, d: route(q.x, q.y, s.x, s.y, dir, (q.col % 2 ? 1 : -1) * 5) });
    });
  }
  out.push('<g id="edges">' + edges.map((e, i) => `<path class="edge" data-e="${i}" d="${e.d}"/>`).join('') + '</g><g id="cross"></g>');

  for (const [k, b] of Object.entries(BRANCHES)) out.push(`<g class="med" data-branch="${k}" transform="translate(${b.mx} ${b.my})" style="--c:${b.color}">
      <g class="medc"><circle r="40" class="medbg"/><circle r="33" class="medin"/><text class="mednum" y="9"></text>
      <text class="medname" x="54" y="-1">${b.name.toUpperCase()}</text></g><text class="medsub" x="54" y="20">${b.sub}</text></g>`);

  const circ = 2 * Math.PI * (R + 5);
  const wrap = name => {
    if (name.length <= 21) return [name];
    const w = name.split(' '); let best = null;
    for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(a.length, b.length); if (!best || m < best.m) best = { m, l: [a, b] }; }
    return best ? best.l : [name];
  };
  for (const s of SKILLS) {
    const l = wrap(s.name), big = s.milestone;
    out.push(`<g class="node${big ? ' big' : ''}" id="n-${s.id}" data-id="${s.id}" tabindex="0" role="button" transform="translate(${s.x} ${s.y})" style="--c:${BRANCHES[s.branch].color}">
      <circle class="halo" r="74" fill="url(#h-${s.branch})"/>
      <g class="core">${big ? `<path class="crest" d="M0-55L55 0L0 55L-55 0Z"/>` : ''}
      <circle class="disc" r="${R}" fill="url(#g-${s.branch})"/><circle class="track" r="${R + 5}"/>
      <circle class="ring" r="${R + 5}" stroke-dasharray="${circ}" stroke-dashoffset="${circ}" transform="rotate(-90)"/>
      <g class="pose" transform="translate(-26 -26) scale(.52)">${poseSVG(s.pose)}</g>
      <g class="lock" transform="translate(26 24)"><circle r="11"/><path d="M-4-1v-3a4 4 0 0 1 8 0v3M-5.5-1h11v7h-11z"/></g>
      <g class="tick" transform="translate(26 24)"><circle r="11"/><path d="M-5 0l3.5 4l6.5-7.5"/></g></g>
      <text class="label" y="${(big ? 66 : 58)}">${l.map((t, i) => `<tspan x="0" dy="${i ? 15 : 0}">${esc(t)}</tspan>`).join('')}</text></g>`);
  }
  out.push('<g id="hub"></g><g id="fx"></g>');
  $('#world').innerHTML = out.join('');
  const nodeEl = id => document.getElementById('n-' + id);
  const edgeEls = [...document.querySelectorAll('[data-e]')];

  $('#tabs').innerHTML = `<button data-tab="all">All</button>` + ['levers', 'pull', 'overhead', 'push', 'legs', 'core'].map(k => `<button data-tab="${k}" style="--c:${BRANCHES[k].color}">${BRANCHES[k].name}<small></small></button>`).join('');
  $('#names').innerHTML = SKILLS.map(s => `<option value="${esc(s.name)}">`).join('');

  /* ── camera ── */
  const cam = { x: 0, y: 0, k: .5 };
  let anim = 0, currentTab = 'all';
  const svg = $('#map');
  function draw() {
    $('#world').setAttribute('transform', `translate(${innerWidth / 2 + cam.x} ${innerHeight / 2 + cam.y}) scale(${cam.k})`);
    svg.classList.toggle('far', cam.k < .68);
  }
  const clampK = k => Math.min(1.8, Math.max(.22, k));
  function clampPan(c) {
    const lx = 1950 * c.k, ly = 1300 * c.k;
    c.x = Math.min(lx, Math.max(-lx, c.x)); c.y = Math.min(ly, Math.max(-ly, c.y)); return c;
  }
  function fly(to) {
    cancelAnimationFrame(anim); to.k = clampK(to.k); clampPan(to);
    if (calm.matches || document.hidden) { Object.assign(cam, to); draw(); return; }
    const from = { ...cam }, t0 = performance.now();
    const step = t => {
      const p = Math.min(1, (t - t0) / 520), e = 1 - Math.pow(1 - p, 3);
      for (const a of ['x', 'y', 'k']) cam[a] = from[a] + (to[a] - from[a]) * e;
      draw(); if (p < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  // The visible area excludes the header, footer and open detail panel.
  function view() {
    const open = !$('#panel').hidden && innerWidth > 800;
    const top = $('#top').offsetHeight + 8, bot = $('#bottom').offsetHeight + 8, right = open ? $('#panel').offsetWidth + 20 : 0;
    return { cx: (innerWidth - right) / 2, cy: top + (innerHeight - top - bot) / 2, w: innerWidth - right, h: innerHeight - top - bot };
  }
  function frame(box, max = 1.1) {
    const v = view(), k = Math.min(max, clampK(Math.min(v.w / box.w, v.h / box.h)));
    fly({ k, x: v.cx - innerWidth / 2 - (box.x + box.w / 2) * k, y: v.cy - innerHeight / 2 - (box.y + box.h / 2) * k });
  }
  const all = (() => { const b = Object.values(BRANCHES).map(b => b.box); const x = Math.min(...b.map(q => q.x)), y = Math.min(...b.map(q => q.y)); return { x, y, w: Math.max(...b.map(q => q.x + q.w)) - x, h: Math.max(...b.map(q => q.y + q.h)) - y }; })();
  function go(tab) {
    currentTab = tab;
    document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-current', b.dataset.tab === tab));
    if (tab === 'all') return frame(all);
    // Stay close enough to read names; if the branch is taller than the view, centre on what is being trained.
    const v = view(), box = BRANCHES[tab].box, k = Math.max(.82, Math.min(1.1, v.w / box.w, v.h / box.h)), h = Math.min(box.h, v.h / k);
    const active = SKILLS.filter(s => s.branch === tab && ['open', 'prog'].includes(P.state(s.id))).map(s => s.y);
    const mid = active.length ? active.reduce((a, b) => a + b) / active.length : box.y + box.h / 2;
    const cy = Math.min(box.y + box.h - h / 2, Math.max(box.y + h / 2, mid));
    fly({ k, x: v.cx - innerWidth / 2 - (box.x + box.w / 2) * k, y: v.cy - innerHeight / 2 - cy * k });
  }
  function center(id, k) {
    const s = P.byId.get(id), v = view(); k = k || Math.max(cam.k, .85);
    fly({ k, x: v.cx - innerWidth / 2 - s.x * k, y: v.cy - innerHeight / 2 - s.y * k });
  }
  function zoom(f, px = view().cx, py = view().cy) {
    cancelAnimationFrame(anim);
    const k = clampK(cam.k * f), r = k / cam.k, ox = px - innerWidth / 2, oy = py - innerHeight / 2;
    cam.x = ox - (ox - cam.x) * r; cam.y = oy - (oy - cam.y) * r; cam.k = k; clampPan(cam); draw();
  }

  const ptr = new Map(); let moved = 0, pinch = 0;
  svg.addEventListener('pointerdown', e => { if (e.button) return; cancelAnimationFrame(anim); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 1) moved = 0; pinch = 0; });
  addEventListener('pointermove', e => {
    const p = ptr.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]);
    moved += Math.abs(dx) + Math.abs(dy);
    if (ptr.size === 2) {
      const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) zoom(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d;
    } else if (moved > 5) { svg.classList.add('drag'); cam.x += dx; cam.y += dy; clampPan(cam); draw(); }
  });
  const drop = e => { ptr.delete(e.pointerId); pinch = 0; if (!ptr.size) svg.classList.remove('drag'); };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  svg.addEventListener('click', e => {
    if (moved > 5) return;
    const n = e.target.closest('.node'), m = e.target.closest('.med');
    if (n) select(n.dataset.id); else if (m) go(m.dataset.branch); else { close(); popups(); }
  });
  svg.addEventListener('wheel', e => {
    e.preventDefault(); cancelAnimationFrame(anim);
    const mouseWheel = e.deltaMode === 1 || (!e.deltaX && Math.abs(e.deltaY) >= 100 && Number.isInteger(e.deltaY));
    if (e.ctrlKey || e.metaKey) zoom(Math.exp(-e.deltaY * .01), e.clientX, e.clientY);
    else if (mouseWheel) zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY);
    else { cam.x -= e.deltaX; cam.y -= e.deltaY; clampPan(cam); draw(); }
  }, { passive: false });
  addEventListener('keydown', e => {
    if ($('#confirm').open) return;
    if (e.key === 'Escape') { if (document.querySelector('.pop:not([hidden])')) popups(); else close(); return; }
    if (e.target.matches('input')) return;
    const n = e.target.closest && e.target.closest('.node');
    if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(n.dataset.id); $('#panel').focus(); }
    else if (e.key === '/') { e.preventDefault(); $('#search').focus(); }
    else if (e.key === '+' || e.key === '=') zoom(1.2);
    else if (e.key === '-') zoom(1 / 1.2);
  });
  svg.addEventListener('focusin', e => { const n = e.target.closest('.node'); if (n && n.matches(':focus-visible')) center(n.dataset.id); });

  /* ── state → screen ── */
  let selected = null;
  const stateName = { locked: 'Locked', open: 'Unlocked', prog: 'In progress', done: 'Mastered' };
  function refresh() {
    let done = 0; const count = {}, active = [];
    for (const s of SKILLS) {
      const st = P.state(s.id), el = nodeEl(s.id), c = count[s.branch] = count[s.branch] || { done: 0, n: 0 };
      c.n++; if (st === 'done') { done++; c.done++; } else if (st !== 'locked') active.push(s);
      el.classList.remove('locked', 'open', 'prog', 'done'); el.classList.add(st);
      el.classList.toggle('sel', s.id === selected);
      el.querySelector('.ring').style.strokeDashoffset = circ * (1 - (st === 'locked' ? 0 : Math.min(1, P.best(s.id) / s.goal)));
      el.setAttribute('aria-label', `${s.name}, ${stateName[st]}`);
    }
    edges.forEach((e, i) => {
      const met = e.from ? P.unlocked(e.from) && P.met(e.from, P.byId.get(e.to).pre[e.from]) : P.unlocked(e.to);
      edgeEls[i].classList.toggle('met', met);
      edgeEls[i].classList.toggle('hot', !!selected && (e.from === selected || e.to === selected));
    });
    $('#edges').append(...edgeEls.filter(e => e.matches('.met')), ...edgeEls.filter(e => e.matches('.hot')));
    for (const [k, c] of Object.entries(count)) {
      document.querySelector(`[data-branch="${k}"] .mednum`).textContent = c.done;
      document.querySelector(`[data-tab="${k}"] small`).textContent = `${c.done}/${c.n}`;
    }
    const pts = P.points();
    $('#hub').innerHTML = `<circle r="150" fill="url(#gold)"/><path class="hubd" d="M0-86L86 0L0 86L-86 0Z"/><path class="hubi" d="M0-72L72 0L0 72L-72 0Z"/>
      <text class="hubk" y="-20">LEVEL</text><text class="hubn" y="26">${pts.level}</text>`;
    $('#rank').innerHTML = `<div class="lvl"><b>${pts.level}</b></div><div><div class="rt">Calis<span>Tree</span></div><div class="bar" title="Progress to the next level"><i style="width:${pts.frac * 100}%"></i></div><div class="rs">${done}/${SKILLS.length} mastered · ${pts.have} XP</div></div>`;
    $('#trainCount').textContent = active.length;
    drawCross(); renderTrain(active);
    $('#warn').hidden = !P.saveError;
    if (P.saveError) $('#warn').textContent = 'Progress could not be saved or read in this browser. Allow site data for this page, or download a backup before closing it.';
    $('#saveInfo').textContent = P.updated ? `Saved on this device. Last change ${new Date(P.updated).toLocaleString()}. Clearing site data erases it, so keep an occasional backup.` : 'Progress saves on this device each time you log a set.';
  }
  function drawCross() {
    const g = $('#cross'); if (!selected) { g.innerHTML = ''; return; }
    const s = P.byId.get(selected), links = [];
    for (const p of Object.keys(s.pre)) if (hiddenLink(p, s)) links.push([p, s.id]);
    for (const c of P.children.get(s.id)) if (hiddenLink(s.id, P.byId.get(c))) links.push([s.id, c]);
    g.innerHTML = links.map(([a, b]) => { const p = P.byId.get(a), q = P.byId.get(b); const same = p.branch === q.branch, bow = p.x - 90;
      return `<path class="crosslink${P.unlocked(a) && P.met(a, q.pre[a]) ? ' met' : ''}" d="M${p.x} ${p.y}C${same ? `${bow} ${p.y} ${q.x - 90} ${q.y}` : `${p.x} ${p.y * .45} ${q.x} ${q.y * .45}`} ${q.x} ${q.y}"/>`; }).join('');
  }
  function renderTrain(active) {
    $('#train').innerHTML = '<h2>In training</h2><p class="note">Unlocked and not yet mastered. Pick one or two per branch per session.</p>' + Object.entries(BRANCHES).map(([k, b]) => {
      const l = active.filter(s => s.branch === k); if (!l.length) return '';
      return `<h3 style="--c:${b.color}">${b.name}</h3>` + l.map(s => `<button class="row" data-go="${s.id}"><span>${esc(s.name)}</span><em>${P.best(s.id)} / ${short(s.unit, s.goal)}</em></button>`).join('');
    }).join('') + (active.length ? '' : '<p class="note">Every unlocked skill is mastered.</p>');
  }

  /* ── detail panel ── */
  function select(id) { selected = id; popups(); $('#panel').hidden = false; document.body.classList.add('panel-on'); refresh(); renderPanel(); $('#panel').scrollTop = 0; reveal(id); }
  function close() { if (!selected) return; const id = selected; const inside = $('#panel').contains(document.activeElement); selected = null; $('#panel').hidden = true; document.body.classList.remove('panel-on'); refresh(); if (inside) nodeEl(id).focus({ preventScroll: true }); }
  // Move only when the node is hidden behind the panel or too small to read.
  function reveal(id) {
    const s = P.byId.get(id), v = view(), x = innerWidth / 2 + cam.x + s.x * cam.k, y = innerHeight / 2 + cam.y + s.y * cam.k;
    if (cam.k < .6 || x < 60 || x > v.w - 60 || Math.abs(y - v.cy) > v.h / 2 - 60) center(id);
  }
  // First target, then each gate, then mastery, then one more than the record.
  function target(s) {
    const best = P.best(s.id);
    return best < s.start ? s.start : ([...P.children.get(s.id).map(c => P.byId.get(c).pre[s.id]), s.goal].filter(n => n > best).sort((a, b) => a - b)[0] || best + 1);
  }
  function video(id) {
    const v = VIDEOS[id]; if (!v) return '<p class="novid">No trusted how-to video found for this exact skill.</p>';
    return `<a class="video" href="https://www.youtube.com/watch?v=${v[0]}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><span><b>${esc(v[1])}</b><small>${esc(v[2])} on YouTube${v[3] ? '. Related tutorial, not this exact step' : ''}</small></span></a>`;
  }
  function renderPanel() {
    const s = P.byId.get(selected), b = BRANCHES[s.branch], st = P.state(s.id), best = P.best(s.id), kids = P.children.get(s.id), logs = P.logs[s.id] || [];
    const next = target(s);
    const pre = Object.entries(s.pre).map(([p, n]) => {
      const q = P.byId.get(p), have = P.best(p), ok = P.unlocked(p) && have >= n;
      return `<button class="req${ok ? ' ok' : ''}" data-go="${p}"><span>${esc(q.name)}</span><em>${ok ? '✓ ' : ''}${Math.min(have, n)} / ${short(q.unit, n)}</em><i><u style="width:${Math.min(100, have / n * 100)}%"></u></i></button>`;
    }).join('');
    const marks = [...new Set(kids.map(c => P.byId.get(c).pre[s.id]))].filter(n => n < s.goal).map(n => `<b style="left:${n / s.goal * 100}%" title="Gate at ${n}"></b>`).join('');
    $('#panel').tabIndex = -1; $('#panel').style.setProperty('--c', b.color);
    $('#panel').innerHTML = `
      <button class="x" id="closeP" aria-label="Close">×</button>
      <div class="hero ${st}"><svg viewBox="0 0 100 100" aria-hidden="true">${poseSVG(s.pose)}</svg></div>
      <div class="meta"><span class="tag">${b.name}</span><span>${TIERS[s.tier]}</span><span class="st ${st}">${stateName[st]}</span></div>
      <h2>${esc(s.name)}</h2><p class="cue">${esc(s.cue)}</p>
      ${video(s.id)}
      <p class="gear">${[...s.gear].map(g => `<span>${GEAR[g]}</span>`).join('')}</p>
      ${st === 'locked' ? `<section><h3>Unlock requirements</h3>${pre}</section>` : `
      <section class="logbox"><h3>Best clean set</h3>
        <div class="score"><strong>${best}</strong><span>/ ${s.goal} ${unitWord[s.unit]}</span></div>
        <div class="bar big"><i style="width:${Math.min(100, best / s.goal * 100)}%"></i>${marks}</div>
        <p class="note">${st === 'done' ? 'Mastered. Log a higher set to raise your record.' : best < s.start ? `First target: ${short(s.unit, s.start)}.` : `Next target: ${short(s.unit, next)}.`}</p>
        <form id="logf"><button type="button" class="btn" data-d="-1" aria-label="Decrease">−</button><input id="val" type="number" inputmode="numeric" min="1" max="999" step="1" required value="${Math.min(999, next)}" aria-label="${unitWord[s.unit]} completed"><button type="button" class="btn" data-d="1" aria-label="Increase">+</button><button class="btn go">Log ${isTime(s.unit) ? 'hold' : 'set'}</button></form></section>`}
      <section><h3>Train to master it</h3><table>${s.train.map(t => `<tr><td>${esc(t[0])}</td><td>${esc(t[1])}</td></tr>`).join('')}</table>
        <p class="note">Rest ${rest(s)} between sets, 2–3 sessions a week. Stop each set about one rep short of failure.</p></section>
      ${kids.length ? `<section><h3>Leads to</h3>${kids.map(c => { const q = P.byId.get(c), n = q.pre[s.id], more = Object.keys(q.pre).filter(p => p !== s.id && !(P.unlocked(p) && P.met(p, q.pre[p]))).length, ok = st !== 'locked' && best >= n;
        return `<button class="req${ok ? ' ok' : ''}" data-go="${c}"><span>${esc(q.name)}${more ? ` <small>+${more} other requirement${more > 1 ? 's' : ''}</small>` : ''}</span><em>${ok ? '✓ ' : ''}at ${short(s.unit, n)}</em></button>`; }).join('')}</section>` : ''}
      ${st !== 'locked' && pre ? `<section><h3>Prerequisites</h3>${pre}</section>` : ''}
      ${logs.length ? `<section><h3>History</h3>${logs.map((e, i) => `<div class="hist"><span>${niceDate(e.d)}</span><em>${short(s.unit, e.v)}</em><button data-del="${i}" aria-label="Delete entry of ${e.v} on ${niceDate(e.d)}">×</button></div>`).reverse().slice(0, 12).join('')}</section>` : ''}`;
  }
  $('#panel').addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.id === 'closeP') close();
    else if (t.dataset.go) select(t.dataset.go);
    else if (t.dataset.d) { const v = $('#val'); v.value = Math.min(999, Math.max(1, (parseInt(v.value, 10) || 0) + Number(t.dataset.d))); }
    else if (t.dataset.del) {
      const id = selected, i = Number(t.dataset.del), entry = P.remove(id, i); refresh(); renderPanel();
      toast('Entry deleted', P.byId.get(id).name, { undo: () => { P.restore(id, i, entry); refresh(); if (selected) renderPanel(); } });
    }
  });
  $('#panel').addEventListener('submit', e => {
    e.preventDefault(); logSet(selected, Number($('#val').value)); $('#val').focus({ preventScroll: true });
  });
  function logSet(id, value) {
    const s = P.byId.get(id), res = P.log(id, value, today());
    refresh(); if (selected) renderPanel();
    if (res.mastered) { burst(id, true); toast('Skill mastered', s.name, { gold: 1 }); }
    else if (res.record) toast('New best', `${s.name}: ${short(s.unit, P.best(id))}`);
    else toast('Set logged', s.name);
    res.unlocked.forEach((u, i) => setTimeout(() => {
      burst(u); const el = edges.findIndex(x => x.from === id && x.to === u); if (el >= 0) { edgeEls[el].classList.add('flash'); setTimeout(() => edgeEls[el].classList.remove('flash'), 1600); }
      toast('Skill unlocked', P.byId.get(u).name, { gold: 1, go: u });
    }, 350 + i * 300));
  }

  function burst(id, big) {
    if (calm.matches) return;
    const s = P.byId.get(id), g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('transform', `translate(${s.x} ${s.y})`);
    g.innerHTML = `<g class="burst${big ? ' max' : ''}"><circle r="40"/><circle r="40" class="b2"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0-48V-70" transform="rotate(${i * 30})"/>`).join('')}</g>`;
    $('#fx').append(g); setTimeout(() => g.remove(), 1500);
  }
  function toast(title, text, o = {}) {
    if (!o.gold) document.querySelectorAll('.toast:not(.gold)').forEach(e => e.remove());
    const d = document.createElement('div'); d.className = 'toast' + (o.gold ? ' gold' : '');
    d.innerHTML = `<div><b>${title}</b><span>${esc(text)}</span></div>${o.undo ? '<button class="btn">Undo</button>' : o.go ? '<button class="btn">View</button>' : ''}`;
    const kill = () => d.remove(), b = d.querySelector('button');
    if (b) b.onclick = () => { o.undo ? o.undo() : select(o.go); kill(); };
    $('#toasts').append(d); while ($('#toasts').children.length > 4) $('#toasts').firstChild.remove();
    setTimeout(kill, o.undo || o.go ? 7000 : 3500);
  }

  /* ── header, search, saves ── */
  function popups(show) {
    for (const [p, b] of [['#work', '#btnWork'], ['#train', '#btnTrain'], ['#menu', '#btnMenu']]) { const on = p === show && $(p).hidden; $(p).hidden = !on; $(b).setAttribute('aria-expanded', on); }
  }
  $('#btnTrain').onclick = () => popups('#train');
  $('#btnMenu').onclick = () => popups('#menu');
  $('#train').onclick = e => { const b = e.target.closest('[data-go]'); if (b) select(b.dataset.go); };
  $('#tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { popups(); go(b.dataset.tab); } };
  $('#zIn').onclick = () => zoom(1.25); $('#zOut').onclick = () => zoom(1 / 1.25); $('#zFit').onclick = () => go('all');
  const find = exact => {
    const q = $('#search').value.trim().toLowerCase(); if (!q) return;
    const s = SKILLS.find(s => s.name.toLowerCase() === q) || (!exact && SKILLS.find(s => s.name.toLowerCase().includes(q)));
    if (s) { select(s.id); $('#search').value = ''; } else if (!exact) toast('No match', q);
  };
  $('#search').addEventListener('change', () => find(true));
  $('#search').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); find(false); } });
  const ask = text => new Promise(r => { const d = $('#confirm'); d.querySelector('p').textContent = text; d.returnValue = 'no'; d.onclose = () => r(d.returnValue === 'yes'); d.showModal(); });
  // iOS keeps Home Screen apps' storage apart from Safari's, and Safari clears a site's storage after 7 days of use without a visit.
  const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const homeApp = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  $('#homeInfo').hidden = !iOS || homeApp;
  $('#btnExport').onclick = async () => {
    if (iOS && navigator.canShare) {
      const f = new File([P.serialize()], `calistree-backup-${today()}.json`, { type: 'application/json' });
      if (navigator.canShare({ files: [f] })) {
        try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; /* otherwise download instead */ }
      }
    }
    const a = document.createElement('a'), u = URL.createObjectURL(new Blob([P.serialize()], { type: 'application/json' }));
    a.href = u; a.download = `calistree-backup-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
  };
  $('#btnImport').onclick = () => $('#file').click();
  $('#file').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    let data; try { data = JSON.parse(await f.text()); new Progress(SKILLS, { getItem: () => null, setItem() {} }).apply(data); }
    catch (err) { toast('Backup not restored', err instanceof SyntaxError ? 'The file is not valid JSON.' : err.message); return; }
    if (!await ask('Replace the current progress with this backup?')) return;
    P.apply(data); P.save(); refresh(); if (selected) renderPanel(); popups(); toast('Backup restored', f.name);
  };
  $('#btnReset').onclick = async () => { if (await ask('Erase all logged sets? This cannot be undone.')) { P.reset(); refresh(); if (selected) renderPanel(); popups(); toast('Progress reset', 'All logs erased'); } };
  addEventListener('storage', e => { if (e.key === Progress.KEY || e.key === null) { P.load(); refresh(); if (selected) renderPanel(); } });

  /* ── workout ── */
  const WORK_KEY = 'calistree.workout.v1';
  let work = null;
  function loadWork() {
    work = null;
    try {
      const w = JSON.parse(storage.getItem(WORK_KEY));
      // A session belongs to one day. Skills that are no longer unlocked are dropped.
      if (w && w.d === today() && FOCUS[w.focus] && Array.isArray(w.ids)) work = { d: w.d, focus: w.focus, extra: !!w.extra, done: w.done || {}, ids: w.ids.filter(id => P.byId.has(id) && P.unlocked(id)) };
    } catch (_) { /* no saved session */ }
  }
  function saveWork() { try { storage.setItem(WORK_KEY, JSON.stringify(work)); } catch (_) { /* the save warning already covers this */ } }
  function newWork(focus, extra) { work = { d: today(), focus, extra, done: {}, ids: Workout.build(P, focus) }; saveWork(); renderWork(); }
  const restSec = s => isTime(s.unit) ? (s.tier > 2 ? 150 : 75) : (s.tier > 2 ? 180 : s.tier > 1 ? 120 : 90);
  function renderWork() {
    if (!work) return;
    const rows = work.ids.map(id => P.byId.get(id)), lines = s => s.train.slice(0, work.extra ? 2 : 1);
    const mins = 5 + rows.reduce((m, s) => m + lines(s).reduce((n, t) => n + Workout.minutes(t[1], restSec(s)), 0), 0);
    let total = 0, ticked = 0;
    const cards = rows.map(s => {
      const body = lines(s).map((t, i) => {
        const key = `${s.id}.${i}`, n = Workout.sets(t[1]), d = Math.min(n, work.done[key] || 0); total += n; ticked += d;
        return `<div class="wx"><span>${esc(t[0])}</span><em>${esc(t[1])}</em><div class="pips">${Array.from({ length: n }, (_, k) => `<button data-pip="${key}" data-n="${k + 1}" aria-pressed="${k < d}" aria-label="${esc(t[0])}, set ${k + 1} of ${n}">${k + 1}</button>`).join('')}</div></div>`;
      }).join('');
      return `<div class="wc" style="--c:${BRANCHES[s.branch].color}"><div class="wh"><svg viewBox="0 0 100 100" aria-hidden="true">${poseSVG(s.pose)}</svg><div><small>${BRANCHES[s.branch].name}</small><button class="wn" data-go="${s.id}">${esc(s.name)}</button></div>${Workout.swap(P, work.ids, s.id) ? `<button class="btn" data-swap="${s.id}">Swap</button>` : ''}</div>
        ${body}<p class="note">Rest ${rest(s)}. Best ${P.best(s.id)}, next target ${short(s.unit, target(s))}.</p>
        <form data-log="${s.id}"><label>Best clean set <input type="number" inputmode="numeric" min="1" max="999" step="1" required aria-label="Best clean set of ${esc(s.name)}, ${unitWord[s.unit]}"></label><span>${unitWord[s.unit]}</span><button class="btn">Log</button></form></div>`;
    }).join('');
    $('#work').innerHTML = `<div class="wt"><h2>Today's workout</h2><button class="x" data-x aria-label="Close">×</button></div>
      <div class="seg" role="group" aria-label="Focus">${Object.entries(FOCUS).map(([k, f]) => `<button data-focus="${k}" aria-pressed="${k === work.focus}">${f.name}</button>`).join('')}</div>
      <label class="chk"><input type="checkbox" id="extra"${work.extra ? ' checked' : ''}> Add an accessory exercise per skill</label>
      <p class="note">About ${Math.round(mins / 5) * 5} min, warm-up included. ${ticked} of ${total} sets done.</p>
      <div class="bar"><i style="width:${total ? ticked / total * 100 : 0}%"></i></div>
      ${rows.length ? `<p class="warm"><b>Warm up, 5 min.</b> Arm circles, wrist rocks on the mat, 10 scapular pulls, 10 slow squats, then an easy set of the first exercise.</p>${cards}
      <p class="note">If you can't reach the listed range, do each set to about one rep short of failure.</p>` : '<p class="warm">Every unlocked skill in this focus is mastered. Pick another focus.</p>'}
      <button class="btn" data-new>Start over with a new workout</button>`;
  }
  $('#btnWork').onclick = () => {
    if ($('#work').hidden) { loadWork(); if (!work || !work.ids.length) newWork(work ? work.focus : 'full', work ? work.extra : false); else renderWork(); if (selected) close(); }
    popups('#work');
  };
  $('#work').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if ('x' in d) { popups(); $('#btnWork').focus(); }
    else if (d.go) select(d.go);
    else if (d.focus) { if (d.focus !== work.focus) newWork(d.focus, work.extra); }
    else if ('new' in d) newWork(work.focus, work.extra);
    else if (d.swap) { const n = Workout.swap(P, work.ids, d.swap); if (n) { work.ids[work.ids.indexOf(d.swap)] = n; saveWork(); renderWork(); } }
    else if (d.pip) {
      const n = Number(d.n); work.done[d.pip] = work.done[d.pip] === n ? n - 1 : n; saveWork(); renderWork();
      $('#work').querySelector(`[data-pip="${d.pip}"][data-n="${n}"]`).focus({ preventScroll: true });
    }
  });
  $('#work').addEventListener('change', e => { if (e.target.id === 'extra') { work.extra = e.target.checked; saveWork(); renderWork(); $('#extra').focus(); } });
  $('#work').addEventListener('submit', e => { e.preventDefault(); logSet(e.target.dataset.log, Number(e.target.querySelector('input').value)); renderWork(); });

  /* ── background ── */
  const cv = $('#sky'), cx = cv.getContext('2d'); let stars = [], embers = [], last = 0;
  function sky() {
    const d = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(innerWidth * innerHeight / 9000);
    stars = Array.from({ length: n }, () => [Math.random() * innerWidth, Math.random() * innerHeight, Math.random() * 1.1 + .3, Math.random() * .5 + .15]);
    embers = Array.from({ length: 26 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 1.8 + .6, s: Math.random() * 9 + 4, p: Math.random() * 6.3 }));
    paint(0, 0);
  }
  function paint(t, dt) {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    for (const [x, y, r, a] of stars) { cx.fillStyle = `rgba(170,205,235,${a})`; cx.fillRect(x, y, r, r); }
    for (const e of embers) {
      e.y -= e.s * dt; e.x += Math.sin(t / 1800 + e.p) * 6 * dt; if (e.y < -10) { e.y = innerHeight + 10; e.x = Math.random() * innerWidth; }
      const a = .35 + .3 * Math.sin(t / 900 + e.p);
      cx.fillStyle = `rgba(255,190,120,${a * .18})`; cx.beginPath(); cx.arc(e.x, e.y, e.r * 4, 0, 7); cx.fill();
      cx.fillStyle = `rgba(255,205,150,${a})`; cx.beginPath(); cx.arc(e.x, e.y, e.r, 0, 7); cx.fill();
    }
  }
  function loop(t) { requestAnimationFrame(loop); if (calm.matches || t - last < 33) return; const dt = Math.min(.1, (t - last) / 1000); last = t; paint(t, dt); }

  let rz; addEventListener('resize', () => { draw(); clearTimeout(rz); rz = setTimeout(() => { sky(); if (!selected) go(currentTab); }, 120); });
  sky(); requestAnimationFrame(loop); refresh(); go('all'); cancelAnimationFrame(anim);
  { const v = view(), k = clampK(Math.min(v.w / all.w, v.h / all.h)); Object.assign(cam, { k, x: v.cx - innerWidth / 2 - (all.x + all.w / 2) * k, y: v.cy - innerHeight / 2 - (all.y + all.h / 2) * k }); draw(); }
})();
