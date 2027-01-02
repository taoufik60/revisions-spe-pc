/* PC Lab v2 — QCM : séries par partie, correction immédiate, essais gardés dans la base (table qcm_essais) */
'use strict';
const QCM = {};                       // slug de la partie -> { series: [...] }
const QCM_FICHIERS = { 'ch6-p1-kepler': 'qcm-ch6', 'ch7-p1-evolution-spontanee': 'qcm-ch7', 'ch8-p1-force-acides-bases': 'qcm-ch8', 'ch1-p1-acides-bases-ph': 'qcm-ch1', 'ch3-p1-titrages': 'qcm-ch3', 'ch4-p1-cinematique': 'qcm-ch4' };
const QCM_SERIES = { 'ch3-p1-titrages': 6, 'ch4-p1-cinematique': 6 };   // nombre de séries, quand il est différent de 4
const nbSeries = slug => QCM_SERIES[slug] || 4;
const QCM_MELANGE = 10;
async function loadQcm(slug) {
  if (!QCM_FICHIERS[slug]) return null;
  if (!QCM[slug]) QCM[slug] = await (await fetch(`contenu/${QCM_FICHIERS[slug]}.json?v=${window.VERSION || ''}`)).json();
  return QCM[slug];
}
/* mini-écriture : {a|b} fraction, ^(x) exposant, _(x) indice, ~F~ vecteur, √[x] racine */
function math(s) {
  return s.replace(/(^|[\s(>])(~?[A-Za-zτ]{1,2}['²³]?~?(?:_\([^()]*\))?|pKA|pKe) = /g, '$1$2\u00a0=\u00a0')
    .replace(/([\d⁰¹²³⁴-⁹]) (?=(?:km|kg|m·s|N·m|min|ans?|ua|N|m|s|h|jours)(?![\wà-ü]))/g, '$1\u00a0').replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u202f').replace(/C − (?=\[)/g, 'C\u00a0−\u00a0').replace(/R − (?=R_)/g, 'R\u00a0−\u00a0').replace(/(_\([TML]\)) \+ h/g, '$1\u00a0+\u00a0h').replace(/(\d) ([<>]) (?=\d)/g, '$1\u00a0$2\u00a0').replace(/ × 10/g, '\u00a0×\u00a010').replace(/KA × /g, 'KA\u00a0×\u00a0').replace(/(pH|pKA) ([<>≤≥≈]) /g, '$1\u00a0$2\u00a0').replace(/ mol·L/g, '\u00a0mol·L').replace(/= /g, '=\u00a0').replace(/ ([;:?!%])/g, '\u00a0$1').replace(/([<>≈]) (?=[\dpC])/g, '$1\u00a0').replace(/ mL/g, '\u00a0mL')
    .replace(/((?:[^\s\u00a0]{1,14}\u00a0)?=\u00a0(?:−\s)?(?:G|2π)?\s?)(√\[\{[^{}]*\}\]|\{[^{}]*\})/g, '\u0001$1$2\u0002')
    .replace(/_\(\((ℓ|aq|g|s)\)\)/g, '<sub class="et">($1)</sub>')
    .replace(/_\(([^()]*)\)/g, '<sub>$1</sub>').replace(/\^\(([^()]*)\)/g, '<sup>$1</sup>')
    .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, '<span class="fr"><span>$1</span><span>$2</span></span>')
    .replace(/√\[([^\[\]]*)\]/g, (_, c) => `<span class="racine"><svg viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12.5L2.4 11.2L5.4 19L10 .5" vector-effect="non-scaling-stroke"/></svg><span>${c.includes('class="fr"') ? c : `<span>${c}</span>`}</span></span>`)
    .replace(/~([^~]+)~(<sub>[^<]*<\/sub>)?/g, '<span class="nw"><span class="vec">$1</span>$2</span>')
    .replace(/(p?)K(A[12]?|e)(?![a-zà-ü])/g, '<span class="nw">$1K<sub>$2</sub></span>').replace(/\u0001/g, '<span class="nw">').replace(/\u0002/g, '</span>')
    .replace(/<sub class="et">/g, '<sub class="et m">').replace(/<(sub|sup)>/g, '<$1 class="m">'); // classe « m » : ne change pas les indices des flashcards
}
/* ---------- enregistrement ----------
   Chaque série finie est envoyée à la base, comme les réponses aux flashcards. Si l'envoi échoue, l'essai attend
   sur l'appareil et repart tout seul (retour de la connexion, prochaine ouverture) : rien n'est perdu.
   Sur l'appareil, tout est rangé par élève : deux élèves peuvent partager un téléphone.
   Tant que la mise à jour 5 n'a pas été lancée dans Supabase, S.qcmOK est faux et le site reste comme avant. */
const cleQ = k => `pclab_qcm_${k}_${S.eleve ? S.eleve.id : 'apercu'}`;
const lireJson = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const ecrireJson = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
const uuid = () => { try { return crypto.randomUUID(); } catch (e) { const o = crypto.getRandomValues(new Uint8Array(16)); o[6] = o[6] & 15 | 64; o[8] = o[8] & 63 | 128; return [...o].map((x, i) => (i === 4 || i === 6 || i === 8 || i === 10 ? '-' : '') + x.toString(16).padStart(2, '0')).join(''); } };
const qcmDispo = slug => !!(S.qcmOK && QCM_FICHIERS[slug]);
const tableAbsente = e => /^(42P01|42501|PGRST20[0-9])$/.test(e.code || '') || /does not exist|schema cache/i.test(e.message || '');
/* un essai : { id, cle, t (date), ok, n, q: [[question, version, 1 juste / 0 ratée], …] } */
const ESSAI_SQL = 'id,slug,serie,ok,n,questions,fait_le';
const essaiDe = x => ({ id: x.id, cle: `${x.slug}/${x.serie}`, t: new Date(x.fait_le).getTime(), ok: x.ok, n: x.n, q: x.questions || [] });
async function chargerQcm() {
  S.qcmE = {}; S.qcmM = null; S.qcmOK = false;
  const ajouter = e => { const l = S.qcmE[e.cle] = S.qcmE[e.cle] || []; if (!l.some(x => x.id === e.id)) l.push(e); };
  try {
    if (S.apercu) { // professeur : ses essais de test restent sur cet appareil
      const { error } = await sb.from('qcm_essais').select('id').limit(1);
      S.qcmOK = !error; lireJson(cleQ('essais'), []).forEach(ajouter);
    } else {
      let l = [], ko = null;
      for (let from = 0; ; from += 1000) {
        const { data, error } = await sb.from('qcm_essais').select(ESSAI_SQL).eq('eleve_id', S.eleve.id).order('fait_le').range(from, from + 999);
        if (error || !data) { ko = error || { message: 'vide' }; break; }
        l.push(...data.map(essaiDe)); if (data.length < 1000) break;
      }
      if (!ko) { S.qcmOK = true; ecrireJson(cleQ('copie'), l); }
      else if (!tableAbsente(ko)) { l = lireJson(cleQ('copie'), null); S.qcmOK = !!l; l = l || []; } // base injoignable : dernière copie connue
      else l = [];
      l.forEach(ajouter); lireJson(cleQ('attente'), []).forEach(ajouter);
      Object.values(S.qcmE).forEach(x => x.sort((a, b) => a.t - b.t));
    }
  } catch (e) { console.warn('QCM indisponibles', e); }
  if (S.qcmOK) { fusionnerMemoire(); envoyerQcm(); }
}
let envoiQcm = null;
/* un envoi sans réponse au bout de 12 s est abandonné, puis refait : il ne bloque plus les suivants */
const delai = p => Promise.race([p, new Promise((_, ko) => setTimeout(() => ko(new Error('délai dépassé')), 12000))]);
function envoyerQcm() { // envoie les essais en attente, un par un ; renvoie vrai si tout est parti
  if (S.apercu || !S.eleve || !S.qcmOK) return Promise.resolve(true);
  return envoiQcm = (envoiQcm || Promise.resolve()).then(async () => {
    const cle = cleQ('attente'), vus = new Set(); let tout = true, e;
    while ((e = lireJson(cle, []).find(x => !vus.has(x.id)))) {
      vus.add(e.id); let error = null; const [slug, serie] = e.cle.split('/');
      try { ({ error } = await delai(sb.rpc('enregistrer_qcm', { p_id: e.id, p_slug: slug, p_serie: +serie, p_questions: e.q, p_age: Math.max(0, Math.round((Date.now() - e.t) / 1000)) }))); } catch (x) { error = x; }
      if (error) { tout = false; console.warn('Essai de QCM en attente', error); }
      else ecrireJson(cle, lireJson(cle, []).filter(x => x.id !== e.id));
    }
    await envoyerDirect();
    // temps de travail : renvoyer la même séance ne compte pas double (la base garde le plus grand temps)
    for (const b of lireJson(cleQ('temps'), [])) {
      try { const { error } = await delai(sb.rpc('enregistrer_temps_qcm', { p_id: b.id, p_chapitre: b.ch, p_secondes: Math.round(b.s), p_questions: b.n, p_age: Math.max(0, Math.round((Date.now() - b.t) / 1000)) }));
        if (!error) ecrireJson(cleQ('temps'), lireJson(cleQ('temps'), []).filter(x => x.id !== b.id || x.s !== b.s || x.n !== b.n)); } catch (x) { }
    }
    return tout;
  });
}
window.addEventListener('online', () => envoyerQcm());
/* ce qui n'est pas parti est renvoyé toutes les 20 secondes, sans attendre la fin d'une série */
setInterval(() => { if (!S.apercu && S.eleve && S.qcmOK && document.visibilityState === 'visible' && ['attente', 'direct'].some(k => lireJson(cleQ(k), []).length)) envoyerQcm(); }, 20000);

/* ---------- suivi en direct (mise à jour 6) ----------
   Après chaque réponse, le professeur voit où en est l'élève : questions faites et justes, jamais la réponse choisie.
   Séries en cours, QCM mélangés et notions retravaillées. Une série finie est remplacée par son essai (même identifiant).
   Tant que la mise à jour 6 n'a pas été lancée, rien n'est envoyé et le reste marche comme avant. */
function noterDirect(s, fait) {
  if (S.apercu || S.directKO) return;
  const autres = lireJson(cleQ('direct'), []).filter(x => x.id !== s.sid && Date.now() - x.t < 7 * 864e5), [slug, serie] = s.cle ? s.cle.split('/') : [null, null];
  const fini = s.cle && !s.tour && fait >= s.questions.length;
  ecrireJson(cleQ('direct'), fini ? autres : [...autres, { id: s.sid, g: s.tour ? 'retravail' : s.cle ? 'serie' : 'melange', slug, serie: serie ? +serie : null, ch: s.ch || null, fait, ok: fait - s.rates.length, n: s.questions.length, t: Date.now() }]);
  if (!fini) envoyerQcm(); // une série finie est envoyée par noterEssai
}
async function envoyerDirect() {
  for (const d of S.directKO ? [] : lireJson(cleQ('direct'), [])) {
    try {
      const { error } = await delai(sb.rpc('enregistrer_qcm_cours', { p_id: d.id, p_genre: d.g, p_slug: d.slug, p_serie: d.serie, p_chapitre: d.ch, p_fait: d.fait, p_ok: d.ok, p_n: d.n, p_age: Math.max(0, Math.round((Date.now() - d.t) / 1000)) }));
      if (error && tableAbsente(error)) { S.directKO = true; ecrireJson(cleQ('direct'), []); return; }
      if (!error) ecrireJson(cleQ('direct'), lireJson(cleQ('direct'), []).filter(x => x.id !== d.id || x.fait !== d.fait));
      else return;
    } catch (x) { return; }
  }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && S.qcmOK && lireJson(cleQ('temps'), []).length) envoyerQcm(); });

/* ---------- temps de travail ----------
   Temps passé sur chaque question, correction comprise : 4 minutes au plus ; une pause de plus de 10 minutes compte 1 minute.
   Une ligne par chapitre et par séance de travail, complétée à chaque question. */
function noterTemps(s, q, nb) {
  const d = (Date.now() - s.t0) / 1000, sec = Math.max(s.ts, d > 600 ? 60 : Math.min(d, 240)), plus = sec - s.ts; s.ts = sec;
  if (S.apercu || !(plus > 0 || nb)) return;
  const ch = +q.id.match(/^ch(\d+)/)[1], t = S.qcmT = S.qcmT || {}; let b = t[ch];
  if (!b || b.jour !== auj() || b.n >= 100) b = t[ch] = { id: uuid(), ch, jour: auj(), s: 0, n: 0 };
  b.s += plus; b.n += nb; b.t = Date.now();
  ecrireJson(cleQ('temps'), [...lireJson(cleQ('temps'), []).filter(x => x.id !== b.id), b]);
}
/* un lien vers la page déjà ouverte (refaire la même série) relance bien la page */
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#/qcm"]'); if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); route(); } });

/* Essais d'une série, du plus ancien au plus récent. Seule une série complète de 6 questions compte.
   Le meilleur essai donne la couleur : il ne peut que monter. */
const ERREURS_MAX = 2;   // jusqu'à 2 erreurs : série réussie, on retravaille seulement ces notions
const essais = cle => (S.qcmE || {})[cle] || [];
function noterEssai(e) {
  (S.qcmE[e.cle] = S.qcmE[e.cle] || []).push(e);
  if (S.apercu) return ecrireJson(cleQ('essais'), Object.values(S.qcmE).flat());
  ecrireJson(cleQ('attente'), [...lireJson(cleQ('attente'), []), e]);
  envoyerQcm();
}
const meilleur = l => l.reduce((a, b) => !a || b.ok > a.ok ? b : a, null);
const reussi = e => e.n - e.ok <= ERREURS_MAX;
const etatSerie = l => !l.length ? 'pasfait' : reussi(meilleur(l)) ? 'reussi' : 'arefaire';
const ETATS = { pasfait: 'Pas fait', arefaire: 'À refaire', reussi: 'Réussi' };
const pastille = (e, t = ETATS[e]) => `<span class="et-q ${e}">${t}</span>`;
const quandEssai = t => { const d = new Date(t), o = { timeZone: 'Europe/Paris' }; return `${d.toLocaleDateString('fr-FR', { ...o, day: 'numeric', month: 'long' }).replace(/^1 /, '1er ')}, ${d.toLocaleTimeString('fr-FR', { ...o, hour: 'numeric', minute: '2-digit' }).replace(':', '\u00a0h\u00a0')}`; };
const cleSerie = (slug, k) => `${slug}/${k + 1}`;

const melangerChoix = q => melanger([{ r: q.bonne, ok: true }, ...melanger(q.fautes).slice(0, 3)]);

/* ---------- tirage intelligent ----------
   Mémoire par question : { vu, ok (dernière réponse juste), t (date), v (versions déjà utilisées) }.
   Priorité : 3 questions ratées au plus, puis les jamais vues, puis les autres ratées, puis les plus anciennes ;
   les types (cours, schéma, expression, calcul, raisonnement) sont répartis en proportion du stock. */
const memoire = () => S.qcmM || (S.qcmM = lireJson(cleQ('memo'), {}));
const garder = m => { S.qcmM = m; ecrireJson(cleQ('memo'), m); };
/* la mémoire se reconstruit avec les essais de la base : elle suit l'élève d'un appareil à l'autre */
function fusionnerMemoire() {
  const m = lireJson(cleQ('memo'), {}), b = {};
  Object.values(S.qcmE).flat().sort((a, c) => a.t - c.t).forEach(e => e.q.forEach(([id, v, ok]) => { const x = b[id] || { vu: 0, v: [] }; b[id] = { vu: x.vu + 1, ok: !!ok, t: e.t, v: [...x.v, v] }; }));
  Object.entries(b).forEach(([id, x]) => { const y = m[id]; m[id] = !y ? x : { vu: Math.max(x.vu, y.vu), ok: (x.t > y.t ? x : y).ok, t: Math.max(x.t, y.t), v: (x.v.length > y.v.length ? x : y).v }; });
  garder(m);
}
const TYPES_MAX = { calcul: 3 };
function tirer(questions, n) {
  const m = memoire(), pris = [], nb = {}, prendre = q => { pris.push(q); nb[q.type] = (nb[q.type] || 0) + 1; };
  const lot = (l, max) => { let k = 0; l = l.filter(q => !pris.includes(q));
    while (l.length && k < max && pris.length < n) { // le type le plus en retard d'abord (méthode de D'Hondt)
      const libres = l.filter(q => (nb[q.type] || 0) < (TYPES_MAX[q.type] || 9)); if (!libres.length) break;
      const poids = q => questions.filter(x => x.type === q.type).length / ((nb[q.type] || 0) + 1), top = Math.max(...libres.map(poids));
      const q = melanger(libres.filter(x => poids(x) === top))[0]; prendre(q); l.splice(l.indexOf(q), 1); k++;
    } };
  const rates = questions.filter(q => m[q.id] && !m[q.id].ok).sort((a, b) => m[a.id].t - m[b.id].t), neuves = questions.filter(q => !m[q.id]);
  lot(rates, 3); lot(neuves, n); lot(rates, n);
  questions.filter(q => !pris.includes(q)).sort((a, b) => (m[a.id]?.t || 0) - (m[b.id]?.t || 0)).slice(0, n - pris.length).forEach(prendre);
  return questions.filter(q => pris.includes(q)); // on garde la progression logique de la série
}
/* version d'une question : d'autres astres, d'autres valeurs, jamais deux fois la même avant d'avoir tout vu */
const nbVersions = q => 1 + (q.variantes || []).length;
const version = (q, v) => v ? { ...q, ...q.variantes[v - 1], v, base: q } : { ...q, v: 0, base: q };
function versionNeuve(q) {
  q = q.base || q;
  const n = nbVersions(q); if (n === 1) return version(q, 0);
  const deja = (memoire()[q.id] || {}).v || [], tours = Math.floor(deja.length / n), libres = Array.from({ length: n }, (_, i) => i).filter(i => !deja.slice(tours * n).includes(i) && i !== deja[deja.length - 1]);
  return version(q, melanger(libres)[0]);
}
function retenir(q, ok, tour) { // une notion retravaillée reste « ratée » : elle revient dans la prochaine série, avec d'autres valeurs
  const m = memoire(), x = m[q.id]; const v = [...(x ? x.v : []), q.v || 0];
  m[q.id] = tour && x ? { ...x, v } : { vu: (x ? x.vu : 0) + 1, ok, t: Date.now(), v }; garder(m);
}
/* pour retravailler une notion : la même question avec d'autres valeurs, sinon une question équivalente de la série */
function autreQuestion(q, prises) {
  if (nbVersions(q.base || q) > 1 || !q.autre || prises.includes(q.autre)) return versionNeuve(q);
  return versionNeuve(Object.values(QCM).flatMap(d => d.series).flatMap(x => x.questions).find(x => x.id === q.autre));
}

/* ---------- visite guidée des QCM : une bulle par étape, affichée une seule fois ---------- */
const BULLE = {
  qcm: 'Entraîne-toi ici, <b>6 questions</b> à la fois.',
  qcm_err: '<b>Retravaille les questions difficiles</b> avant de recommencer une série.',
  qcm_ok: 'Tu peux recommencer : <b>les questions changent</b>.',
};
const bulleQcm = (k, sel) => tour(k, [{ sel, text: BULLE[k] }]);

/* ---------- liste des séries d'une partie ---------- */
/* bouton de fin de série : la série commencée, sinon la prochaine pas faite, sinon la prochaine à refaire */
function aFaire(slug, nb) {
  const ks = Array.from({ length: nb }, (_, k) => k), l = k => essais(cleSerie(slug, k)), f = (k, t) => k === undefined ? null : { k, href: `#/qcmserie/${slug}/${k}`, t: `${t} la série ${k + 1}` };
  return f(ks.find(k => jour(cleSerie(slug, k))), 'Reprendre') || f(ks.find(k => !l(k).length), 'Commencer') || f(ks.find(k => etatSerie(l(k)) === 'arefaire'), 'Refaire');
}
const resumeQcm = slug => { const e = etatsPartie(slug), n = e.filter(x => x === 'reussi').length, r = e.filter(x => x === 'arefaire').length;
  return [n ? `${n} série${n > 1 ? 's' : ''} réussie${n > 1 ? 's' : ''} sur ${nbSeries(slug)}` : '', r ? `${r} à refaire` : ''].filter(Boolean).join(' · ') || `${nbSeries(slug)} séries de 6 questions`; };
async function vQcm(slug) {
  if (!qcmDispo(slug)) return vAccueil();
  if (lireJson(cleQ('temps'), []).length) envoyerQcm(); // série quittée en route : son temps part quand même
  const d = await loadQcm(slug), info = partInfo(slug); if (!d || !info) return vAccueil();
  const items = d.series.map((s, k) => {
    const cle = cleSerie(slug, k), l = essais(cle), e = etatSerie(l), m = meilleur(l), j = jour(cle), reste = j ? j.q.length - j.pos : 0;
    return `<a class="item mx" href="#/${l.length ? 'qcmessais' : 'qcmserie'}/${slug}/${k}"><span class="num ${e}">${e === 'reussi' ? ICON.ok : k + 1}</span><span class="body"><span class="tt">${math(esc(s.titre))}</span><span class="meta">${j ? pastille("pasfait", "En cours") : pastille(e)}${j ? `<span>encore ${reste} question${reste > 1 ? 's' : ''}</span>` : m ? `<b class="sc">${m.ok} / ${m.n}</b>` : ''}</span></span>${ICON.chev}</a>`;
  }).join('');
  page(head(`#/partie/${slug}`, info.p.titre, 'QCM', `${d.series.length} séries de ${d.tirage} questions`) + `<div style="height:4px"></div>
  ${items}
  <a class="soft mx" href="#/qcmmelange/${info.c.num}"><span class="ic2" style="color:var(--ch)">${ICON.qcm}</span><span style="flex:1;display:flex;flex-direction:column;gap:2px"><b style="font-size:16px">QCM mélangé</b><small style="font-size:13px;color:var(--dark2)">${QCM_MELANGE} questions prises dans les ${d.series.length} séries</small></span>${ICON.chev}</a>`, 'accueil');
}
/* tous les essais d'une série : le meilleur, puis les autres repliés, du plus récent au plus ancien */
async function vQcmEssais(slug, k) {
  if (!qcmDispo(slug)) return vAccueil();
  const d = await loadQcm(slug); k = +k; const cle = cleSerie(slug, k), l = essais(cle), m = meilleur(l), j = jour(cle); if (!d || !m) return vQcm(slug);
  const autres = l.filter(e => e !== m).reverse(), ligne = (e, t) => `<li>${pastille(reussi(e) ? 'reussi' : 'arefaire', `${e.ok} / ${e.n}`)}<span>${quandEssai(e.t)}</span>${t ? `<b>${t}</b>` : ''}</li>`;
  page(head(`#/qcm/${slug}`, 'QCM', math(esc(d.series[k].titre)), `Série ${k + 1} / ${d.series.length}`) + `<div style="height:4px"></div>
  ${big('ch compact', `#/qcmserie/${slug}/${k}`, ICON.qcm, j ? 'Reprendre la série' : `Refaire une série de ${d.tirage}`, j ? `Encore ${j.q.length - j.pos} question${j.q.length - j.pos > 1 ? 's' : ''}` : 'Ton meilleur score est gardé')}
  <section class="panel mx ess"><h2>Mes essais</h2><ul>${ligne(m, 'Meilleur score')}</ul>${autres.length ? `<details class="er-b"><summary><span class="ferme">${autres.length > 1 ? `Voir mes ${autres.length} autres essais` : 'Voir mon autre essai'}</span><span class="ouvert">${autres.length > 1 ? 'Cacher mes autres essais' : 'Cacher mon autre essai'}</span>${ICON.chev}</summary><ul>${autres.map(e => ligne(e)).join('')}</ul></details>` : ''}</section>`, 'accueil');
}

/* ---------- page « Ma progression » ---------- */
const etatsPartie = slug => Array.from({ length: nbSeries(slug) }, (_, k) => etatSerie(essais(cleSerie(slug, k))));
const partiesQcm = c => c.parties.filter(p => qcmDispo(p.slug));
const traits = e => `<span class="pg-q">${e.map(x => `<i class="${x}"></i>`).join('')}</span>`;
const jaugeQcm = slug => qcmDispo(slug) ? `<span class="jg"><span>QCM</span>${traits(etatsPartie(slug))}</span>` : '';
const progQcm = c => partiesQcm(c).map(p => { const e = etatsPartie(p.slug);
  return `<a class="pg-l" href="#/qcm/${p.slug}" aria-label="QCM : ${e.map((x, k) => `série ${k + 1}, ${ETATS[x].toLowerCase()}`).join(' ; ')}"><span>QCM</span>${traits(e)}${ICON.chev}</a>`; }).join('');
function progQcmHaut() {
  const e = chapitres().flatMap(partiesQcm).flatMap(p => etatsPartie(p.slug)), n = e.filter(x => x === 'reussi').length; if (!e.length) return '';
  return `<div class="pg-m"><b>Mes QCM</b><span>${n} série${n > 1 ? 's' : ''} réussie${n > 1 ? 's' : ''} sur ${e.length}</span></div><div class="etapes-leg pg-leg">${['pasfait', 'arefaire', 'reussi'].map(x => `<span><i class="${x}"></i><small>${ETATS[x]}</small></span>`).join('')}</div><hr class="pg-s">`;
}

/* ---------- lancement ---------- */
async function vQcmSerie(slug, k) {
  if (!qcmDispo(slug)) return vAccueil();
  const d = await loadQcm(slug), info = partInfo(slug); k = +k; if (!d || !info || !d.series[k]) return vAccueil();
  const s = d.series[k], cle = cleSerie(slug, k), j0 = jour(cle), j = j0 && j0.q.every(([id, v]) => { const y = s.questions.find(z => z.id === id); return y && v < nbVersions(y); }) ? j0 : null; // série commencée, si ses questions existent toujours
  const questions = j ? j.q.map(([id, v]) => version(s.questions.find(y => y.id === id), v)) : tirer(s.questions, d.tirage).map(versionNeuve);
  S.qcm = { cle, slug, k, nb: d.series.length, questions, titre: s.titre, sub: `Série ${k + 1} / ${d.series.length}`, back: `#/qcm/${slug}`, backLabel: 'QCM', color: 'ch', pos: 0, rates: [], rep: {}, tour: 0, sid: (j && j.id) || uuid(), ch: info.c.num };
  if (j) Object.assign(S.qcm, { pos: j.pos, rates: j.rates, rep: j.rep || {}, reprise: j.pos > 0 });
  drawQcm();
}
async function vQcmMelange(num) { await lancerMelange([+num], `#/complet/${num}`, `Chapitre ${num}`, 'ch', `QCM du chapitre ${num}`); }
async function vQcmExamen(nums) { await lancerMelange(nums.split(',').map(Number), '#/examen', 'Examen', 'gen', 'QCM'); }
async function lancerMelange(nums, back, backLabel, color, titre) {
  const series = (await Promise.all(nums.map(chap).filter(Boolean).flatMap(partiesQcm).map(p => loadQcm(p.slug)))).filter(Boolean).flatMap(d => d.series);
  if (!series.length) return vAccueil();
  // une question par série au moins, puis complété ; à chaque fois selon la mémoire de l'élève
  const pris = series.map(s => tirer(s.questions, QCM_MELANGE)), rang = l => melanger(l), un = rang(pris.map(l => melanger(l.filter(q => !memoire()[q.id])).concat(l)[0]));
  const reste = rang(pris.flatMap(l => l.filter(q => !un.includes(q))));
  S.qcm = { cle: null, questions: melanger([...un, ...reste].slice(0, QCM_MELANGE)).map(versionNeuve), titre, sub: 'Séries mélangées', back, backLabel, color, pos: 0, rates: [], rep: {}, tour: 0, sid: uuid(), ch: nums.length === 1 ? nums[0] : null, relance: () => lancerMelange(nums, back, backLabel, color, titre) };
  drawQcm();
}

/* ---------- une question ---------- */
const tableau = t => t ? `<table class="ind"><thead><tr>${t.tete.map(x => `<th>${math(esc(x))}</th>`).join('')}</tr></thead><tbody>${t.lignes.map(l => `<tr>${l.map(x => `<td>${esc(x).replace(' – ', '\u00a0–\u00a0')}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '';
const enonce = q => `<p class="tag">${math(esc(q.theme))}</p><div class="q-en">${math(q.enonce)}</div>${q.donnees ? `<div class="q-do"><b>${/<br>| et /.test(q.donnees) ? 'Données' : 'Donnée'}</b><span>${math(q.donnees)}</span></div>` : ''}${FIG(q.fig)}${tableau(q.tableau)}`;
const choix = r => typeof r === 'string' ? math(r) : FIG(r);
function enteteQcm(q) {
  const n = q.questions.length;
  return `<div class="top" style="gap:10px;padding-bottom:16px"><div class="top-row"><a class="back" href="${q.back}">${ICON.back}${esc(q.backLabel)}</a>${BADGE}</div>
  <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><span style="font-size:19px;font-weight:800;line-height:1.2">${math(esc(q.titre))}</span><span style="font-size:13px;color:var(--sub);white-space:nowrap">${q.tour ? 'À retravailler' : esc(q.sub)}</span></div>
  <div class="prog-q"><span class="bar"><span id="pg" style="width:${Math.round(100 * q.pos / n)}%"></span></span><b>${Math.min(q.pos + 1, n)} / ${n}</b></div></div>`;
}
function drawQcm() {
  const s = S.qcm, q = s.questions[s.pos];
  if (!q) return finQcm();
  const props = melangerChoix(q), reste = s.questions.length - s.pos;
  page(enteteQcm(s) + `<div class="mx qz" style="margin-top:4px">${s.reprise ? `<p class="reprise" role="status">C'est la suite : encore ${reste} question${reste > 1 ? 's' : ''}</p>` : ''}
  <div class="panel q-carte">${enonce(q)}<div class="q-co">${math(q.consigne)}</div></div>
  <div class="q-pr${typeof q.bonne === 'object' && q.bonne.petit ? ' grille' : ''}" role="radiogroup" aria-label="Propositions">${props.map((p, i) => `<button class="pr" role="radio" aria-checked="false" data-i="${i}"><span class="lt">${'ABCD'[i]}</span><span class="tx">${choix(p.r)}</span></button>`).join('')}</div>
  <div id="corr" aria-live="polite"></div>
  <button class="btn-main ${s.color}" id="val" hidden></button></div>`, 'accueil');
  s.reprise = false; s.t0 = Date.now(); s.ts = 0;
  const val = document.getElementById('val'), btns = [...APP.querySelectorAll('.pr')];
  val.onclick = () => { noterTemps(s, q, 0); s.pos++; drawQcm(); };
  let fait = false;
  btns.forEach((b, i) => b.onclick = () => { if (!fait) { fait = true; b.setAttribute('aria-checked', 'true'); corriger(i); } });
  const corriger = sel => {
    const p = props[sel], juste = !!p.ok;
    btns.forEach((b, i) => { b.classList.add(props[i].ok ? 'bon' : i === sel ? 'faux' : 'eteint'); b.setAttribute('aria-disabled', 'true'); b.querySelector('.lt').textContent = props[i].ok ? '✓' : i === sel ? '✗' : 'ABCD'[i]; });
    retenir(q, juste, s.tour); noterTemps(s, q, 1);
    if (!juste) { s.rates.push(s.pos); s.rep[s.pos] = q.fautes.indexOf(p); }
    noterJour(s, s.pos + 1); noterDirect(s, s.pos + 1);
    document.getElementById('corr').innerHTML = `<div class="corr ${juste ? 'bon' : 'faux'}"><b class="co-ti">${juste ? 'Bonne réponse' : 'Pas encore'}</b>${juste ? '' : `<p>${math(p.e)}</p>`}<p>${juste ? '' : '<b>Correction.</b> '}${math(q.correction)}</p>${FIG(q.figCorr)}</div>`;
    document.getElementById('pg').style.width = Math.round(100 * (s.pos + 1) / s.questions.length) + '%';
    val.hidden = false; val.textContent = s.pos + 1 < s.questions.length ? 'Question suivante' : 'Voir mon résultat';
    const c = document.getElementById('corr'), r = c.getBoundingClientRect(), bas = window.innerHeight - 84;
    if (r.bottom + 80 > bas) window.scrollBy({ top: Math.min(r.top - 90, r.bottom + 80 - bas), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
}
/* série commencée : elle se retrouve telle quelle, jusqu'au soir */
function jour(cle) { const c = lireJson(cleQ('cours'), {})[cle]; return c && c.jour === auj() && c.pos < c.q.length ? c : null; }
function noterJour(s, pos) {
  if (!s.cle || s.tour) return;
  const t = lireJson(cleQ('cours'), {});
  if (pos < s.questions.length) t[s.cle] = { id: s.sid, jour: auj(), pos, rates: s.rates, rep: s.rep, q: s.questions.map(q => [q.id, q.v || 0]) };
  else { delete t[s.cle]; noterEssai({ id: s.sid, cle: s.cle, t: Date.now(), ok: pos - s.rates.length, n: pos, q: s.questions.map((q, i) => [q.id, q.v || 0, s.rates.includes(i) ? 0 : 1]) }); }
  ecrireJson(cleQ('cours'), t);
}

/* ---------- fin d'une série ----------
   1 ou 2 erreurs : retravailler ces notions (sans changer le score). Plus de 2 : refaire une série de 6. */
function retravailler() {
  const s = S.qcm, l = s.rates.map(i => s.questions[i]), prises = l.map(q => q.id);
  S.qcm = { ...s, questions: l.map(q => { const x = autreQuestion(q, prises); prises.push(x.id); return x; }), pos: 0, rates: [], rep: {}, tour: 1, sid: uuid(), score: `${s.questions.length - l.length} / ${s.questions.length}`, reprise: false }; drawQcm();
}
const COCHE = '<span class="coche"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L19 7"/></svg></span>';
/* une ligne par erreur ; on l'ouvre pour revoir la question et sa réponse, puis on ouvre la bonne réponse */
const mesErreurs = s => !s.rates.length ? '' : `<section class="mes-err mx"><h2>Comprendre ${s.rates.length > 1 ? 'mes erreurs' : 'mon erreur'}</h2>${s.rates.map(i => { const q = s.questions[i], f = q.fautes[s.rep[i]];
  return `<details class="er"${s.rates.length > 1 ? '' : ' open'}><summary><span>${math(esc(q.notion))}</span>${ICON.chev}</summary><div class="er-c">${enonce(q)}<div class="q-co">${math(q.consigne)}</div>
  <div class="er-r ko"><small>Ta réponse</small><div>${choix(f.r)}</div></div>
  <details class="er-b"><summary><span class="ferme">Voir la bonne réponse</span><span class="ouvert">Cacher la bonne réponse</span>${ICON.chev}</summary><div class="er-c2"><p>${math(f.e)}</p><div class="er-r ok"><small>Bonne réponse</small><div>${choix(q.bonne)}</div></div><p>${math(q.correction)}</p>${FIG(q.figCorr)}</div></details></div></details>`; }).join('')}</section>`;
function finQcm() {
  const s = S.qcm, n = s.questions.length, nr = s.rates.length, ok = n - nr, f = s.cle ? aFaire(s.slug, s.nb) : null, titre = t => `<h2 class="fin-t">${t}</h2>`, p = t => `<p class="fin-p">${t}</p>`;
  const suite = !s.cle ? `<button class="btn-main ${s.color}" id="autre">Faire un autre QCM</button>` : f ? `<a class="btn-main ch lien" href="${f.href}">${f.t}</a>` : `<a class="btn-main ch lien" href="#/qcmmelange/${partInfo(s.slug).c.num}">Faire un QCM mélangé</a>`;
  let h;
  if (s.tour) h = (nr ? '' : COCHE) + titre(!nr ? (n > 1 ? `Tes ${n} erreurs sont corrigées !` : 'Ton erreur est corrigée !') : ok ? `${ok} erreur${ok > 1 ? 's' : ''} corrigée${ok > 1 ? 's' : ''} sur ${n}` : 'Pas encore : relis l\'explication') + p(`Ton score reste ${s.score}.`) + suite;
  else {
    const e = nr <= ERREURS_MAX ? 'reussi' : 'arefaire', m = s.cle ? meilleur(essais(s.cle)) : null;
    h = `<p class="score"><b>${ok}</b> / ${n}</p>` + (!nr ? titre('Sans faute, bravo !') : s.cle && !(m && e === 'arefaire' && reussi(m)) ? pastille(e) : '') + (m && m.ok > ok ? p(`Ton meilleur score reste ${m.ok} / ${m.n}.`) : '')
      + (!nr ? suite : e === 'reussi' ? `<button class="btn-main ${s.color}" id="retravailler">Retravailler ${nr > 1 ? `ces ${nr} notions` : 'cette notion'}</button>` : s.cle ? `<button class="btn-main ch" id="refaire">Refaire une série de ${n}</button>` : suite);
  }
  page(enteteQcm(s) + `<div class="done fin-q${nr ? ' avec-fiche' : ''}">${h}<p class="fin-att" id="attente" role="status" hidden><b>Pas de connexion.</b> Ton score est gardé sur cet appareil et partira tout seul.</p><a class="link-discret" href="${s.back}">M'arrêter là</a></div>${mesErreurs(s)}`, 'accueil');
  const on = (id, g) => { const b = document.getElementById(id); if (b) b.onclick = g; }; on('retravailler', retravailler); on('refaire', () => vQcmSerie(s.slug, s.k)); on('autre', s.relance);
  envoyerQcm().then(tout => { const a = document.getElementById('attente'); if (a && !tout && s.cle) a.hidden = false; });
  if (!s.tour) nr ? bulleQcm('qcm_err', nr <= ERREURS_MAX ? '#retravailler' : '.mes-err h2') : bulleQcm('qcm_ok', '.fin-q .score');
}
