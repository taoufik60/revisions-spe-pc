/* PC Lab v2 — espace professeur
   Quatre onglets, un rôle chacun : Accueil (ce qui demande votre attention), Élèves, Chapitres, Réglages. */
'use strict';

const P = { classes: [], classeId: null, el: null, cartes: null, cc: null, suivi: null, charge: 0, tri: null, cherche: '', proj: null };
const IC = {
  eleves: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5"/><circle cx="17.5" cy="9" r="2.5"/><path d="M16 14.6c3 .1 5.5 1.9 5.5 5.4"/></svg>',
  reglages: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  msg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  proj: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M12 17v4M8 21h8"/></svg>',
  print: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/></svg>',
};

/* ---------- mise en page ---------- */
const navProf = on => `<nav class="tabs t4" aria-label="Navigation professeur">
<a href="#/prof" class="${on === 'accueil' ? 'on' : ''}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>Accueil</a>
<a href="#/prof/eleves" class="${on === 'eleves' ? 'on' : ''}">${IC.eleves.replace('width="24" height="24"', 'width="22" height="22"')}Élèves</a>
<a href="#/prof/chapitres" class="${on === 'chapitres' ? 'on' : ''}">${ICON.book.replace('width="24" height="24"', 'width="22" height="22"')}Chapitres</a>
<a href="#/prof/reglages" class="${on === 'reglages' ? 'on' : ''}">${IC.reglages}Réglages</a></nav>`;
function pageProf(html, tab) {
  if (['accueil', 'eleves', 'chapitres', 'reglages'].includes(tab)) { P.onglet = tab; localStorage.setItem('pclab_prof_onglet', tab); }
  document.getElementById('tour')?.remove();
  APP.classList.add('large');
  APP.innerHTML = `<div class="scroll">${html}</div>` + (tab === false ? '' : navProf(tab));
  window.scrollTo(0, 0);
}
/* garde la position de la page quand on redessine après un clic */
const frais = () => P.el && Date.now() - P.charge < 60000;
const surPlaceP = async f => { const y = window.scrollY, sc = APP.querySelector('.scroll'), ys = sc ? sc.scrollTop : 0; await f(); window.scrollTo(0, y); const sc2 = APP.querySelector('.scroll'); if (sc2) sc2.scrollTop = ys; };
/* pendant le chargement : la page s'affiche tout de suite, en gris, puis se remplit */
const attente = tab => { pageProf(`<div class="top"><div class="sq sq-titre"></div><div class="sq sq-sous"></div></div><div class="mx squelette">${'<div class="sq sq-bloc"></div>'.repeat(5)}</div>`, tab || P.onglet || 'accueil'); };
const classe = () => P.classes.find(c => c.id === P.classeId);
const nomEl = e => e.prenom ? `${esc(e.prenom)} <small class="ident">${esc(e.identifiant)}</small>` : esc(e.identifiant);
const nomElTxt = e => e.prenom ? `${e.prenom} (${e.identifiant})` : e.identifiant;
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
const pluriel = (n, mot, motPl) => `${n} ${n > 1 ? (motPl || mot + 's') : mot}`;
const dateFr = d => new Date(d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const slugDe = id => id.replace(/-\d+$/, '');
const chapDe = id => partInfo(slugDe(id))?.c;
async function carteDe(id) { const cs = await loadPart(slugDe(id)); return cs.find(x => x.id === id); }
const toast = t => { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); };

/* ---------- données ---------- */
async function chargerClasses() {
  const { data } = await sb.from('classes').select('*').order('nom');
  P.classes = data || [];
  const memo = localStorage.getItem('pclab_prof_classe');
  P.classeId = (P.classes.find(c => c.id === memo) || P.classes[0] || {}).id || null;
  reglagesClasse(classe());
}
async function charger(force) {
  if (!P.classes.length) await chargerClasses();
  if (!P.classeId) return false;
  if (!force && P.el && Date.now() - P.charge < 60000) return true;
  const id = P.classeId;
  const [el, ca, cc] = await Promise.all([
    sb.rpc('prof_eleves', { p_classe: id }), sb.rpc('prof_cartes', { p_classe: id }),
    sb.from('classe_chapitres').select('chapter_id,active').eq('classe_id', id)]);
  const pm = await sb.from('classe_parties_masquees').select('slug').eq('classe_id', id);
  P.partiesOK = !pm.error;
  P.masq = new Set((pm.data || []).map(x => x.slug));
  masquerParties(P.masq);
  P.el = (el.data || []).filter(e => e.actif);
  P.cartes = {}; (ca.data || []).forEach(r => P.cartes[r.carte_id] = r);
  P.cc = new Set((cc.data || []).filter(x => x.active).map(x => +x.chapter_id));
  P.suivi = [];
  const ids = P.el.map(e => e.eleve_id);
  for (let i = 0; i < ids.length; i += 40) {
    let from = 0;
    for (;;) {
      const { data } = await sb.from('carte_suivi').select('eleve_id,carte_id,boite,a_consolider').in('eleve_id', ids.slice(i, i + 40)).range(from, from + 999);
      if (!data) break; P.suivi.push(...data);
      if (data.length < 1000) break; from += 1000;
    }
  }
  P.act = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.rpc('prof_activite', { p_classe: id }).range(from, from + 999);
    if (error || !data) break; P.act.push(...data.map(t => ({ ...t, questions: 0 })));
    if (data.length < 1000) break;
  }
  P.tempsQcm = false;
  for (let from = 0; ; from += 1000) { // sans la mise à jour 5, seules les flashcards comptent
    const { data, error } = await sb.rpc('prof_temps_qcm', { p_classe: id }).range(from, from + 999);
    if (error || !data) break; P.tempsQcm = true; P.act.push(...data.map(t => ({ ...t, cartes: 0, qcm: true })));
    if (data.length < 1000) break;
  }
  P.qcm = await essaisClasse(ids);
  P.cours = await coursClasse(ids);
  P.charge = Date.now();
  return true;
}
/* essais de QCM de la classe ; null tant que la mise à jour 5 n'a pas été lancée dans Supabase */
async function essaisClasse(ids) {
  const l = [];
  for (let i = 0; i < ids.length; i += 40) for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from('qcm_essais').select('eleve_id,' + ESSAI_SQL).in('eleve_id', ids.slice(i, i + 40)).order('fait_le').range(from, from + 999);
    if (error || !data) return null;
    l.push(...data.map(x => ({ ...essaiDe(x), eleve_id: x.eleve_id }))); if (data.length < 1000) break;
  }
  return l;
}
/* QCM commencés, mélangés ou retravaillés ; null tant que la mise à jour 6 n'a pas été lancée dans Supabase */
async function coursClasse(ids, depuis) {
  const l = [];
  for (let i = 0; i < ids.length; i += 40) for (let from = 0; ; from += 1000) {
    let r = sb.from('qcm_cours').select('id,eleve_id,genre,slug,serie,chapitre,fait,ok,n,maj_le').in('eleve_id', ids.slice(i, i + 40)); if (depuis) r = r.gte('maj_le', depuis);
    const { data, error } = await r.order('maj_le').range(from, from + 999);
    if (error || !data) return null;
    l.push(...data.map(x => ({ ...x, cle: x.slug ? `${x.slug}/${x.serie}` : null, t: new Date(x.maj_le).getTime() }))); if (data.length < 1000) break;
  }
  return l;
}
const chapOuverts = () => S.idx.chapitres.filter(c => P.cc.has(c.num));
const objectif = () => classe()?.objectif_seances || 3;

/* ---------- activité et temps de travail ---------- */
const duree = sec => { const m = Math.round(sec / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; };
const lundiDe = j => { const d = new Date(j + 'T12:00:00Z'), w = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - w); return d.toISOString().slice(0, 10); };
const jourPlus = (j, n) => { const d = new Date(j + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const jourFr = (j, opt = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(j + 'T12:00:00Z').toLocaleDateString('fr-FR', { ...opt, timeZone: 'UTC' });
const heureFr = t => new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).replace(':', ' h ');
const tempsDe = id => (P.act || []).filter(t => t.eleve_id === id);
const somme = (l, k = 'secondes') => l.reduce((a, t) => a + t[k], 0);
/* temps des flashcards et temps des QCM */
const tFlash = l => somme(l.filter(t => !t.qcm)), tQcm = l => somme(l.filter(t => t.qcm));
const partage = l => `<span class="partage"><span><i class="f"></i>Flashcards <b>${duree(tFlash(l))}</b></span><span><i class="q"></i>QCM <b>${duree(tQcm(l))}</b></span></span>`;
const legTemps = () => P.tempsQcm ? '<span class="partage"><span><i class="f"></i>Flashcards</span><span><i class="q"></i>QCM</span></span>' : '';
/* barre à deux couleurs : flashcards en bas, QCM au-dessus */
const barreT = (l, max, cls = '', mini = 4) => { const t = somme(l), q = tQcm(l); return `<div class="barre ${cls}${q ? ' deux' : ''}" style="height:${t ? Math.max(mini, pct(t, max)) : 0}%"${t ? ` title="${q ? `Flashcards ${duree(t - q)} · QCM ${duree(q)}` : duree(t)}"` : ''}>${q ? `<i class="q" style="height:${pct(q, t)}%"></i>${t > q ? '<i class="f"></i>' : ''}` : ''}</div>`; };
/* tableau semaine par semaine, du plus récent au plus ancien, avec le cumul depuis la rentrée */
function tableSemaines(l) {
  const sem = {}; l.forEach(t => (sem[lundiDe(t.jour)] ||= []).push(t));
  const cles = Object.keys(sem).sort(); if (!cles.length) return '<p class="petit">Aucun travail pour le moment.</p>';
  let cumul = 0; const v = x => x ? duree(x) : '–';
  const lignes = cles.map(w => { const x = sem[w]; cumul += somme(x); return `<tr><td>${jourFr(w, { day: 'numeric', month: 'short' })}</td>${P.tempsQcm ? `<td>${v(tFlash(x))}</td><td>${v(tQcm(x))}</td>` : ''}<td><b>${duree(somme(x))}</b></td><td>${duree(cumul)}</td></tr>`; }).reverse();
  return `<div class="sv-d"><table class="sv-t t-sem"><thead><tr><th>Semaine</th>${P.tempsQcm ? '<th>Flashcards</th><th>QCM</th>' : ''}<th>Total</th><th>Cumul</th></tr></thead><tbody>${lignes.join('')}</tbody></table></div>`;
}
/* résumé d'une journée pour un élève */
function jourEleve(id, j) {
  const l = (P.act || []).filter(t => t.eleve_id === id && t.jour === j);
  if (!l.length) return null;
  return { l, sec: somme(l), cartes: somme(l, 'cartes'), chaps: [...new Set(l.map(t => t.chapitre))].filter(Boolean).sort((a, b) => a - b), der: l.map(t => t.derniere).sort().pop() };
}

/* ---------- statut d'un élève (phrase simple + couleur) ---------- */
function statut(e) {
  const obj = objectif();
  const j = e.derniere ? Math.floor((Date.now() - new Date(e.derniere)) / 86400000) : null;
  if (j === null) return { c: 'rouge', ordre: 0, t: 'N\'a encore jamais révisé' };
  if (j >= 10) return { c: 'rouge', ordre: 0, t: `Aucune révision depuis ${j} jours` };
  if (j >= 5) return { c: 'orange', ordre: 1, t: `Dernière révision il y a ${j} jours` };
  if (e.s1 < Math.ceil(obj / 2) && e.s0 < obj) return { c: 'orange', ordre: 1, t: `${pluriel(e.s1, 'séance')} la semaine dernière (objectif ${obj})` };
  return { c: 'vert', ordre: 2, t: `${pluriel(e.s0, 'séance')} cette semaine` + (j === 0 ? ' · a révisé aujourd\'hui' : '') };
}
const LIB = { rouge: 'Décroché', orange: 'À relancer', vert: 'Régulier' };

/* ---------- cartes les plus ratées ---------- */
function cartesRatees(filtreChap) {
  return Object.values(P.cartes)
    .filter(r => r.reponses >= 3 && (!filtreChap || chapDe(r.carte_id)?.num === filtreChap) && chapDe(r.carte_id))
    .map(r => ({ ...r, taux: r.non / r.reponses }))
    .filter(r => r.taux > 0)
    .sort((a, b) => b.taux - a.taux || b.consolider - a.consolider);
}

/* =====================================================================
   ACCUEIL : ce qui demande votre attention aujourd'hui
   ===================================================================== */
async function vProfAccueil() {
  attente('accueil');
  if (!(await charger())) return vProfBienvenue();
  const cl = classe(), n = P.el.length, obj = objectif(), a = auj();
  const st = P.el.map(statut), aSuivre = st.filter(s => s.c !== 'vert').length, rouge = st.filter(s => s.c === 'rouge').length;
  const duJour = P.el.map(e => jourEleve(e.eleve_id, a)).filter(Boolean);
  const top = cartesRatees()[0], carteTop = top ? await carteDe(top.carte_id) : null;
  const choixClasse = P.classes.length > 1 ? `<select id="selClasse" class="sel-classe" aria-label="Classe">${P.classes.map(c => `<option value="${c.id}" ${c.id === P.classeId ? 'selected' : ''}>${esc(c.nom)}</option>`).join('')}</select>` : `<span class="pill-classe">${esc(cl.nom)}</span>`;
  // actions : au plus 3, chacune avec un bouton ; le matin, ce qui est à reprendre en classe passe en premier
  const act = [];
  const action = (dot, txt, href, bouton) => `<div class="action"><span class="dot ${dot}"></span><span class="a-txt">${txt}</span><a class="btn-sec petit-btn" href="${href}">${bouton}</a></div>`;
  if (!n) act.push(action('orange', 'Aucun compte élève pour cette classe.', '#/prof/reglages/comptes', 'Créer'));
  if (!P.cc.size) act.push(action('orange', 'Aucun chapitre ouvert : les élèves ne voient rien.', '#/prof/chapitres', 'Ouvrir'));
  const suivre = n && aSuivre ? action(rouge ? 'rouge' : 'orange', `<b>${pluriel(aSuivre, 'élève', 'élèves')} à suivre</b>`, '#/prof/eleves/suivre', 'Voir') : '';
  const carte = carteTop ? action('rouge', `Carte la plus ratée : <b>${esc(carteTop.titre)}</b> <small>Ch. ${chapDe(top.carte_id).num} · ${pct(top.non, top.reponses)} % de «&nbsp;Non&nbsp;»</small>`, `#/prof/projection/0/${encodeURIComponent(top.carte_id)}`, `${IC.proj} Projeter`) : '';
  const matin = new Date().toLocaleString('fr-FR', { hour: 'numeric', hour12: false, timeZone: 'Europe/Paris' }) < 13;
  (matin ? [carte, suivre] : [suivre, carte]).filter(Boolean).forEach(x => act.push(x));
  // la semaine de la classe : temps par jour
  const l = lundiDe(a), jours = Array.from({ length: 7 }, (_, i) => jourPlus(l, i));
  const actJ = jours.map(j => (P.act || []).filter(t => t.jour === j)), parJ = actJ.map(x => somme(x));
  const maxJ = Math.max(600, ...parJ), atteint = P.el.filter(e => e.s0 >= obj).length;
  pageProf(`<div class="top home"><div><h1>Espace professeur</h1><p class="row-classe">Classe : ${choixClasse}</p></div>${BADGE}</div>
  <div class="grid2 mx" style="margin-top:4px">
    <div class="col">
      <a class="panel jour-ligne" href="#/prof/eleves/jour"><span><span class="petit">Aujourd'hui</span><b class="gros">${duJour.length}<small> / ${n}</small></b><span class="petit">${duJour.length ? `élève${duJour.length > 1 ? 's ont' : ' a'} travaillé · ${duree(somme(duJour, 'sec'))}` : 'personne n\'a encore travaillé'}</span></span>${ICON.chev}</a>
      ${P.cours ? `<a class="panel jour-ligne" href="#/prof/direct"><span><b class="ptitre">QCM en direct</b><span class="petit">Suivre les réponses de la classe pendant la séance</span></span>${ICON.chev}</a>` : ''}
      <section class="panel"><b class="ptitre">À faire</b>${act.join('') || '<p class="petit">Rien d\'urgent : tout va bien.</p>'}</section>
    </div>
    <div class="col">
      <section class="panel" id="zoneMsg">${blocMessage(cl)}</section>
      <section class="panel"><b class="ptitre">La semaine de la classe</b>
        <div class="barres jours semaine-cl">${jours.map((j, i) => `<div class="barre-col"><div class="barre-val">${parJ[i] ? duree(parJ[i]).replace(' min', '′') : ''}</div>${barreT(actJ[i], maxJ, j > a ? 'futur' : '')}<div class="barre-lab">${'LMMJVSD'[i]}</div></div>`).join('')}</div>
        ${P.tempsQcm ? partage(actJ.flat()) : ''}
        <p class="petit">Temps de travail de la classe par jour. <b>${atteint} / ${n}</b> ont déjà atteint l'objectif de ${pluriel(obj, 'séance')}.</p></section>
    </div>
  </div>`, 'accueil');
  document.getElementById('selClasse')?.addEventListener('change', e => changerClasse(e.target.value));
  brancherMessage();
}
async function changerClasse(id) { P.classeId = id; reglagesClasse(classe()); localStorage.setItem('pclab_prof_classe', id); P.el = null; await vProfAccueil(); }

/* ---------- message aux élèves ---------- */
function blocMessage(cl) {
  const m = cl.message || '';
  return `<b class="ptitre">${IC.msg} Message aux élèves</b>
  ${m ? `<div class="msg-apercu">${esc(m).replace(/\n/g, '<br>')}</div><p class="petit">Affiché sur l'accueil des élèves depuis le ${dateFr(cl.message_le)}.</p>
     <div class="btns"><button class="btn-sec" id="msgModif">Modifier</button><button class="btn-sec danger" id="msgRetirer">Retirer</button></div>`
  : `<textarea id="msgTxt" rows="3" maxlength="400" placeholder="Ex. : DS vendredi sur le chapitre 5. Révisez les cartes « Champ de pesanteur » !"></textarea>
     <div class="btns"><button class="btn-sec plein" id="msgPublier">Publier</button></div>`}`;
}
function brancherMessage() {
  const cl = classe(), z = document.getElementById('zoneMsg'); if (!z) return;
  const maj = async (message) => {
    const { error } = await sb.from('classes').update({ message, message_le: message ? new Date().toISOString() : null }).eq('id', cl.id);
    if (error) return toast('Impossible d\'enregistrer le message.');
    cl.message = message; cl.message_le = new Date().toISOString(); reglagesClasse(cl); z.innerHTML = blocMessage(cl); brancherMessage();
    toast(message ? 'Message publié.' : 'Message retiré.');
  };
  document.getElementById('msgPublier')?.addEventListener('click', () => { const t = document.getElementById('msgTxt').value.trim(); if (t) maj(t); });
  document.getElementById('msgRetirer')?.addEventListener('click', () => maj(null));
  document.getElementById('msgModif')?.addEventListener('click', () => {
    z.innerHTML = `<b class="ptitre">${IC.msg} Message aux élèves</b><textarea id="msgTxt" rows="3" maxlength="400">${esc(cl.message)}</textarea><div class="btns"><button class="btn-sec plein" id="msgPublier">Publier</button></div>`;
    brancherMessage();
  });
}

/* ---------- premier lancement ---------- */
function vProfBienvenue() {
  pageProf(`<div class="top home"><div><h1>Bienvenue !</h1><p>Créez votre première classe pour commencer.</p></div>${BADGE}</div>
  <section class="panel mx"><b class="ptitre">Nouvelle classe</b>
    <label class="field"><input id="cNom" placeholder="Nom de la classe (ex. TS1 Spé PC)"></label>
    <label class="field"><input id="cAn" placeholder="Année scolaire (ex. 2026-2027)" value="2026-2027"></label>
    <button class="btn-main ch" id="cCreer">Créer la classe</button></section>`, false);
  document.getElementById('cCreer').onclick = creerClasse;
}
async function creerClasse() {
  const nom = document.getElementById('cNom').value.trim(); if (!nom) return toast('Donnez un nom à la classe.');
  const { data, error } = await sb.from('classes').insert({ prof_id: S.prof.id, nom, annee: document.getElementById('cAn')?.value.trim() || null }).select().single();
  if (error) return toast('Création impossible : ' + error.message);
  P.classes.push(data); P.classeId = data.id; localStorage.setItem('pclab_prof_classe', data.id); P.el = null;
  location.hash = '#/prof/reglages/comptes';
}

const kpi = (v, t) => `<div class="kpi"><div class="kpi-v">${v}</div><div class="kpi-t">${t}</div></div>`;

function exporterCSV() {
  const ch = chapOuverts();
  const ent = ['Identifiant', 'Prénom', 'Statut', 'Dernière révision', 'Séances cette semaine', 'Séances sem. -1', 'Séances sem. -2', 'Séances sem. -3', 'Temps flashcards (min)', 'Temps QCM (min)', 'Cartes vues', 'Cartes maîtrisées', 'Cartes à consolider', ...ch.map(c => `Ch. ${c.num} maîtrisé (%)`)];
  const lignes = P.el.map(e => {
    const st = statut(e), s = P.suivi.filter(x => x.eleve_id === e.eleve_id);
    return [e.identifiant, e.prenom || '', LIB[st.c], e.derniere ? new Date(e.derniere).toLocaleDateString('fr-FR') : '', e.s0, e.s1, e.s2, e.s3, Math.round(tFlash(tempsDe(e.eleve_id)) / 60), Math.round(tQcm(tempsDe(e.eleve_id)) / 60), e.vues, e.acquises, e.a_consolider,
      ...ch.map(c => { const ids = new Set(idsChap(c)); return pct(s.filter(x => ids.has(x.carte_id) && x.boite >= 4 && !x.a_consolider).length, ids.size); })];
  });
  const csv = [ent, ...lignes].map(l => l.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `PC-Lab_${classe().nom.replace(/\W+/g, '-')}_${auj()}.csv`; a.click();
}

/* cartes différentes revues par chaque élève entre deux jours (heure de Paris) ; null si la lecture échoue */
async function cartesVuesPeriode(debut, fin) {
  const ids = P.el.map(e => e.eleve_id), vues = {};
  const jourParis = t => new Date(t).toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' });
  for (let i = 0; i < ids.length; i += 40) {
    for (let from = 0; ; from += 1000) {
      // marge d'un jour de chaque côté (décalage horaire), puis tri sur la date de Paris
      const { data, error } = await sb.from('carte_reponses').select('eleve_id,carte_id,cree_le').in('eleve_id', ids.slice(i, i + 40))
        .gte('cree_le', jourPlus(debut, -1) + 'T00:00:00Z').lt('cree_le', jourPlus(fin, 2) + 'T00:00:00Z').order('id').range(from, from + 999);
      if (error || !data) return null;
      data.forEach(r => { const j = jourParis(r.cree_le); if (j >= debut && j <= fin) (vues[r.eleve_id] = vues[r.eleve_id] || new Set()).add(r.carte_id); });
      if (data.length < 1000) break;
    }
  }
  return vues;
}

/* =====================================================================
   LES ÉLÈVES : une seule liste
   ===================================================================== */
const PERIODES = [['jour', "Aujourd'hui"], ['semaine', 'Semaine'], ['total', 'Depuis le début']];
const TRIS = [['der', 'Connexion'], ['temps', 'Temps'], ['vues', 'Cartes vues'], ['rep', 'Réponses'], ['quest', 'Questions']];
const GENRES = [['tout', 'Tout'], ['cartes', 'Flashcards'], ['qcm', 'QCM']];
async function vProfEleves(arg, date) {
  // « Voir » les élèves à suivre (depuis l'accueil) : la semaine, les moins actifs en premier, inactifs dépliés
  if (arg === 'suivre') { P.periode = 'semaine'; P.date = null; P.tri = { cle: 'temps', sens: 1 }; P.inactifs = true; history.replaceState(null, '', '#/prof/eleves'); }
  if (['jour', 'semaine', 'total'].includes(arg)) { P.periode = arg; localStorage.setItem('pclab_prof_periode', arg); P.date = date || null; }
  if (!P.periode) P.periode = localStorage.getItem('pclab_prof_periode') || 'jour';
  if (!P.tri) { try { P.tri = JSON.parse(localStorage.getItem('pclab_prof_tri')); } catch (e) { } }
  if (!P.tri || !TRIS.some(([k]) => k === P.tri.cle)) P.tri = { cle: 'temps', sens: -1 };
  if (!frais()) attente('eleves'); await charger();
  const a = auj(), n = P.el.length, per = P.periode;
  // période affichée
  let lib = '', prec = '', suiv = '', filtreT = () => false;
  if (per === 'jour') {
    const j = P.date && P.date <= a ? P.date : a; P.date = j;
    lib = (j === jourPlus(a, -1) ? 'Hier, ' : '') + jourFr(j); lib = lib.replace(/^./, c => c.toUpperCase());
    prec = jourPlus(j, -1); suiv = j < a ? jourPlus(j, 1) : ''; filtreT = t => t.jour === j;
  } else if (per === 'semaine') {
    const l = lundiDe(P.date && P.date <= a ? P.date : a); P.date = l;
    lib = `Du ${jourFr(l, { day: 'numeric', month: l.slice(5, 7) === jourPlus(l, 6).slice(5, 7) ? undefined : 'long' })} au ${jourFr(jourPlus(l, 6), { day: 'numeric', month: 'long' })}`;
    prec = jourPlus(l, -7); suiv = l < lundiDe(a) ? jourPlus(l, 7) : ''; const fin = jourPlus(l, 6); filtreT = t => t.jour >= l && t.jour <= fin;
  } else filtreT = () => true;
  const genre = P.tempsQcm ? P.genre || 'tout' : 'tout', filtreG = t => genre === 'tout' || !!t.qcm === (genre === 'qcm');
  const q = P.cherche.toLowerCase();
  const rows = P.el.map(e => {
    const t = tempsDe(e.eleve_id).filter(filtreT).filter(filtreG);
    return { e, st: statut(e), sec: somme(t), cartes: somme(t, 'cartes'), quest: somme(t, 'questions'), chaps: [...new Set(t.map(x => x.chapitre))].filter(Boolean).sort((x, y) => x - y), der: t.map(x => x.derniere).sort().pop(), t };
  });
  const actifs = rows.filter(r => r.sec);
  const l7 = per === 'semaine' ? Array.from({ length: 7 }, (_, i) => jourPlus(P.date, i)) : [];
  const max7 = Math.max(900, ...rows.flatMap(r => l7.map(j => somme(r.t.filter(x => x.jour === j)))));
  const mini = r => `<span class="mini7" title="Lundi → dimanche">${l7.map(j => { const v = somme(r.t.filter(x => x.jour === j)); return `<span style="height:${v ? Math.max(12, pct(v, max7)) : 4}%" class="${v ? '' : 'vide'}"></span>`; }).join('')}</span>`;
  const vuesP = per === 'total' || genre === 'qcm' ? null : await cartesVuesPeriode(P.date, per === 'jour' ? P.date : jourPlus(P.date, 6));
  const nbVues = r => vuesP ? `${pluriel(vuesP[r.e.eleve_id]?.size || 0, 'carte vue', 'cartes vues')}<br>` : '';
  // tri ; la dernière connexion (dernière carte répondue) n'a de sens que dans la vue jour
  const tris = TRIS.filter(([k]) => (per === 'jour' || k !== 'der') && (genre === 'qcm' ? k !== 'vues' && k !== 'rep' : k !== 'quest'));
  const tri = tris.some(([k]) => k === P.tri.cle) ? P.tri : { cle: 'temps', sens: -1 };
  const val = {
    der: r => r.der || '',
    temps: r => r.sec,
    vues: r => per === 'total' ? r.e.vues : (vuesP?.[r.e.eleve_id]?.size || 0),
    rep: r => r.cartes,
    quest: r => r.quest,
  }[tri.cle];
  const nomTri = r => r.e.prenom || r.e.identifiant;
  const trouves = rows.filter(r => !q || (r.e.identifiant + ' ' + (r.e.prenom || '')).toLowerCase().includes(q));
  const vus = trouves.filter(r => r.sec).sort((x, y) => { const a1 = val(x), b1 = val(y); return (a1 > b1 ? 1 : a1 < b1 ? -1 : 0) * tri.sens || nomTri(x).localeCompare(nomTri(y)); });
  // les élèves sans activité sur la période sont regroupés en bas, repliés
  const sans = trouves.filter(r => !r.sec).sort((x, y) => x.st.ordre - y.st.ordre || nomTri(x).localeCompare(nomTri(y)));
  const deux = r => genre === 'tout' && tQcm(r.t) ? `<br>${partage(r.t)}` : '';
  const meta = r => !r.sec ? esc(r.st.t)
    : genre === 'qcm' ? `${pluriel(r.quest, 'question')}${r.chaps.length ? `<br>Ch. ${r.chaps.join(', ')}` : ''}${per === 'jour' ? `<br>${heureFr(r.der)}` : per === 'semaine' ? `<br>${mini(r)}` : ''}`
    : per === 'jour' ? `${nbVues(r)}${pluriel(r.cartes, 'réponse')}${r.chaps.length ? `<br>Ch. ${r.chaps.join(', ')}` : ''}<br>${heureFr(r.der)}${deux(r)}`
    : per === 'semaine' ? `${nbVues(r)}${pluriel(r.cartes, 'réponse')}<br>${mini(r)}${deux(r)}` : `${pluriel(r.e.vues, 'carte vue', 'cartes vues')}<br>${pluriel(r.cartes, 'réponse')}${deux(r)}`;
  if (!P.vueT) P.vueT = localStorage.getItem('pclab_prof_vue') || 'liste';
  const grille = per === 'total' && P.vueT === 'grille';
  const ligne = r => `<a class="item el ${r.sec ? '' : 'inactif'}" href="#/prof/eleve/${r.e.eleve_id}"><span class="dot ${r.st.c}" title="${LIB[r.st.c]}"></span>
    <span class="body"><span class="tt">${nomEl(r.e)}</span><span class="meta"><span>${meta(r)}</span></span></span>
    <span class="jauge">${r.sec ? `<b>${duree(r.sec)}</b>` : '–'}</span>${ICON.chev}</a>`;
  pageProf(head('#/prof', 'Accueil', 'Les élèves', esc(classe().nom)) + `
  <div class="mx outils"><label class="field" style="flex:1">${ICON.search}<input id="cherche" placeholder="Chercher un élève" value="${esc(P.cherche)}"></label></div>
  <div class="seg mx" role="tablist">${PERIODES.map(([k, l]) => `<button class="${per === k ? 'on' : ''}" data-per="${k}">${l}</button>`).join('')}</div>
  ${per !== 'total' ? `<div class="nav-jour mx"><button class="btn-nav" data-date="${prec}" aria-label="Précédent">‹</button><b>${lib}</b>${suiv ? `<button class="btn-nav" data-date="${suiv}" aria-label="Suivant">›</button>` : '<span class="btn-nav off">›</span>'}</div>` : ''}
  ${P.tempsQcm && !grille ? `<div class="chips mx" role="group" aria-label="Type de travail">${GENRES.map(([k, l]) => `<button class="chip ${genre === k ? 'on' : ''}" data-genre="${k}">${l}</button>`).join('')}</div>` : ''}
  ${per === 'total' ? `<div class="seg deux mx" role="tablist">${[['liste', 'Liste'], ['grille', 'Par chapitre']].map(([k, l]) => `<button class="${P.vueT === k ? 'on' : ''}" data-vue="${k}">${l}</button>`).join('')}</div>` : ''}
  ${grille ? grilleChapitres(trouves.map(r => r.e).sort((x, y) => nomTri({ e: x }).localeCompare(nomTri({ e: y })))) : `<p class="resume mx"><b>${actifs.length} / ${n}</b> ${per === 'total' ? 'ont déjà travaillé' : 'ont travaillé'} · <b>${duree(somme(actifs, 'sec'))}</b> au total${P.tempsQcm && genre === 'tout' ? partage(actifs.flatMap(r => r.t)) : ''}</p>
  ${per === 'total' ? `<details class="panel mx repli" id="semCl" ${P.semCl ? 'open' : ''}><summary><b>Temps de la classe par semaine</b></summary>${tableSemaines((P.act || []).filter(filtreG))}</details>` : ''}
  <p class="petit mx" style="margin:0 16px">Trier par</p>
  <div class="chips tris mx">${tris.map(([k, l]) => `<button class="chip ${tri.cle === k ? 'on' : ''}" data-tri="${k}">${l}${tri.cle === k ? (tri.sens < 0 ? ' ↓' : ' ↑') : ''}</button>`).join('')}</div>
  <div class="mx liste-el">${vus.map(ligne).join('') || `<p class="note">${q && !sans.length ? 'Aucun élève trouvé.' : 'Aucun élève actif ici.'}</p>`}</div>
  ${sans.length ? `<details class="panel mx repli sans-activite" ${P.inactifs || q ? 'open' : ''}><summary><b>${pluriel(sans.length, 'élève')} sans activité</b></summary><div class="liste-el">${sans.map(ligne).join('')}</div></details>` : ''}
  <p class="note">À droite : temps de travail sur la période. Pastille <span class="dot vert in"></span> révise régulièrement · <span class="dot orange in"></span> à relancer · <span class="dot rouge in"></span> rien depuis 10 jours.</p>`}`, 'eleves');
  const re = () => surPlaceP(() => vProfEleves());
  APP.querySelectorAll('[data-vue]').forEach(b => b.onclick = () => { P.vueT = b.dataset.vue; localStorage.setItem('pclab_prof_vue', P.vueT); re(); });
  APP.querySelectorAll('[data-genre]').forEach(b => b.onclick = () => { P.genre = b.dataset.genre; re(); });
  document.getElementById('semCl')?.addEventListener('toggle', e => { P.semCl = e.target.open; });
  APP.querySelectorAll('[data-per]').forEach(b => b.onclick = () => { P.periode = b.dataset.per; localStorage.setItem('pclab_prof_periode', P.periode); P.date = null; re(); });
  APP.querySelectorAll('[data-date]').forEach(b => b.onclick = () => { P.date = b.dataset.date; re(); });
  const rep = APP.querySelector('details.sans-activite'); if (rep) rep.addEventListener('toggle', () => { if (!q) P.inactifs = rep.open; });
  // toucher à nouveau le même tri inverse l'ordre
  APP.querySelectorAll('[data-tri]').forEach(b => b.onclick = () => { const k = b.dataset.tri; P.tri = { cle: k, sens: tri.cle === k ? -tri.sens : -1 }; localStorage.setItem('pclab_prof_tri', JSON.stringify(P.tri)); re(); });
  const c = document.getElementById('cherche');
  c.oninput = () => { P.cherche = c.value; clearTimeout(c._t); c._t = setTimeout(async () => { await surPlaceP(() => vProfEleves()); const n2 = document.getElementById('cherche'); n2.focus(); n2.setSelectionRange(n2.value.length, n2.value.length); }, 250); };
}

/* ---------- grille : progression de chaque élève par chapitre (mêmes couleurs que chez l'élève) ---------- */
function grilleChapitres(eleves) {
  const ch = chapOuverts(), et = b => b <= 1 ? 'decouverte' : b === 2 ? 'cours' : b === 3 ? 'retenue' : 'maitrisee';
  const chapDe = {}; ch.forEach(c => idsChap(c).forEach(id => chapDe[id] = c.num));
  const nb = {}; ch.forEach(c => nb[c.num] = idsChap(c).length || 1);
  const z = () => ({ decouverte: 0, cours: 0, retenue: 0, maitrisee: 0 });
  const par = {}; P.suivi.forEach(s => { const c = chapDe[s.carte_id]; if (!c) return; ((par[s.eleve_id] ||= {})[c] ||= z())[et(s.boite)]++; });
  const mb = (r, n) => `<span class="mb">${r ? ETAPES.map(([k]) => r[k] ? `<span style="width:${(100 * r[k] / n).toFixed(1)}%;background:${coulEtape(k)}"></span>` : '').join('') : ''}</span>`;
  const cols = `grid-template-columns:minmax(78px,1.3fr) repeat(${ch.length},minmax(26px,1fr))`;
  const tous = P.el.map(e => e.eleve_id), classe = c => { const t = z(); tous.forEach(i => { const r = par[i]?.[c]; if (r) for (const k in t) t[k] += r[k]; }); return t; };
  if (!ch.length) return '<p class="note">Aucun chapitre ouvert pour cette classe.</p>';
  return `<div class="panel mx grille-ch"><div class="gr h" style="${cols}"><span>Ch.</span>${ch.map(c => `<span>${c.num}</span>`).join('')}</div>
  ${eleves.map(e => `<a class="gr" style="${cols}" href="#/prof/eleve/${e.eleve_id}"><span class="nm">${esc(e.prenom || e.identifiant)}</span>${ch.map(c => `<span>${mb(par[e.eleve_id]?.[c.num], nb[c.num])}</span>`).join('')}</a>`).join('') || '<p class="note">Aucun élève trouvé.</p>'}
  <div class="gr classe" style="${cols}"><span class="nm">Classe</span>${ch.map(c => `<span>${mb(classe(c.num), nb[c.num] * Math.max(tous.length, 1))}</span>`).join('')}</div></div>
  <div class="etapes-leg mx">${ETAPES.slice().reverse().map(([k, s1]) => `<span><i style="background:${coulEtape(k)}"></i><small>${s1[0].toUpperCase() + s1.slice(1)}</small></span>`).join('')}</div>
  <p class="note">Gris clair : cartes pas encore vues. Touchez un élève pour voir le détail.</p>`;
}

/* ---------- fiche élève : tout sur une page ---------- */
async function vProfEleve(id) {
  attente('eleves'); await charger();
  const e = P.el.find(x => x.eleve_id === id); if (!e) return vProfEleves();
  const st = statut(e), obj = objectif(), s = P.suivi.filter(x => x.eleve_id === id);
  const parId = {}; s.forEach(x => parId[x.carte_id] = x);
  const t = tempsDe(id), a = auj(), l = lundiDe(a);
  const parChapT = {}; t.forEach(x => parChapT[x.chapitre] = (parChapT[x.chapitre] || 0) + x.secondes);
  const lignesChap = chapOuverts().map(c => {
    const ids = idsChap(c), acq = ids.filter(i => parId[i] && parId[i].boite >= 4 && !parId[i].a_consolider).length;
    const cons = ids.filter(i => parId[i] && (parId[i].a_consolider || parId[i].boite <= 1)).length, vues = ids.filter(i => parId[i]).length;
    return `<div class="maitrise"><div class="m-lab"><b>Ch. ${c.num}</b> ${esc(c.titre)}<small class="m-temps">${parChapT[c.num] ? duree(parChapT[c.num]) + ' de travail' : ''}</small></div><div class="m-barre"><span class="acq" style="width:${pct(acq, ids.length)}%"></span><span class="cours" style="width:${pct(vues - acq - cons, ids.length)}%"></span><span class="cons" style="width:${pct(cons, ids.length)}%"></span></div><div class="m-val">${pct(acq, ids.length)} %</div></div>`;
  }).join('');
  const aCons = s.filter(x => x.a_consolider || x.boite <= 1).map(x => x.carte_id).filter(chapDe);
  const cartes = await Promise.all(aCons.slice(0, 40).map(carteDe));
  const sem = [['s3', '-3'], ['s2', '-2'], ['s1', '-1'], ['s0', 'cette sem.']];
  // temps : 14 derniers jours et semaines depuis la rentrée
  const parJour = {}; t.forEach(x => parJour[x.jour] = (parJour[x.jour] || 0) + x.secondes);
  const jours = Array.from({ length: 14 }, (_, i) => jourPlus(a, i - 13)), maxJ = Math.max(600, ...jours.map(j => parJour[j] || 0));
  const nomJ = j => jourFr(j, { weekday: 'narrow' }) + '<br>' + +j.slice(8);
  const debut = lundiDe([...(P.act || []).map(x => x.jour), '2026-09-01'].sort()[0]);
  const semaines = []; for (let w = debut; w <= l; w = jourPlus(w, 7)) semaines.push(w);
  const semL = w => t.filter(x => lundiDe(x.jour) === w), semT = w => somme(semL(w)), nb = P.el.length || 1;
  const moyClasse = w => somme((P.act || []).filter(x => lundiDe(x.jour) === w)) / nb;
  const maxS = Math.max(900, ...semaines.map(w => Math.max(semT(w), moyClasse(w))));
  pageProf(head('#/prof/eleves', 'Les élèves', e.prenom ? esc(e.prenom) : esc(e.identifiant), e.prenom ? esc(e.identifiant) : '') + `
  <div class="mx statut-ligne"><span class="dot ${st.c}"></span><span><b>${LIB[st.c]}</b> · ${esc(st.t)}</span></div>
  <div class="kpis mx">${[[t.filter(x => x.jour === a), 'aujourd\'hui'], [t.filter(x => x.jour >= l), 'cette semaine'], [t, 'depuis le début']].map(([x, lb]) => kpi(duree(somme(x)), lb + (P.tempsQcm ? `<span class="partage"><span><i class="f"></i>${duree(tFlash(x))}</span><span><i class="q"></i>${duree(tQcm(x))}</span></span>` : ''))).join('')}</div>${P.tempsQcm ? `<div class="mx leg-kpi">${legTemps()}</div>` : ''}
  <div class="grid2 mx">
    <section class="panel"><b class="ptitre">Régularité</b>
      <div class="mini-barres">${sem.map(([k, lb]) => `<div class="barre-col"><div class="barre-val">${e[k]}</div><div class="barre ${e[k] >= obj ? '' : 'faible'}" style="height:${Math.max(4, Math.min(100, pct(e[k], Math.max(obj, 5))))}%"></div><div class="barre-lab">${lb}</div></div>`).join('')}</div>
      <p class="petit">Séances par semaine (objectif : ${obj}). Dernière révision : ${e.derniere ? dateFr(e.derniere) : 'jamais'}.</p></section>
    <section class="panel"><b class="ptitre">Temps par jour</b>
      <div class="barres jours">${jours.map(j => `<div class="barre-col"><div class="barre-val">${parJour[j] ? Math.round(parJour[j] / 60) : ''}</div>${barreT(t.filter(x => x.jour === j), maxJ)}<div class="barre-lab">${nomJ(j)}</div></div>`).join('')}</div>
      ${legTemps()}<p class="petit">Les 14 derniers jours, en minutes.</p></section>
  </div>
  <section class="panel mx"><b class="ptitre">Chapitres</b>
    <p class="petit legende"><span class="l acq"></span>maîtrisées <span class="l cours"></span>en cours <span class="l cons"></span>à consolider</p>
    ${lignesChap || '<p class="petit">Aucun chapitre ouvert.</p>'}</section>
  ${qcmFiche(id)}
  <section class="panel mx"><b class="ptitre">Ses cartes à consolider${aCons.length ? ` (${aCons.length})` : ''}</b>
    ${cartes.length ? cartes.filter(Boolean).map(c => `<div class="ligne-carte"><span class="chn-mini">Ch. ${chapDe(c.id).num}</span>${esc(c.titre)}</div>`).join('') : '<p class="petit">Aucune carte à consolider.</p>'}
    ${aCons.length > 40 ? `<p class="petit">… et ${aCons.length - 40} autres.</p>` : ''}</section>
  <details class="panel mx repli noprint"><summary><b>Temps par semaine depuis la rentrée</b></summary>
    <p class="petit">En minutes. Le trait pointillé : moyenne de la classe.</p>${legTemps()}
    <div class="defile"><div class="barres semaines" style="min-width:${semaines.length * 46}px">${semaines.map(w => `<div class="barre-col"><div class="barre-val">${semT(w) ? Math.round(semT(w) / 60) : ''}</div><div class="barre-zone">${barreT(semL(w), maxS, '', 3)}<div class="moy" style="bottom:${pct(moyClasse(w), maxS)}%"></div></div><div class="barre-lab">${+w.slice(8)}/${+w.slice(5, 7)}</div></div>`).join('')}</div></div>${tableSemaines(t)}</details>
  <div class="btns mx noprint"><button class="btn-sec plein" id="imprimer">${IC.print} Imprimer la fiche</button></div>
  <section class="panel mx noprint"><b class="ptitre">Compte de l'élève</b>
    <div class="btns"><button class="btn-sec" id="prenom">${e.prenom ? 'Modifier le prénom' : 'Ajouter le prénom'}</button><button class="btn-sec" id="pin">Nouveau code de connexion</button></div>
    <p class="petit">Le prénom n'est visible que par vous. Les élèves ne voient jamais les résultats des autres.</p></section>`, 'eleves');
  const det = APP.querySelector('details.repli'); if (det) det.addEventListener('toggle', () => { const df = det.querySelector('.defile'); if (df) df.scrollLeft = df.scrollWidth; });
  document.getElementById('imprimer').onclick = () => window.print();
  document.getElementById('prenom').onclick = async () => {
    const v = prompt('Prénom de l\'élève (laisser vide pour retirer) :', e.prenom || ''); if (v === null) return;
    const { error } = await sb.from('eleves').update({ prenom: v.trim() || null }).eq('id', id);
    if (error) return toast('Enregistrement impossible.'); e.prenom = v.trim() || null; vProfEleve(id);
  };
  document.getElementById('pin').onclick = async () => {
    if (!confirm(`Créer un nouveau code pour ${nomElTxt(e)} ? L'ancien code ne fonctionnera plus.`)) return;
    const { data, error } = await sb.rpc('prof_nouveau_pin', { p_eleve: id });
    if (error) return toast('Impossible de créer un nouveau code.');
    alert(`Nouveau code de ${nomElTxt(e)} : ${data}\n\nNotez-le maintenant : il ne sera plus affiché.`);
  };
}

/* =====================================================================
   LES CHAPITRES : ouvrir, masquer, voir ce qui coince
   ===================================================================== */
function statsChap(c) {
  const ids = new Set(idsChap(c)), n = P.el.length;
  const s = P.suivi.filter(x => ids.has(x.carte_id));
  const acq = s.filter(x => x.boite >= 4 && !x.a_consolider).length, cons = s.filter(x => x.a_consolider || x.boite <= 1).length;
  let rep = 0, non = 0; ids.forEach(i => { const r = P.cartes[i]; if (r) { rep += r.reponses; non += r.non; } });
  return { nCartes: ids.size, acq: pct(acq, n * ids.size), cons, rep, non: pct(non, rep) };
}
const inter = (on, attr, lib) => `<button class="inter ${on ? 'on' : ''}" role="switch" aria-checked="${on}" ${attr} aria-label="${lib}"><span class="inter-lib">${lib}</span><span class="inter-rail"><span class="inter-bou"></span></span></button>`;
const chapComplet = n => (S.idxComplet || S.idx).chapitres.find(c => c.num === +n);
async function basculerChapitre(n) {
  const on = !P.cc.has(n);
  const { error } = await sb.from('classe_chapitres').upsert({ classe_id: P.classeId, chapter_id: n, active: on, activated_at: on ? new Date().toISOString() : null });
  if (error) { toast('Enregistrement impossible.'); return false; }
  on ? P.cc.add(n) : P.cc.delete(n); toast(on ? `Chapitre ${n} ouvert aux élèves.` : `Chapitre ${n} fermé.`); return true;
}
async function vProfChapitres() {
  if (!frais()) attente('chapitres'); await charger();
  const tout = (S.idxComplet || S.idx).chapitres;
  const ligne = c => {
    const ouvert = P.cc.has(c.num), cf = chap(c.num), st = ouvert && cf ? statsChap(cf) : null;
    const masq = c.parties.filter(p => P.masq.has(p.slug)).length;
    return `<div class="item ch-ligne ${ouvert ? '' : 'ferme'}"><a class="ch-lien" href="#/prof/chapitre/${c.num}"><span class="num">Ch.&#160;${c.num}</span>
      <span class="body"><span class="tt">${esc(c.titre)}</span><span class="meta"><span>${st ? `${st.rep ? `${st.acq} % maîtrisé par la classe` : 'Pas encore travaillé'}${masq ? ` · ${pluriel(masq, 'partie masquée', 'parties masquées')}` : ''}` : 'Invisible pour les élèves'}</span></span>
      ${st ? `<span class="prog"><span style="width:${st.acq}%"></span></span>` : ''}</span></a>${inter(ouvert, `data-ch="${c.num}"`, ouvert ? 'Ouvert' : 'Fermé')}</div>`;
  };
  pageProf(head('#/prof', 'Accueil', 'Les chapitres', `${esc(classe().nom)} · ${pluriel(P.cc.size, 'chapitre ouvert', 'chapitres ouverts')} sur ${tout.length}`) + `
  <p class="petit mx" style="margin:0 16px">Ouvrez un chapitre quand il a été vu en classe. Touchez un chapitre pour voir ce qui coince, projeter des cartes ou masquer des parties.</p>
  <div class="mx liste-ch">${tout.map(ligne).join('')}</div>`, 'chapitres');
  APP.querySelectorAll('[data-ch]').forEach(b => b.onclick = async () => { if (await basculerChapitre(+b.dataset.ch)) surPlaceP(vProfChapitres); });
}
async function vProfChapitre(num) {
  if (!frais()) attente('chapitres'); await charger();
  const cc = chapComplet(num); if (!cc) return vProfChapitres();
  const ouvert = P.cc.has(cc.num), c = chap(num);
  const avert = P.partiesOK ? '' : '<p class="petit">Pour pouvoir masquer des parties, collez une fois le script <b>mise_a_jour_3.sql</b> dans Supabase.</p>';
  const parties = cc.parties.map((p, k) => {
    const pi = new Set(idsPart(p)), v = !P.masq.has(p.slug);
    const acq = P.suivi.filter(x => pi.has(x.carte_id) && x.boite >= 4 && !x.a_consolider).length, tx = pct(acq, P.el.length * pi.size);
    return `<div class="partie-ligne ${v ? '' : 'masquee'}"><div class="pl-txt"><b>${k + 1}. ${esc(p.titre)}</b><small>${pluriel(pi.size, 'carte')} · ${tx} % maîtrisé</small><span class="m-barre"><span class="acq" style="width:${tx}%"></span></span></div>${cc.parties.length > 1 ? inter(v, `data-part="${p.slug}"`, v ? 'Visible' : 'Masquée') : ''}</div>`;
  }).join('');
  let haut = '', bas = '';
  if (ouvert && c) {
    const st = statsChap(c), ratees = cartesRatees(c.num).slice(0, 5), cartes = await Promise.all(ratees.map(r => carteDe(r.carte_id)));
    const ids = new Set(idsChap(c));
    const diff = P.el.map(e => ({ e, n: P.suivi.filter(x => x.eleve_id === e.eleve_id && ids.has(x.carte_id) && (x.a_consolider || x.boite <= 1)).length })).filter(x => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 6);
    haut = `<div class="kpis mx k2">${kpi(`${st.acq}<small> %</small>`, 'des cartes maîtrisées par la classe')}${kpi(`${st.non}<small> %</small>`, 'de réponses «&nbsp;Non&nbsp;»')}</div>
    <section class="panel mx"><b class="ptitre">À reprendre en classe</b><p class="petit">Les cartes les plus ratées. « Projeter » les affiche en grand.</p>
      ${ratees.length ? ratees.map((r, i) => `<div class="ligne-ratee"><div class="lr-txt"><b>${esc(cartes[i]?.titre || r.carte_id)}</b><small>${esc(partInfo(slugDe(r.carte_id))?.p.titre || '')} · ${pct(r.non, r.reponses)} % de «&nbsp;Non&nbsp;» · ${pluriel(r.consolider, 'élève', 'élèves')} à consolider</small></div>
        <a class="btn-sec petit-btn" href="#/prof/projection/${c.num}/${encodeURIComponent(r.carte_id)}">${IC.proj} Projeter</a></div>`).join('') : '<p class="petit">Pas encore assez de réponses sur ce chapitre.</p>'}</section>`;
    bas = `<section class="panel"><b class="ptitre">Élèves en difficulté sur ce chapitre</b>
      ${diff.length ? diff.map(({ e, n }) => `<a class="alerte" href="#/prof/eleve/${e.eleve_id}"><span class="dot orange"></span><span>${nomEl(e)} · ${pluriel(n, 'carte')} à consolider</span>${ICON.chev}</a>`).join('') : '<p class="petit">Aucun élève en difficulté pour l\'instant.</p>'}</section>`;
  }
  pageProf(head('#/prof/chapitres', 'Les chapitres', `Ch. ${cc.num} · ${esc(cc.titre)}`, `${pluriel(idsChap(cc).length, 'carte')}`) + `
  <div class="mx ouvert-ligne panel">${inter(ouvert, 'id="ouv"', ouvert ? 'Ouvert aux élèves' : 'Fermé aux élèves')}</div>
  ${haut}${qcmChapitre(cc)}
  <div class="grid2 mx">
    <section class="panel"><b class="ptitre">Les parties</b>${cc.parties.length > 1 ? '<p class="petit">Masquez une partie pour le moment : la progression des élèves est conservée.</p>' : ''}${avert}${parties}</section>
    ${bas}
  </div>`, 'chapitres');
  document.getElementById('ouv').onclick = async () => { if (await basculerChapitre(cc.num)) surPlaceP(() => vProfChapitre(num)); };
  APP.querySelectorAll('[data-part]').forEach(b => b.onclick = async () => {
    if (!P.partiesOK) return toast('Collez d\'abord le script mise_a_jour_3.sql dans Supabase.');
    const slug = b.dataset.part, masquer = !P.masq.has(slug);
    if (masquer && cc.parties.every(p => p.slug === slug || P.masq.has(p.slug))) return toast('Gardez au moins une partie visible, ou fermez le chapitre.');
    const q = sb.from('classe_parties_masquees');
    const { error } = masquer ? await q.insert({ classe_id: P.classeId, slug }) : await q.delete().eq('classe_id', P.classeId).eq('slug', slug);
    if (error) return toast('Enregistrement impossible.');
    masquer ? P.masq.add(slug) : P.masq.delete(slug); masquerParties(P.masq); surPlaceP(() => vProfChapitre(num));
  });
}

/* =====================================================================
   LES QCM : meilleurs scores de la classe, tous les essais d'un élève, questions ratées
   ===================================================================== */
const partieQcm = c => c && c.parties.find(p => QCM_FICHIERS[p.slug]);
const essaisDe = (id, slug, k) => (P.qcm || []).filter(x => x.eleve_id === id && x.cle === cleSerie(slug, k));
const nomCourt = e => esc(e.prenom || e.identifiant);
const parNom = l => l.slice().sort((x, y) => (x.prenom || x.identifiant).localeCompare(y.prenom || y.identifiant, 'fr', { numeric: true }));
/* série commencée mais pas finie : la plus avancée, si aucun essai complet ne l'a remplacée */
const coursDe = (id, slug, k) => { const finis = new Set((P.qcm || []).map(x => x.id)); return (P.cours || []).filter(x => x.eleve_id === id && x.genre === 'serie' && x.cle === cleSerie(slug, k) && !finis.has(x.id)); };
const faites = x => `${pluriel(x.fait, 'faite')} sur ${x.n}, ${pluriel(x.ok, 'juste')}`;
const cellule = (l, c = []) => { const m = meilleur(l); return !m && c.length ? `${pastille('pasfait', 'Pas finie')}<small>${c[c.length - 1].fait} sur ${c[c.length - 1].n}</small>` : m ? `${pastille(etatSerie(l), `${m.ok} / ${m.n}`)}<small>${pluriel(l.length, 'essai')}</small>` : '<span class="rien" aria-label="pas fait">–</span>'; };
/* encadré sur la page d'un chapitre */
function qcmChapitre(cc) {
  const p = partieQcm(cc); if (!p) return '';
  if (!P.qcm) return `<section class="panel mx"><b class="ptitre">QCM</b><p class="petit">Pour activer les QCM, collez une fois le script <b>mise_a_jour_5.sql</b> dans Supabase.</p></section>`;
  const l = P.qcm.filter(x => x.cle.startsWith(p.slug + '/')), n = new Set(l.map(x => x.eleve_id)).size;
  return `<section class="panel mx"><b class="ptitre">QCM</b><p class="petit">${n ? `<b>${n} / ${P.el.length}</b> ${n > 1 ? 'élèves ont' : 'élève a'} fait au moins une série · ${pluriel(l.length, 'essai')}` : 'Aucun essai pour le moment.'}</p>
    <div class="btns"><a class="btn-sec plein" href="#/prof/qcm/${cc.num}">Voir les résultats</a>${P.cours ? '<a class="btn-sec" href="#/prof/direct">En direct</a>' : ''}<a class="btn-sec" href="#/prof/qcmquestions/${cc.num}/0">Questions et réponses</a></div></section>`;
}
/* section de la fiche élève : un chapitre par ligne */
function qcmFiche(id) {
  const ch = chapOuverts().filter(partieQcm); if (!P.qcm || !ch.length) return '';
  const ks = Array.from({ length: Math.max(...ch.map(c => nbSeries(partieQcm(c).slug))) }, (_, k) => k);
  return `<section class="panel mx sv"><b class="ptitre">QCM</b><div class="sv-d"><table class="sv-t"><thead><tr><th>Chapitre</th>${ks.map(k => `<th>${ks.length > 4 ? 'S' : 'Série '}${k + 1}</th>`).join('')}</tr></thead><tbody>${ch.map(c => `<tr><td><a href="#/prof/qcmeleve/${id}/${c.num}">Ch. ${c.num}</a></td>${ks.map(k => `<td>${k < nbSeries(partieQcm(c).slug) ? cellule(essaisDe(id, partieQcm(c).slug, k), coursDe(id, partieQcm(c).slug, k)) : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="petit">Meilleur score et nombre d'essais. Touchez un chapitre pour voir tous les essais.</p></section>`;
}
async function vProfQcm(num, vue = 'classe') {
  if (!frais()) attente('chapitres'); await charger();
  const cc = chapComplet(num), p = partieQcm(cc); if (!p || !P.qcm) return vProfChapitre(num);
  const d = await loadQcm(p.slug); let h;
  if (vue === 'questions') { // un élève compte une seule fois par question
    const t = {}; P.qcm.filter(x => x.cle.startsWith(p.slug + '/')).forEach(x => x.q.forEach(([q, , ok]) => { const o = t[q] = t[q] || { vus: new Set(), rates: new Set() }; o.vus.add(x.eleve_id); if (!ok) o.rates.add(x.eleve_id); }));
    const l = d.series.flatMap((s, k) => s.questions.map(q => ({ q, k, ...t[q.id] }))).filter(o => o.rates && o.rates.size).sort((x, y) => y.rates.size - x.rates.size || y.rates.size / y.vus.size - x.rates.size / x.vus.size).slice(0, 10);
    h = l.map(o => `<article class="panel mx sv"><h2>${math(esc(o.q.notion))}</h2><p>${math(o.q.consigne)}</p><small>Série ${o.k + 1} · ratée par ${pluriel(o.rates.size, 'élève')} sur ${o.vus.size}</small></article>`).join('') || '<p class="note">Aucune question ratée pour le moment.</p>';
  } else h = `<p class="note" style="margin:0 20px">Meilleur score et nombre d'essais. Touchez un élève pour voir tous ses essais.</p>
    <div class="panel mx sv" style="padding:6px 12px"><div class="sv-d"><table class="sv-t"><thead><tr><th>Élève</th>${d.series.map((s, k) => `<th>${d.series.length > 4 ? 'S' : 'Série '}${k + 1}</th>`).join('')}</tr></thead><tbody>${parNom(P.el).map(e => `<tr><td><a href="#/prof/qcmeleve/${e.eleve_id}/${cc.num}">${nomCourt(e)}</a></td>${d.series.map((s, k) => `<td>${cellule(essaisDe(e.eleve_id, p.slug, k), coursDe(e.eleve_id, p.slug, k))}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
    <p class="note">${d.series.map((s, k) => `Série ${k + 1} : ${math(esc(s.titre))}`).join('<br>')}</p>`;
  pageProf(head(`#/prof/chapitre/${cc.num}`, `Chapitre ${cc.num}`, 'QCM', `Ch. ${cc.num} · ${esc(classe().nom)}`) + `<div class="chips mx" style="margin-top:4px">${[['classe', 'Ma classe'], ['questions', 'Questions ratées']].map(([v, t]) => `<a class="chip lien-chip ${v === vue ? 'on' : ''}" href="#/prof/qcm/${cc.num}/${v}">${t}</a>`).join('')}</div>${h}`, 'chapitres');
}
/* tous les essais d'un élève, dans l'ordre, avec score, date et heure */
async function vProfQcmEleve(id, num) {
  if (!frais()) attente('chapitres'); await charger();
  const e = P.el.find(x => x.eleve_id === id), cc = chapComplet(num), p = partieQcm(cc); if (!e || !p || !P.qcm) return vProfEleves();
  const d = await loadQcm(p.slug);
  pageProf(head(`#/prof/eleve/${id}`, 'Fiche élève', nomCourt(e), `QCM · Ch. ${cc.num} ${esc(cc.titre)}`) + `<div style="height:4px"></div>` + d.series.map((s, k) => { const l = essaisDe(id, p.slug, k), m = meilleur(l), c = coursDe(id, p.slug, k).map(x => `<li>${pastille('pasfait', 'Pas finie')}<span>${faites(x)}<br>${quandEssai(x.t)}</span></li>`).join('');
    return `<section class="panel mx ess"><h2>Série ${k + 1} · ${math(esc(s.titre))}</h2>${l.length ? `<ul>${l.map(x => `<li>${pastille(reussi(x) ? 'reussi' : 'arefaire', `${x.ok} / ${x.n}`)}<span>${quandEssai(x.t)}</span>${x === m && l.length > 1 ? '<b>Meilleur score</b>' : ''}</li>`).join('')}${c}</ul>` : c ? `<ul>${c}</ul>` : `<p style="margin:0">${pastille('pasfait')}</p>`}</section>`; }).join('') + autresQcm(id, cc.num)
    + `<div class="btns mx"><a class="btn-sec" href="#/prof/qcm/${cc.num}">Voir toute la classe</a></div>`, 'eleves');
}
/* QCM mélangés et notions retravaillées : ils comptent dans le temps de travail, pas dans les scores des séries */
const nomCours = x => x.genre === 'melange' ? `QCM mélangé${x.chapitre ? '' : ', plusieurs chapitres'}` : `Erreurs retravaillées${x.serie ? `, série ${x.serie}` : ''}`;
function autresQcm(id, num) {
  const l = (P.cours || []).filter(x => x.eleve_id === id && x.genre !== 'serie' && (x.chapitre === null || x.chapitre === +num)).reverse(); if (!l.length) return '';
  return `<section class="panel mx ess"><h2>QCM mélangés et erreurs retravaillées</h2><ul>${l.slice(0, 20).map(x => `<li><span><strong>${nomCours(x)}</strong><br>${faites(x)}<br>${quandEssai(x.t)}</span></li>`).join('')}</ul></section>`;
}
/* ---------- en direct : ce que fait la classe aujourd'hui, mis à jour tout seul ---------- */
const surDirect = () => location.hash === '#/prof/direct';
let minuteurDirect = null;
async function vProfDirect() {
  if (!frais()) attente('accueil'); await charger(); if (!P.cours || !P.el) return vProfAccueil();
  pageProf(head('#/prof', 'Accueil', 'QCM en direct', esc(classe().nom)) + '<div class="mx dir" id="direct"></div>', 'accueil');
  const moi = {}; P.direct = moi; clearTimeout(minuteurDirect);
  const tour = async () => {
    if (P.direct !== moi || !surDirect() || !document.getElementById('direct')) return;
    if (document.visibilityState === 'visible') { try { await relireDirect(moi); } catch (e) { etatDirect(false); } }
    if (P.direct === moi) minuteurDirect = setTimeout(tour, 8000);
  };
  await tour();
}
const etatDirect = ok => { const z = document.getElementById('direct'), e = document.getElementById('dir-etat'), t = ok ? `Mis à jour à ${heureFr(Date.now())}` : 'Connexion perdue, nouvel essai dans quelques secondes'; if (e) { e.textContent = t; e.classList.toggle('ko', !ok); } else if (z) z.innerHTML = `<p class="petit dir-e${ok ? '' : ' ko'}" id="dir-etat">${t}</p>`; };
async function relireDirect(moi) {
  const ids = P.el.map(e => e.eleve_id), minuit = new Date(new Date().setHours(0, 0, 0, 0)).toISOString(), essais = [];
  const cours = await delai(coursClasse(ids, minuit));
  for (let i = 0; i < ids.length; i += 40) { const { data, error } = await delai(sb.from('qcm_essais').select('eleve_id,' + ESSAI_SQL).in('eleve_id', ids.slice(i, i + 40)).gte('fait_le', minuit).order('fait_le').range(0, 999)); if (error || !data) return etatDirect(false); essais.push(...data.map(x => ({ ...essaiDe(x), eleve_id: x.eleve_id, fini: true }))); }
  const z = document.getElementById('direct'); if (!cours || !z) return etatDirect(false); if (P.direct !== moi) return;
  const finis = new Set(essais.map(x => x.id)), tout = [...cours.filter(x => !finis.has(x.id)), ...essais].sort((a, b) => b.t - a.t);
  const par = {}; tout.forEach(x => (par[x.eleve_id] ||= []).push(x));
  const actif = x => !x.fini && x.fait < x.n && Date.now() - x.t < 5 * 6e4, chS = x => x.cle ? `Ch. ${x.cle.match(/^ch(\d+)/)[1]}, série ${x.cle.split('/')[1]}` : '';
  const quoi = x => x.fini || x.genre === 'serie' ? chS(x) : x.genre === 'melange' ? `${x.chapitre ? `Ch. ${x.chapitre}, ` : ''}QCM mélangé` : `${x.chapitre ? `Ch. ${x.chapitre}, ` : ''}erreurs retravaillées`;
  const ilya = t => { const m = Math.floor((Date.now() - t) / 6e4); return m < 1 ? 'à l\'instant' : m < 60 ? `il y a ${m} min` : `à ${heureFr(t)}`; };
  const la = parNom(P.el).filter(e => par[e.eleve_id]), pas = parNom(P.el).filter(e => !par[e.eleve_id]), nbA = la.filter(e => actif(par[e.eleve_id][0])).length;
  z.innerHTML = `<p class="petit dir-e" id="dir-etat">Mis à jour à ${heureFr(Date.now())}</p>
  <section class="panel dir-r"><span><b>${nbA}</b> en train de répondre</span><span><b>${essais.length}</b> ${essais.length > 1 ? 'séries finies' : 'série finie'} aujourd'hui</span></section>
  ${la.length ? `<ul class="panel dir-l">${la.map(e => { const [x, ...r] = par[e.eleve_id], avant = r.filter(y => y.fini).slice(0, 4);
    return `<li><a href="#/prof/eleve/${e.eleve_id}"><span class="dir-n"><b>${nomCourt(e)}</b><small>${quoi(x)}, ${ilya(x.t)}</small>${avant.length ? `<small>Avant : ${avant.map(y => `${chS(y).replace(', série ', ' S')} <b>${y.ok} / ${y.n}</b>`).join(' ; ')}</small>` : ''}</span>
    <span class="dir-s">${x.fini ? pastille(reussi(x) ? 'reussi' : 'arefaire', `${x.ok} / ${x.n}`) : `${actif(x) ? '<span class="et-q cours">En cours</span>' : pastille('pasfait', x.fait < x.n ? 'Arrêté' : 'Fini')}<small>${x.fait < x.n ? `${x.fait} sur ${x.n}, ` : ''}${pluriel(x.ok, 'juste')}${x.fait < x.n ? '' : ` sur ${x.n}`}</small>`}</span></a></li>`; }).join('')}</ul>` : '<p class="note">Aucun QCM commencé aujourd\'hui.</p>'}
  ${pas.length && la.length ? `<section class="panel"><b class="ptitre">Pas commencé aujourd'hui (${pas.length})</b><p class="dir-p">${pas.map(nomCourt).join(', ')}</p></section>` : ''}`;
}
/* toutes les questions d'une série, avec réponses, erreurs expliquées et autres versions */
async function vProfQcmQuestions(num, k = 0) {
  const cc = chapComplet(num), p = partieQcm(cc); if (!p) return vProfChapitre(num);
  const d = await loadQcm(p.slug); k = d.series[+k] ? +k : 0;
  const s = d.series[k], TY = { cours: 'Cours', schema: 'Schéma', expr: 'Expression', calcul: 'Calcul', raison: 'Raisonnement' };
  const rep = q => `<div class="rl-ok">${choix(q.bonne)}</div>${q.fautes.map(f => `<div class="rl-ko"><div>${choix(f.r)}</div><small>${math(f.e)}</small></div>`).join('')}`;
  const corps = q => `${enonce(q)}<div class="q-co">${math(q.consigne)}</div>${rep(q)}<p class="rl-co"><b>Correction.</b> ${math(q.correction)}</p>${FIG(q.figCorr)}`;
  pageProf(head(`#/prof/chapitre/${cc.num}`, `Chapitre ${cc.num}`, 'Questions et réponses', `${math(esc(s.titre))} · ${pluriel(s.questions.length, 'question')}`) + `<div class="chips mx" style="margin-top:4px">${d.series.map((x, i) => `<a class="chip lien-chip ${i === k ? 'on' : ''}" href="#/prof/qcmquestions/${cc.num}/${i}">Série ${i + 1}</a>`).join('')}</div>
  <div class="rl-l">${s.questions.map((q, i) => `<article class="panel mx rl"><p class="tag">Question ${i + 1}${TY[q.type] ? ` · ${TY[q.type]}` : ''} · ${math(esc(q.notion))}</p>${corps(q)}
  ${nbVersions(q) > 1 ? `<details><summary>${pluriel(nbVersions(q) - 1, 'autre version', 'autres versions')}</summary>${q.variantes.map((_, j) => `<div class="rl-v">${corps(version(q, j + 1))}</div>`).join('')}</details>` : ''}</article>`).join('')}</div>`, 'chapitres');
}

/* ---------- projection en classe ---------- */
async function vProfProjection(num, carteId) {
  attente(); await charger();
  const liste = cartesRatees(+num || null).slice(0, 8).map(r => r.carte_id);
  if (!liste.includes(carteId)) liste.unshift(carteId);
  let k = liste.indexOf(carteId), voir = false;
  const retour = +num ? `#/prof/chapitre/${num}` : '#/prof';
  const dessiner = async () => {
    const c = await carteDe(liste[k]); if (!c) return;
    const img = side => c.image && c.image_cote === side ? `<img src="img/${esc(c.image)}" alt="Schéma">` : '';
    document.getElementById('tour')?.remove(); APP.classList.add('large');
    APP.innerHTML = `<div class="proj"><div class="proj-haut"><a class="back" href="${retour}">${ICON.back}Quitter</a><span>Carte ${k + 1} / ${liste.length} · Ch. ${chapDe(c.id).num} · ${esc(c.titre)}</span></div>
      <div class="proj-carte">${!voir ? `<p class="tag">${c.type ? esc(c.type) : 'Question'}</p><div class="qtxt">${c.question}</div>${img('q')}` : `<p class="tag rep">Réponse</p><div class="atxt">${c.reponse}</div>${img('a')}`}</div>
      <div class="proj-bas"><button class="btn-sec" id="prec" ${k ? '' : 'disabled'}>‹ Précédente</button><button class="btn-main ch" id="voir">${voir ? 'Revoir la question' : 'Afficher la réponse'}</button><button class="btn-sec" id="suiv" ${k < liste.length - 1 ? '' : 'disabled'}>Suivante ›</button></div></div>`;
    document.getElementById('voir').onclick = () => { voir = !voir; dessiner(); };
    document.getElementById('prec').onclick = () => { k--; voir = false; dessiner(); };
    document.getElementById('suiv').onclick = () => { k++; voir = false; dessiner(); };
  };
  dessiner();
}

/* =====================================================================
   RÉGLAGES
   ===================================================================== */
async function vProfReglages(sous) {
  if (sous === 'chapitres') { location.replace('#/prof/chapitres'); return; }
  if (sous === 'comptes') return vRegComptes();
  if (sous === 'classe') return vRegClasse();
  attente(); await charger();
  const cl = classe();
  pageProf(head('#/prof', 'Accueil', 'Réglages', esc(cl.nom)) + `
  <div class="mx liste-reg">
    <a class="row-link" href="#/prof/reglages/comptes"><span><b>Comptes élèves et codes</b><small>${pluriel(P.el.length, 'compte')} · créer, imprimer</small></span>${ICON.chev}</a>
    <div class="row-link"><span><b>Objectif de la semaine</b><small>Séances attendues par élève</small></span><span class="stepper"><button id="objM" aria-label="Moins">−</button><b id="objV">${objectif()}</b><button id="objP" aria-label="Plus">+</button></span></div>
    <div class="row-link"><span><b>Consulter les cartes</b><small id="consTxt">${cl.consulter === false ? 'Masqué pour les élèves' : 'Les élèves peuvent lire les cartes et leurs réponses'}</small></span><button class="interrupteur" id="cons" role="switch" aria-checked="${cl.consulter !== false}" aria-label="Consulter les cartes"><span></span></button></div>
    <a class="row-link" href="#/prof/reglages/classe"><span><b>Classes</b><small>Renommer, créer une autre classe</small></span>${ICON.chev}</a>
    <button class="row-link" id="exp"><span><b>Exporter les résultats</b><small>Fichier pour Excel ou LibreOffice</small></span>${ICON.chev}</button>
    <a class="row-link" href="#/accueil"><span><b>Voir l'application comme un élève</b><small>Votre progression de test reste sur cet appareil</small></span>${ICON.chev}</a>
    <a class="row-link" href="#/profil"><span><b>Apparence</b><small>Couleurs, mode clair ou sombre</small></span>${ICON.chev}</a>
    <button class="row-link" id="deco"><span><b>Se déconnecter</b></span></button>
  </div>`, 'reglages');
  const majObj = async d => {
    const v = Math.min(7, Math.max(1, objectif() + d)); if (v === objectif()) return;
    const { error } = await sb.from('classes').update({ objectif_seances: v }).eq('id', cl.id);
    if (error) return toast('Enregistrement impossible.');
    cl.objectif_seances = v; document.getElementById('objV').textContent = v;
  };
  document.getElementById('cons').onclick = async () => {
    const b = document.getElementById('cons'), v = cl.consulter === false;
    const { error } = await sb.from('classes').update({ consulter: v }).eq('id', cl.id);
    if (error) return toast('Enregistrement impossible : lancez d\'abord la mise à jour 4 dans Supabase.');
    cl.consulter = v; reglagesClasse(cl); b.setAttribute('aria-checked', v);
    document.getElementById('consTxt').textContent = v ? 'Les élèves peuvent lire les cartes et leurs réponses' : 'Masqué pour les élèves';
    toast(v ? '« Consulter les cartes » est de nouveau visible.' : '« Consulter les cartes » est masqué pour les élèves.');
  };
  document.getElementById('objM').onclick = () => majObj(-1);
  document.getElementById('objP').onclick = () => majObj(1);
  document.getElementById('exp').onclick = exporterCSV;
  document.getElementById('deco').onclick = async () => { await sb.auth.signOut(); location.hash = ''; location.reload(); };
}

async function vRegComptes(codes) {
  attente(); await charger(true);
  const cl = classe();
  const pre = (cl.nom.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6) || 'PC') + '-' + String(new Date().getFullYear()).slice(2);
  const tab = P.el.length ? `<table class="tab-comptes"><thead><tr><th>Identifiant</th><th>Prénom</th><th>Code</th></tr></thead><tbody>${P.el.map(e => `<tr><td><b>${esc(e.identifiant)}</b></td><td><input class="in-prenom" data-el="${e.eleve_id}" value="${esc(e.prenom || '')}" placeholder="Prénom" aria-label="Prénom de ${esc(e.identifiant)}"></td><td>${codes && codes[e.identifiant] ? `<b>${codes[e.identifiant]}</b>` : '••••••'}</td></tr>`).join('')}</tbody></table>` : '<p class="petit">Aucun compte pour le moment.</p>';
  pageProf(head('#/prof/reglages', 'Réglages', 'Comptes élèves', esc(cl.nom)) + `
  ${codes ? `<section class="panel mx alerte-codes"><b>Codes visibles une seule fois.</b> Imprimez cette page maintenant, puis découpez une bande par élève.</section>` : ''}
  <section class="panel mx noprint"><b class="ptitre">Créer des comptes</b><p class="petit">Chaque élève reçoit un identifiant et un code à 6 chiffres. Aucun nom n'est demandé. Pensez à saisir le prénom de chaque élève dans le tableau ci-dessous : il n'est visible que par vous et rend le suivi bien plus simple.</p>
    <div class="ligne-form"><label class="field"><span class="petit">Préfixe</span><input id="pre" value="${esc(pre)}"></label><label class="field"><span class="petit">Nombre</span><input id="nb" type="number" min="1" max="45" value="${P.el.length ? 1 : 30}"></label></div>
    <button class="btn-main gen" id="creer">Créer les comptes</button><p class="petit" id="avance"></p></section>
  <section class="panel mx"><b class="ptitre">${pluriel(P.el.length, 'compte')}</b>${tab}</section>
  <div class="btns mx noprint"><button class="btn-sec" id="imp">${IC.print} Imprimer la liste</button></div>
  <p class="note noprint">Un élève a perdu son code ? Ouvrez sa fiche (onglet Élèves) et touchez « Nouveau code de connexion ».</p>`, 'reglages');
  document.getElementById('imp').onclick = () => window.print();
  document.getElementById('creer').onclick = creerComptes;
  APP.querySelectorAll('.in-prenom').forEach(i => i.onchange = async () => {
    const e = P.el.find(x => x.eleve_id === i.dataset.el), v = i.value.trim() || null;
    const { error } = await sb.from('eleves').update({ prenom: v }).eq('id', e.eleve_id);
    if (error) return toast('Enregistrement impossible.'); e.prenom = v; toast('Prénom enregistré.');
  });
}
async function creerComptes() {
  const pre = document.getElementById('pre').value.trim().toUpperCase().replace(/[^A-Z0-9-]/g, ''), nb = Math.min(45, +document.getElementById('nb').value || 0);
  if (!pre || !nb) return toast('Indiquez un préfixe et un nombre.');
  const btn = document.getElementById('creer'), av = document.getElementById('avance'); btn.disabled = true;
  const sbEl = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false, storageKey: 'pclab_creation' } });
  const existants = new Set(P.el.map(e => e.identifiant)), codes = {};
  let k = 0, faits = 0;
  while (faits < nb && k < nb + 200) {
    k++; const ident = `${pre}-${String(k).padStart(2, '0')}`; if (existants.has(ident)) continue;
    const pin = String(100000 + Math.floor(Math.random() * 900000));
    av.textContent = `Création de ${ident}… (${faits + 1} / ${nb})`;
    const { data: au, error: e1 } = await sbEl.auth.signUp({ email: ident.toLowerCase() + EMAIL_DOMAIN, password: pin });
    if (e1 || !au?.user) { av.textContent = `Arrêt sur ${ident} : ${e1?.message || 'erreur'}. Les comptes déjà créés sont conservés.`; break; }
    const { error: e2 } = await sb.from('eleves').insert({ classe_id: P.classeId, identifiant: ident, user_id: au.user.id });
    if (e2) { av.textContent = `Arrêt sur ${ident} : ${e2.message}`; break; }
    await sbEl.auth.signOut(); codes[ident] = pin; faits++;
  }
  btn.disabled = false;
  if (faits) vRegComptes(codes);
}

async function vRegClasse() {
  attente(); await charger();
  const cl = classe();
  pageProf(head('#/prof/reglages', 'Réglages', 'Classes') + `
  <section class="panel mx"><b class="ptitre">Classe actuelle</b><label class="field"><input id="nom" value="${esc(cl.nom)}"></label><div class="btns"><button class="btn-sec plein" id="ren">Renommer</button></div></section>
  ${P.classes.length > 1 ? `<section class="panel mx"><b class="ptitre">Changer de classe</b>${P.classes.map(c => `<button class="check ${c.id === P.classeId ? 'on' : ''}" data-c="${c.id}"><span class="box">${c.id === P.classeId ? ICON.ok : ''}</span><b>${esc(c.nom)}</b></button>`).join('')}</section>` : ''}
  <section class="panel mx"><b class="ptitre">Nouvelle classe</b><label class="field"><input id="cNom" placeholder="Nom (ex. TS2 Spé PC)"></label><label class="field"><input id="cAn" value="2026-2027"></label><div class="btns"><button class="btn-sec plein" id="cCreer">Créer</button></div></section>`, 'reglages');
  document.getElementById('ren').onclick = async () => {
    const v = document.getElementById('nom').value.trim(); if (!v) return;
    const { error } = await sb.from('classes').update({ nom: v }).eq('id', cl.id); if (error) return toast('Enregistrement impossible.');
    cl.nom = v; toast('Classe renommée.');
  };
  APP.querySelectorAll('[data-c]').forEach(b => b.onclick = async () => { P.classeId = b.dataset.c; reglagesClasse(classe()); localStorage.setItem('pclab_prof_classe', P.classeId); P.el = null; await vRegClasse(); });
  document.getElementById('cCreer').onclick = creerClasse;
}

/* ---------- routeur prof ---------- */
ROUTES.prof = async (sous, a, b) => {
  if (!S.prof) { location.hash = '#/accueil'; return; }
  if (!P.classes.length) await chargerClasses();
  if (!P.classeId && sous !== undefined) return vProfBienvenue();
  if (sous === undefined && !P.dejaVu) {
    P.dejaVu = true; const o = localStorage.getItem('pclab_prof_onglet');
    if (o && o !== 'accueil') { location.replace('#/prof/' + o); return; }
  }
  P.dejaVu = true;
  switch (sous) {
    case 'groupe': return vProfAccueil();
    case 'eleves': return vProfEleves(a, b);
    case 'activite': return vProfEleves(a || 'jour', b);
    case 'eleve': case 'temps': return vProfEleve(a);
    case 'chapitres': return vProfChapitres();
    case 'chapitre': return vProfChapitre(a);
    case 'projection': return vProfProjection(a, b);
    case 'direct': return vProfDirect();
    case 'qcm': return vProfQcm(a, b);
    case 'qcmeleve': return vProfQcmEleve(a, b);
    case 'qcmquestions': return vProfQcmQuestions(a, b);
    case 'reglages': return vProfReglages(a);
    default: return vProfAccueil();
  }
};
