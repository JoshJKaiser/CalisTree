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
test('workouts use current steps only, rotate, and swap within a branch', () => {
  const { Workout, FOCUS } = require('../js/workout.js');
  const p = new Progress(SKILLS, mem());
  assert.equal(Workout.build(p, 'full').length, 6);
  p.log('hang', 30, '2026-01-01');
  assert.deepEqual(Workout.candidates(p, 'pull'), ['scap', 'hang']); // hang waits: scapular pull is the current step
  p.log('incline', 20, '2026-01-01'); p.log('pushup', 15, '2026-01-01');
  const first = Workout.candidates(p, 'push')[0]; p.log(first, 1, '2026-01-02');
  assert.notEqual(Workout.candidates(p, 'push')[0], first);
  for (const f of Object.keys(FOCUS)) {
    const ids = Workout.build(p, f);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) {
      assert.ok(['open', 'prog'].includes(p.state(id)));
      const n = Workout.swap(p, ids, id); if (n) assert.ok(!ids.includes(n) && p.byId.get(n).branch === p.byId.get(id).branch);
    }
  }
  for (const s of SKILLS) for (const t of s.train) assert.ok(Workout.minutes(t[1], 90) > 0 && Workout.sets(t[1]) <= 6, s.id);
});
test('video links point at real skills and use valid YouTube ids', () => {
  const { VIDEOS } = require('../js/videos.js');
  const ids = new Set(SKILLS.map(s => s.id));
  for (const [k, v] of Object.entries(VIDEOS)) {
    assert.ok(ids.has(k), k); assert.match(v[0], /^[\w-]{11}$/, k); assert.ok(v[1] && v[2], k);
  }
  assert.deepEqual([...ids].filter(i => !VIDEOS[i]).sort(), ['lsitdip', 'lsitmu']);
});
