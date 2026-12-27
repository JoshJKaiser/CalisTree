/* Builds a session from the skills being trained now. No DOM access here, so it can be tested in Node. */
const FOCUS = {
  full:  { name: 'Full body',    branches: ['overhead', 'pull', 'push', 'levers', 'legs', 'core'], each: 1 },
  upper: { name: 'Upper body',   branches: ['overhead', 'pull', 'push', 'levers'], each: 1 },
  lower: { name: 'Legs & core',  branches: ['legs', 'core'], each: 2 },
  push:  { name: 'Push',         branches: ['overhead', 'push'], each: 2 },
  pull:  { name: 'Pull',         branches: ['pull', 'levers'], each: 2 },
};
const Workout = {
  /*
   * Current steps in a branch, best choice first. Skills that still hold back another skill come before those
   * whose gates are all cleared, then the least recently trained, then the harder one.
   */
  candidates(P, branch) {
    const last = id => (P.logs[id] || []).reduce((m, e) => e.d > m ? e.d : m, '');
    const cleared = s => {
      const kids = P.children.get(s.id);
      return kids.length > 0 && kids.every(k => P.met(s.id, P.byId.get(k).pre[s.id]));
    };
    return P.skills.filter(s => s.branch === branch && ['open', 'prog'].includes(P.state(s.id)))
      .map(s => ({ s, c: cleared(s) ? 1 : 0, d: last(s.id) }))
      .sort((a, b) => a.c - b.c || a.d.localeCompare(b.d) || b.s.tier - a.s.tier || b.s.row - a.s.row)
      .map(x => x.s.id);
  },
  build(P, focus) {
    const f = FOCUS[focus];
    return f.branches.flatMap(b => this.candidates(P, b).slice(0, f.each));
  },
  /* The next current step in the same branch that is not already in the session, or null. */
  swap(P, ids, id) {
    const list = this.candidates(P, P.byId.get(id).branch), i = list.indexOf(id);
    return [...list.slice(i + 1), ...list.slice(0, Math.max(i, 0))].find(x => !ids.includes(x)) || null;
  },
  sets(dose) { const m = /^(\d+) ×/.exec(dose); return m ? Number(m[1]) : 1; },
  minutes(dose, restSeconds) {
    const m = /(\d+)(?:–(\d+))? min/.exec(dose);
    if (m) return Number(m[2] || m[1]);
    return this.sets(dose) * ((/per side/.test(dose) ? 70 : 35) + restSeconds) / 60;
  },
};
if (typeof module !== 'undefined') module.exports = { Workout, FOCUS };
