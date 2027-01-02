/* PC Lab v2 — faux Supabase pour les tests (aucune donnée réelle, aucune connexion).
   Les pages test_prof.html et test_eleve.html le chargent à la place de la vraie base.
   Les données (classe fictive de 28 élèves) sont générées au chargement, toujours les mêmes. */
'use strict';
const SUPABASE_URL = 'test', SUPABASE_KEY = 'test', EMAIL_DOMAIN = '@test.invalid';
(() => {
  const ROLE = window.TEST_ROLE || 'prof';
  let graine = 42; const alea = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  const jourIso = d => d.toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' });
  const ilYa = n => { const d = new Date(); d.setDate(d.getDate() - n); return d; };
  // cartes des chapitres 1 à 6, lues dans le vrai index
  const x = new XMLHttpRequest(); x.open('GET', 'contenu/index.json', false); x.send();
  const idx = JSON.parse(x.responseText);
  const idsPart = p => p.ordre ? p.ordre.map(k => `${p.slug}-${k}`) : Array.from({ length: p.n }, (_, i) => `${p.slug}-${String(i + 1).padStart(2, '0')}`);
  const ouverts = [1, 2, 3, 4, 5, 6];
  const cartes = idx.chapitres.filter(c => ouverts.includes(c.num)).flatMap(c => c.parties.flatMap(idsPart));
  const PRENOMS = ['Inès', 'Yanis', 'Lina', 'Adam', null, 'Rayan', 'Chloé', 'Lucas', 'Maëlys', 'TS1-26-10', 'Léa', 'Mathis', 'Aya', 'Lucas B.', 'Sarah', 'Noah', 'Jade', 'Hugo', 'Manon', null, 'Enzo', 'Bilal', 'Camille', 'Enzo M.', 'Zoé', 'Louis', 'Anaïs', 'Mehdi'];
  const D = { classes: [{ id: 'c1', prof_id: 'p', nom: 'TS1 Spé PC', annee: '2026-2027', objectif_seances: 3, consulter: true, message: 'DS vendredi sur les chapitres 4 et 5.', message_le: ilYa(3).toISOString() }], cc: ouverts.map(n => ({ classe_id: 'c1', chapter_id: n, active: true })), masq: [], el: [], suivi: [], act: [] };
  PRENOMS.forEach((p, i) => {
    const id = 'e' + String(i + 1).padStart(2, '0'), assidu = alea();
    D.el.push({ id, eleve_id: id, classe_id: 'c1', identifiant: `TS1-26-${String(i + 1).padStart(2, '0')}`, prenom: p && !p.startsWith('TS1') ? p : null, user_id: i === 0 ? 'u-eleve' : 'u' + i, theme: 'ocean', actif: true });
    if (assidu < 0.15) return; // quelques élèves n'ont jamais travaillé
    cartes.forEach(c => { if (alea() < assidu) { const b = 1 + Math.floor(alea() * 5); D.suivi.push({ eleve_id: id, carte_id: c, boite: b, a_consolider: alea() < 0.15, prochaine: jourIso(ilYa(Math.floor(alea() * 10) - 5)), nb_reponses: 1 + b }); } });
    for (let j = 0; j < 80; j++) if (alea() < assidu * 0.6) {
      const ch = ouverts[Math.floor(alea() * ouverts.length)], sec = 120 + Math.floor(alea() * 1500), d = ilYa(j);
      d.setHours(16 + Math.floor(alea() * 6), Math.floor(alea() * 60));
      D.act.push({ eleve_id: id, jour: jourIso(d), chapitre: ch, secondes: sec, cartes: Math.max(1, Math.round(sec / 22)), derniere: d.toISOString() });
    }
  });
  const moi = D.el[0];
  // essais de QCM : la moitié des élèves, chapitre 6
  const QCM_TEST = new URLSearchParams(location.search).get('qcm') || ''; window.PANNE = QCM_TEST === 'panne';
  D.qcm = []; let gq = 7; const alq = () => (gq = (gq * 16807) % 2147483647) / 2147483647;
  D.el.forEach((e, i) => { if (i % 2) return; for (let s = 1; s <= 4; s++) for (let a = Math.floor(alq() * 3.4); a > 0; a--) { const q = Array.from({ length: 6 }, (_, j) => [`ch6-q${s}${String(1 + (j * 2 + a) % 12).padStart(2, '0')}`, 0, alq() < .7 ? 1 : 0]); D.qcm.push({ id: `t-${i}-${s}-${a}`, eleve_id: e.id, slug: 'ch6-p1-kepler', serie: s, ok: q.filter(x => x[2]).length, n: 6, questions: q, fait_le: new Date(Date.now() - (a * 2 + s) * 864e5 - i * 37e5).toISOString() }); } });
  D.qcm.sort((a, b) => a.fait_le < b.fait_le ? -1 : 1); window.TEST_D = D;
  D.tq = []; if (QCM_TEST !== 'absent') D.qcm.forEach(x => { const d = x.fait_le, n = 6; D.tq.push({ id: 't' + x.id, eleve_id: x.eleve_id, jour: jourIso(new Date(d)), chapitre: 6, secondes: 240 + Math.floor(alq() * 700), questions: n, derniere: d }); });
  // QCM commencés aujourd'hui, mélangés et retravaillés
  D.cours = D.el.slice(2, 15).map((e, i) => { const g = i % 6 === 4 ? 'melange' : i % 6 === 5 ? 'retravail' : 'serie', n = g === 'melange' ? 10 : g === 'retravail' ? 2 : 6, fait = g === 'retravail' ? 2 : 1 + i % (n - 1);
    return { id: 'd' + i, eleve_id: e.id, genre: g, slug: g === 'melange' ? null : 'ch6-p1-kepler', serie: g === 'melange' ? null : 1 + i % 4, chapitre: 6, fait, ok: Math.max(0, fait - i % 3), n, maj_le: new Date(Date.now() - (i % 4 === 3 ? 9 : .3) * 6e4).toISOString() }; });
  // ---- requêtes « tables »
  function Q(t) { this.t = t; this.f = {}; }
  ['select', 'order', 'limit'].forEach(m => Q.prototype[m] = function () { return this; });
  Q.prototype.eq = function (k, v) { this.f[k] = v; return this; };
  Q.prototype.in = function (k, v) { this.f[k] = new Set(v); return this; };
  Q.prototype.gte = function (k, v) { this.min = [k, v]; return this; };
  Q.prototype.lt = function (k, v) { this.max = [k, v]; return this; };
  // réponses carte par carte, reconstituées à partir de l'activité fictive
  let reponses = null;
  const lesReponses = () => reponses || (reponses = D.act.flatMap(t => { const l = cartes.filter(c => c.startsWith(`ch${t.chapitre}-`)), n = Math.max(1, Math.round(t.cartes * .6));
    return Array.from({ length: t.cartes }, (_, i) => ({ eleve_id: t.eleve_id, carte_id: l[i % Math.min(n, l.length)], cree_le: t.derniere })); }));
  Q.prototype.range = function (a, b) { this.r = [a, b]; return this; };
  Q.prototype.single = Q.prototype.maybeSingle = function () { this.un = true; return this; };
  ['insert', 'update', 'upsert'].forEach(m => Q.prototype[m] = function (v) { this.w = m; this.v = v; return this; });
  Q.prototype.delete = function () { this.w = 'delete'; return this; };
  const filtre = (l, f) => l.filter(o => Object.entries(f).every(([k, v]) => v instanceof Set ? v.has(o[k]) : o[k] === v));
  Q.prototype.then = function (ok, ko) {
    let d = null; const t = this.t;
    if (t === 'qcm_essais' && QCM_TEST === 'absent') return Promise.resolve({ data: null, error: { code: 'PGRST205', message: "Could not find the table 'public.qcm_essais' in the schema cache" } }).then(ok, ko);
    if (t === 'qcm_essais' && window.PANNE) return Promise.resolve({ data: null, error: { code: '', message: 'TypeError: Failed to fetch' } }).then(ok, ko);
    if (t === 'qcm_cours' && ['absent', 'sans6'].includes(QCM_TEST)) return Promise.resolve({ data: null, error: { code: 'PGRST205', message: 'schema cache' } }).then(ok, ko);
    const table = { qcm_cours: D.cours, classes: D.classes, eleves: D.el, classe_chapitres: D.cc, classe_parties_masquees: D.masq, carte_suivi: D.suivi, qcm_essais: D.qcm, carte_reponses: t === 'carte_reponses' ? lesReponses() : null }[t];
    if (t === 'profs') d = ROLE === 'prof' ? { id: 'p', nom: 'Test' } : null;
    else if (this.w === 'insert') { const v = { ...this.v }; if (t === 'classes') v.id = 'c' + (D.classes.length + 1); if (t === 'eleves') { v.id = v.eleve_id = 'n' + D.el.length; v.actif = true; } table && table.push(v); d = v; }
    else if (this.w === 'update') { filtre(table, this.f).forEach(o => Object.assign(o, this.v)); }
    else if (this.w === 'upsert') { const o = table.find(o => o.classe_id === this.v.classe_id && o.chapter_id === this.v.chapter_id); o ? Object.assign(o, this.v) : table.push({ ...this.v }); }
    else if (this.w === 'delete') { filtre(table, this.f).forEach(o => table.splice(table.indexOf(o), 1)); }
    else if (t === 'eleves' && this.f.user_id) d = ROLE === 'eleve' && this.f.user_id === 'u-eleve' ? moi : null;
    else if (table) { d = filtre(table, this.f); if (this.min) d = d.filter(o => o[this.min[0]] >= this.min[1]); if (this.max) d = d.filter(o => o[this.max[0]] < this.max[1]); if (this.r) d = d.slice(this.r[0], this.r[1] + 1); if (this.un) d = d[0] || null; }
    return Promise.resolve({ data: d, error: null }).then(ok, ko);
  };
  // ---- fonctions « rpc »
  const semaineDe = j => { const d = new Date(j + 'T12:00:00'); return Math.floor((new Date().setHours(12, 0, 0, 0) - d) / 864e5 / 7); };
  function profEleves() {
    return D.el.filter(e => e.actif).map(e => {
      const a = D.act.filter(t => t.eleve_id === e.eleve_id), s = D.suivi.filter(t => t.eleve_id === e.eleve_id);
      const der = a.map(t => t.derniere).sort().pop() || null, sem = k => new Set(a.filter(t => semaineDe(t.jour) === k && t.cartes >= 5).map(t => t.jour)).size;
      return { eleve_id: e.eleve_id, identifiant: e.identifiant, prenom: e.prenom, actif: true, derniere: der, jours_7: new Set(a.filter(t => (Date.now() - new Date(t.derniere)) < 7 * 864e5).map(t => t.jour)).size, s0: sem(0), s1: sem(1), s2: sem(2), s3: sem(3), vues: s.length, acquises: s.filter(t => t.boite >= 4 && !t.a_consolider).length, a_consolider: s.filter(t => t.a_consolider || t.boite <= 1).length };
    });
  }
  function profCartes() { const g = {}; D.suivi.forEach(t => { const r = g[t.carte_id] = g[t.carte_id] || { carte_id: t.carte_id, reponses: 0, non: 0, consolider: 0 }; r.reponses += t.nb_reponses; r.non += t.boite <= 2 ? 1 : 0; r.consolider += t.a_consolider || t.boite <= 1 ? 1 : 0; }); return Object.values(g); }
  const reponse = d => ({ data: d, error: null });
  function rpc(n, a) {
    if (n === 'enregistrer_qcm') {
      if (window.PANNE || QCM_TEST === 'absent') return Promise.resolve({ data: null, error: { code: '', message: 'TypeError: Failed to fetch' } });
      if (!D.qcm.some(x => x.id === a.p_id)) D.qcm.push({ id: a.p_id, eleve_id: moi.id, slug: a.p_slug, serie: a.p_serie, ok: a.p_questions.filter(x => x[2]).length, n: a.p_questions.length, questions: a.p_questions, fait_le: new Date(Date.now() - a.p_age * 1000).toISOString() });
      return Promise.resolve({ data: null, error: null });
    }
    if (n === 'enregistrer_qcm_cours') {
      if (QCM_TEST === 'sans6') return Promise.resolve({ data: null, error: { code: 'PGRST202', message: 'schema cache' } });
      if (window.PANNE) return Promise.resolve({ data: null, error: { code: '', message: 'TypeError: Failed to fetch' } });
      const o = D.cours.find(x => x.id === a.p_id), v = { id: a.p_id, eleve_id: moi.id, genre: a.p_genre, slug: a.p_slug, serie: a.p_serie, chapitre: a.p_chapitre, fait: a.p_fait, ok: a.p_ok, n: a.p_n, maj_le: new Date(Date.now() - a.p_age * 1000).toISOString() };
      if (!o) D.cours.push(v); else if (v.fait > o.fait) Object.assign(o, v); return Promise.resolve({ data: null, error: null });
    }
    if (n === 'prof_temps_qcm') { const absent = QCM_TEST === 'absent', p = Promise.resolve(absent ? { data: null, error: { code: 'PGRST202', message: 'Could not find the function' } } : reponse(D.tq)); p.range = (x, y) => absent ? p : Promise.resolve(reponse(D.tq.slice(x, y + 1))); return p; }
    if (n === 'enregistrer_temps_qcm') {
      if (window.PANNE || QCM_TEST === 'absent') return Promise.resolve({ data: null, error: { code: '', message: 'TypeError: Failed to fetch' } });
      const o = D.tq.find(x => x.id === a.p_id) || { id: a.p_id, eleve_id: moi.id, jour: jourIso(new Date()), chapitre: a.p_chapitre, secondes: 0, questions: 0 }; if (!D.tq.includes(o)) D.tq.push(o);
      o.secondes = Math.max(o.secondes, a.p_secondes); o.questions = Math.max(o.questions, a.p_questions); o.derniere = new Date().toISOString(); return Promise.resolve({ data: null, error: null });
    }
    if (n === 'prof_activite') { const l = D.act.slice(); const p = Promise.resolve(reponse(l)); p.range = (x, y) => Promise.resolve(reponse(l.slice(x, y + 1))); return p; }
    const r = {
      prof_eleves: () => profEleves(), prof_cartes: () => profCartes(), prof_nouveau_pin: () => '483920', initialiser_prof: () => true, maj_preferences: () => null,
      seances_semaine: () => 2,
      repondre_carte: () => { const s = D.suivi.find(t => t.eleve_id === moi.id && t.carte_id === a.p_carte_id) || { eleve_id: moi.id, carte_id: a.p_carte_id, boite: 0, a_consolider: false, nb_reponses: 0 }; if (!D.suivi.includes(s)) D.suivi.push(s); s.boite = a.p_reponse === 2 ? Math.min(5, s.boite + 1) : 1; s.a_consolider = a.p_reponse < 2; s.prochaine = jourIso(ilYa(-1)); return s; },
    }[n];
    return Promise.resolve(reponse(r ? r() : null));
  }
  const session = { user: { id: ROLE === 'prof' ? 'p' : 'u-eleve' } };
  window.supabase = { createClient: () => ({ auth: { getSession: async () => ({ data: { session } }), signOut: async () => ({}), signUp: async () => ({ data: { user: { id: 'u' + Math.random() } }, error: null }), signInWithPassword: async () => ({ data: { session }, error: null }) }, from: t => new Q(t), rpc }) };
})();
