// Run with: node --test
const test = require('node:test'), assert = require('node:assert');
const { SKILLS, BRANCHES, GEAR } = require('../js/skills.js');
const { POSES } = require('../js/poses.js');
const { Progress } = require('../js/progress.js');
const mem = (m = {}) => ({ m, getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; } });

test('tree data is consistent and every skill can be reached', () => {
  const p = new Progress(SKILLS, mem()), seen = new Set();
  assert.equal(p.byId.size, SKILLS.length);
  const spots = new Set(SKILLS.map(s => [s.branch, s.col, s.row].join()));
  assert.equal(spots.size, SKILLS.length);
  for (const s of SKILLS) {
    assert.ok(BRANCHES[s.branch] && POSES[s.pose] && 'rsRH'.includes(s.unit), s.id);
    assert.ok(s.start <= s.goal && s.train.length === 3 && s.train.every(t => t.length === 2), s.id);
    assert.ok([...s.gear].every(g => GEAR[g]), s.id);
    for (const [q, n] of Object.entries(s.pre)) assert.ok(p.byId.get(q) && n <= p.byId.get(q).goal, `${s.id} <- ${q}`);
  }
  for (let grew = true; grew;) { grew = false; for (const s of SKILLS) if (!seen.has(s.id) && Object.keys(s.pre).every(q => seen.has(q))) { seen.add(s.id); p.log(s.id, s.goal, '2026-01-01'); grew = true; } }
  assert.equal(seen.size, SKILLS.length);
  assert.equal(p.points().level, 50);
});
test('gates open at the exact rep count and close again when the log is removed', () => {
  const p = new Progress(SKILLS, mem()), d = '2026-01-01';
  assert.throws(() => p.log('hlr', 5, d));
  p.log('plank', 60, d); p.log('hollow', 20, d); p.log('hang', 20, d);
  p.log('hkr', 14, d); assert.equal(p.unlocked('hlr'), false);
  assert.deepEqual(p.log('hkr', 15, d).unlocked, ['hlr']);
  p.remove('hkr', 1); assert.equal(p.unlocked('hlr'), false);
  assert.throws(() => p.log('hkr', 0, d)); assert.throws(() => p.log('hkr', 2.5, d));
});
test('progress survives a reload, and bad saves are kept aside', () => {
  const s = mem(), p = new Progress(SKILLS, s); p.log('incline', 15, '2026-01-01');
  assert.equal(new Progress(SKILLS, s).unlocked('pushup'), true);
  const bad = mem({ [Progress.KEY]: '{oops' }), q = new Progress(SKILLS, bad);
  assert.ok(q.saveError); assert.equal(bad.m[Progress.KEY + '.damaged'], '{oops');
  assert.throws(() => p.apply({ logs: {} })); assert.throws(() => p.apply({ app: 'calistree', logs: { hang: [{ d: 'x', v: 1 }] } }));
  assert.equal(p.best('incline'), 15);
});
