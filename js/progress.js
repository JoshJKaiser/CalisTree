/* Unlock rules and saved progress. No DOM access here, so it can be tested in Node. */
class Progress {
  constructor(skills, storage) {
    this.skills = skills;
    this.byId = new Map(skills.map(s => [s.id, s]));
    this.children = new Map(skills.map(s => [s.id, []]));
    for (const s of skills) for (const p of Object.keys(s.pre)) this.children.get(p).push(s.id);
    this.storage = storage;
    this.logs = {};
    this.updated = null;
    this.saveError = null;
    this.load();
  }
  static KEY = 'calistree.save.v1';

  load() {
    let raw = null;
    try { raw = this.storage.getItem(Progress.KEY); } catch (e) { this.saveError = e; return; }
    if (!raw) { this.logs = {}; this.updated = null; return; }
    try { this.apply(JSON.parse(raw)); }
    catch (e) {
      // Keep the unreadable save so it is not overwritten by the next log.
      try { this.storage.setItem(Progress.KEY + '.damaged', raw); } catch (_) { /* reported below */ }
      this.saveError = e;
    }
  }
  apply(data) {
    if (!data || data.app !== 'calistree' || typeof data.logs !== 'object' || !data.logs) throw new Error('This is not a CalisTree save file.');
    const logs = {};
    for (const [id, list] of Object.entries(data.logs)) {
      if (!Array.isArray(list)) throw new Error('The save file is damaged.');
      // Ids no longer in the tree are kept, so editing skills.js never loses history.
      logs[id] = list.map(e => {
        if (!e || !Number.isInteger(e.v) || e.v < 1 || e.v > 999 || !/^\d{4}-\d\d-\d\d$/.test(e.d)) throw new Error('The save file is damaged.');
        return { d: e.d, v: e.v };
      });
    }
    this.logs = logs;
    this.updated = data.updated || null;
  }
  serialize() { return JSON.stringify({ app: 'calistree', version: 1, updated: this.updated, logs: this.logs }, null, 1); }
  save() {
    this.updated = new Date().toISOString();
    try { this.storage.setItem(Progress.KEY, this.serialize()); this.saveError = null; return true; }
    catch (e) { this.saveError = e; return false; }
  }

  best(id) { return (this.logs[id] || []).reduce((m, e) => Math.max(m, e.v), 0); }
  met(id, need) { return this.best(id) >= need; }
  unlocked(id) { return Object.entries(this.byId.get(id).pre).every(([p, n]) => this.met(p, n) && this.unlocked(p)); }
  mastered(id) { return this.unlocked(id) && this.best(id) >= this.byId.get(id).goal; }
  state(id) {
    if (!this.unlocked(id)) return 'locked';
    if (this.mastered(id)) return 'done';
    return this.best(id) ? 'prog' : 'open';
  }
  log(id, value, date) {
    if (!this.unlocked(id)) throw new Error('Locked skills cannot be logged.');
    if (!Number.isInteger(value) || value < 1 || value > 999) throw new Error('Enter a whole number from 1 to 999.');
    const was = new Set(this.skills.filter(s => this.unlocked(s.id)).map(s => s.id));
    const wasDone = this.mastered(id), prev = this.best(id);
    (this.logs[id] = this.logs[id] || []).push({ d: date, v: value });
    this.save();
    return {
      unlocked: this.skills.filter(s => !was.has(s.id) && this.unlocked(s.id)).map(s => s.id),
      mastered: !wasDone && this.mastered(id), record: value > prev,
    };
  }
  remove(id, index) {
    const [entry] = this.logs[id].splice(index, 1);
    if (!this.logs[id].length) delete this.logs[id];
    this.save();
    return entry;
  }
  restore(id, index, entry) { (this.logs[id] = this.logs[id] || []).splice(index, 0, entry); this.save(); }
  reset() { this.logs = {}; this.save(); }

  points() {
    const weight = [0, 50, 100, 200, 400];
    let have = 0, total = 0;
    for (const s of this.skills) {
      total += weight[s.tier];
      if (this.unlocked(s.id)) have += weight[s.tier] * Math.min(1, this.best(s.id) / s.goal);
    }
    const raw = 49 * Math.sqrt(have / total);
    return { have: Math.round(have), total, level: 1 + Math.floor(raw + 1e-9), frac: raw >= 49 ? 1 : raw % 1 };
  }
}
if (typeof module !== 'undefined') module.exports = { Progress };
