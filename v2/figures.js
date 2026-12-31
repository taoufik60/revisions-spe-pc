/* PC Lab — figures des QCM, tracées à partir de vraies valeurs (diagrammes, courbes de titrage) */
'use strict';
const FIG = (() => {
  const v = n => String(+n.toFixed(2)).replace('.', ',').replace('-', '−');
  const COUL = ['var(--k1)', 'var(--k2)', 'var(--k3)'];
  const txt = (x, y, t, o = {}) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${o.a || 'middle'}" ${o.b ? 'font-weight="700"' : ''} font-size="${o.s || 12}" fill="${o.c || 'var(--ink)'}" ${o.halo ? 'stroke="var(--card)" stroke-width="4" paint-order="stroke" stroke-linejoin="round"' : ''} ${o.r ? `transform="rotate(-90 ${x} ${y})"` : ''}>${t}</text>`;
  const svg = (W, H, alt, corps) => `<svg class="fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="${alt}">${corps}</svg>`;
  /* repère gradué */
  function repere(o) {
    const W = 330, H = o.H || 230, g = 40, d = 12, h = o.haut || 14, b = 40;
    const X = x => g + (x - o.x[0]) / (o.x[1] - o.x[0]) * (W - g - d), Y = y => H - b - (y - o.y[0]) / (o.y[1] - o.y[0]) * (H - h - b);
    const seq = (a, z, p) => Array.from({ length: Math.round((z - a) / p) + 1 }, (_, i) => a + i * p);
    let s = '';
    const fin = (a, z, p) => p ? seq(a, z, p) : [];
    fin(o.x[0], o.x[1], o.px2).forEach(x => s += `<path d="M${X(x)} ${h}V${H - b}" stroke="var(--line2)" stroke-width="1"/>`);
    fin(o.y[0], o.y[1], o.py2).forEach(y => s += `<path d="M${g} ${Y(y)}H${W - d}" stroke="var(--line2)" stroke-width="1"/>`);
    seq(o.x[0], o.x[1], o.px).forEach(x => s += `<path d="M${X(x)} ${h}V${H - b}" stroke="var(--line)" stroke-width="1"/>` + txt(X(x), H - b + 16, v(x)));
    seq(o.y[0], o.y[1], o.py).forEach(y => s += `<path d="M${g} ${Y(y)}H${W - d}" stroke="var(--line)" stroke-width="1"/>` + txt(g - 6, Y(y) + 4, v(y), { a: 'end' }));
    s += `<path d="M${g} ${h}V${H - b}H${W - d}" fill="none" stroke="var(--ink)" stroke-width="1.5"/>` + txt((g + W - d) / 2, H - 6, o.xl) + txt(12, (h + H - b) / 2, o.yl, { r: true });
    const courbe = (f, c, n = 240) => `<path d="${Array.from({ length: n + 1 }, (_, i) => { const x = o.x[0] + (o.x[1] - o.x[0]) * i / n; return `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`; }).join('')}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"/>`;
    return { W, H, X, Y, s, courbe, bas: H - b, gauche: g };
  }
  /* pourcentages des espèces d'un acide de pKA donnés */
  const parts = (pH, pKA) => { const l = [0]; pKA.forEach((k, i) => l.push(l[i] + pH - k)); const p = l.map(x => 10 ** x), t = p.reduce((a, b) => a + b); return p.map(x => 100 * x / t); };
  function distribution(o) {
    const r = repere({ x: o.x, y: [0, 100], px: 1, py: o.pasY || 20, px2: o.pas, py2: 0, xl: 'pH', yl: 'Pourcentage (%)', haut: 26 });
    let s = r.s;
    o.noms.forEach((n, i) => s += r.courbe(x => parts(x, o.pKA)[i], COUL[i]));
    if (o.repere) { const x = r.X(o.repere.x), y = r.Y(o.repere.y);
      s += `<path d="M${o.repere.h ? `${r.gauche} ${y}H${x}` : `${x} ${y}`}V${r.bas}" fill="none" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="5 4"/><circle cx="${x}" cy="${y}" r="4.5" fill="var(--ink)"/>` + (o.repere.t ? txt(x + (o.repere.g ? -12 : 12), y + 5, o.repere.t.replace('KA', 'K<tspan dy="3" font-size="9">A</tspan><tspan dy="-3">') + '</tspan>', { a: o.repere.g ? 'end' : 'start', b: true, halo: true, s: 13 }) : ''); }
    o.noms.forEach((n, i) => { const x = r.X(o.et[i]);
      s += o.rond ? `<circle cx="${x}" cy="12" r="10" fill="none" stroke="${COUL[i]}" stroke-width="2"/>` + txt(x, 16.5, n, { b: true, c: COUL[i], s: 13 }) : txt(x, 17, n, { b: true, c: COUL[i], s: 14 }); });
    return svg(r.W, r.H, `Diagramme de distribution en fonction du pH : ${o.noms.length} courbes, ${o.rond ? 'numérotées 1, 2 et 3' : o.noms.join(', ')}`, s);
  }
  /* pH au cours du titrage d'un acide faible par une base forte (équilibre des charges, 25 °C) */
  function pHtitrage(V, o) {
    const n = o.Va + V, A = o.Ca * o.Va / n, Na = o.Cb * V / n, K = 10 ** -o.pKA; let a = 0, z = 14;
    for (let i = 0; i < 50; i++) { const m = (a + z) / 2, h = 10 ** -m; h + Na - 1e-14 / h - A * K / (K + h) > 0 ? a = m : z = m; }
    return a;
  }
  function titrage(o) {
    const f = V => pHtitrage(V, o), r = repere({ x: [0, o.x], y: [0, 14], px: o.x > 20 ? 5 : 2, py: 2, px2: 1, py2: 1, xl: 'Volume de soude versé V (mL)', yl: 'pH', H: 260 });
    let s = r.s + r.courbe(f, COUL[0], 500);
    const x = r.X(o.E), y = r.Y(f(o.E));
    if (o.demi) { const xd = r.X(o.E / 2), yd = r.Y(f(o.E / 2)); s += `<path d="M${r.gauche} ${yd}H${xd}V${r.bas}" fill="none" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="5 4"/><circle cx="${xd}" cy="${yd}" r="4.5" fill="var(--ink)"/>` + txt(xd, yd - 12, 'pH = pK<tspan dy="3" font-size="9">A</tspan>', { b: true, halo: true }); }
    s += `<circle cx="${x}" cy="${y}" r="4.5" fill="${COUL[2]}"/>` + txt(x - 9, y - 7, 'E', { a: 'end', b: true, c: COUL[2], s: 15, halo: true });
    return svg(r.W, r.H, `Courbe de titrage : pH en fonction du volume de soude versé, équivalence E à ${v(o.E)} mL`, s);
  }
  function ostwald(o) {
    const [nf, nw] = o.noms || ['acide 1', 'acide 2'];
    const r = repere({ x: [.5, 4.5], y: [0, 5], px: .5, py: 1, py2: .5, xl: '−log(C / c°)', yl: 'pH', haut: 14 });
    const faible = x => { const K = 10 ** -o.pKA, C = 10 ** -x; return -Math.log10((-K + Math.sqrt(K * K + 4 * K * C)) / 2); }, fort = x => x;
    const pts = (f, c) => [1, 1.5, 2, 2.5, 3, 3.5, 4].map(x => `<path d="M${r.X(x) - 4.5} ${r.Y(f(x)) - 4.5}l9 9m0 -9l-9 9" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>`).join('');
    const s = r.s + r.courbe(fort, COUL[0], 2) + pts(fort, COUL[0]) + r.courbe(faible, COUL[2], 60) + pts(faible, COUL[2])
      + txt(r.X(2.45), r.Y(1.72), nf, { a: 'start', b: true, c: COUL[0], s: 14, halo: true }) + txt(r.X(1.3), r.Y(faible(2) + .28), nw, { a: 'start', b: true, c: COUL[2], s: 14, halo: true });
    return svg(r.W, r.H, `pH en fonction de −log(C/c°) pour deux acides : pour l'${nf}, le pH passe de 1 à 4 ; pour l'${nw}, de ${v(+faible(1).toFixed(1))} à ${v(+faible(4).toFixed(1))}`, s);
  }
  function tampon(o) {
    // 50 mL ; HCl à 0,10 mol/L. Eau (pH 7,0) et tampon phosphate à 0,10 mol/L (pKA = 7,2)
    const A = V => { const c = .1 * V / (50 + V); return -Math.log10((c + Math.sqrt(c * c + 4e-14)) / 2); }, t = 10 ** -.2, b0 = 5 * t / (1 + t);
    const B = V => 7.2 + Math.log10((b0 - .1 * V) / (5 - b0 + .1 * V)), [nE, nT] = o.inv ? ['B', 'A'] : ['A', 'B'];
    const r = repere({ x: [0, 5], y: [0, 8], px: 1, py: 1, xl: "Volume d'acide chlorhydrique versé (mL)", yl: 'pH', haut: 14 });
    const s = r.s + r.courbe(A, COUL[2], 600) + r.courbe(B, COUL[0]) + txt(r.X(2.6), r.Y(2.75), 'solution ' + nE, { b: true, c: COUL[2], s: 14, halo: true }) + txt(r.X(2.6), r.Y(7.25), 'solution ' + nT, { b: true, c: COUL[0], s: 14, halo: true });
    return svg(r.W, r.H, `pH en fonction du volume d'acide versé : le pH de ${nE} chute de 7 à 2, celui de ${nT} passe de 7,0 à 6,8`, s);
  }
  /* allure d'une courbe de titrage (0,10 mol/L partout) : acide faible, acide fort, base faible, base forte */
  function allure(o) {
    const W = 160, H = 146, x0 = 30, x1 = 152, y0 = 124, y1 = 36, X = V => x0 + V / 20 * (x1 - x0), Y = p => y0 - p / 14 * (y0 - y1), base = o.mode.startsWith('base');
    const p = { Ca: .1, Va: 10, Cb: .1, pKA: o.mode.endsWith('fort') || o.mode.endsWith('forte') ? -3 : 4.8 }, f = V => base ? 14 - pHtitrage(V, p) : pHtitrage(V, p);
    const d = Array.from({ length: 241 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 12).toFixed(1)} ${Y(f(i / 12)).toFixed(1)}`).join('');
    const s = `<path d="M${x0} ${Y(7)}H${x1}" stroke="var(--line)" stroke-width="1.4" stroke-dasharray="4 4"/><path d="M${x0} ${y1 - 6}V${y0}H${x1}" fill="none" stroke="var(--ink)" stroke-width="1.5"/>` + txt(x0 - 6, Y(7) + 4, '7', { a: 'end', s: 13 }) + txt(x0 - 6, y0 + 4, '0', { a: 'end', s: 13 }) + txt(x0 - 6, y1 + 4, '14', { a: 'end', s: 13 }) + txt(x0 + 7, y1 - 6, 'pH', { a: 'start', b: true, s: 13 }) + txt(x1, y0 + 16, 'V', { a: 'end', b: true, s: 13 })
      + `<path d="${d}" fill="none" stroke="var(--k1)" stroke-width="2.6" stroke-linejoin="round"/><circle cx="${X(10)}" cy="${Y(f(10))}" r="4.5" fill="var(--k3)"/>` + txt(X(10) + 9, Y(f(10)) + (base ? -3 : 13), 'E', { a: 'start', b: true, c: 'var(--k3)', s: 14 });
    return svg(W, H, `Courbe de pH ${base ? 'décroissante' : 'croissante'}, pH initial ${v(+f(0).toFixed(1))}, pH à l'équivalence ${v(+f(10).toFixed(1))}`, s);
  }
  /* état final dans un bécher : nombre de AH, de A⁻ et de H₃O⁺ */
  function becher(o) {
    const W = 160, H = 146, [a, b, h] = o.n, ordre = [0, 4, 8, 2, 6, 1, 5, 7, 3], esp = [...Array(a).fill(0), ...Array(b).fill(1), ...Array(h).fill(2)], N = o.noms || ['AH', 'A⁻', 'H₃O⁺'], F = ['var(--d2)', 'var(--d3)', 'var(--d1)'], C = ['var(--k2)', 'var(--k1)', 'var(--k3)'];
    let s = `<path d="M17 44V134Q17 140 23 140H137Q143 140 143 134V44Z" fill="var(--soft2)"/><path d="M12 24Q17 26 17 32V134Q17 140 23 140H137Q143 140 143 134V32Q143 26 148 24" fill="none" stroke="var(--muted2)" stroke-width="2" stroke-linejoin="round"/><path d="M17 44H143" stroke="var(--muted2)" stroke-width="1"/>`;
    esp.forEach((e, i) => { const k = ordre[i], x = 40 + 40 * (k % 3), y = 62 + 30 * Math.floor(k / 3); s += `<rect x="${x - 18}" y="${y - 12}" width="36" height="24" rx="12" fill="${F[e]}" stroke="${C[e]}" stroke-width="1.4"/>` + txt(x, y + 4.5, N[e], { b: true, s: 12 }); });
    return svg(W, H, `Bécher contenant ${[a && `${a} ${N[0]}`, b && `${b} ${N[1]}`, h && `${h} ${N[2]}`].filter(Boolean).join(', ')}`, s);
  }
  /* axe de prédominance, avec le ou les pH étudiés */
  function predominance(o) {
    const W = 330, x0 = 6, x1 = 298, [a, z] = o.x || [0, 14], X = p => x0 + (p - a) / (z - a) * (x1 - x0), q = o.pH || [], H = q.length ? 88 : 66, y = q.length ? 62 : 40;
    const bornes = [a, ...o.pKA, z], fond = o.noms.length === 2 ? ['var(--d1)', 'var(--d2)'] : ['var(--d1)', 'var(--d3)', 'var(--d2)', 'var(--d4)'];
    let s = '';
    o.noms.forEach((n, i) => { const g = X(bornes[i]), d = X(bornes[i + 1]); s += `<rect x="${g}" y="${y - 32}" width="${d - g}" height="32" fill="${fond[i]}"/>` + txt((g + d) / 2, y - 11, n, { b: true, s: d - g < 60 ? 12 : 14 }); });
    s += `<path d="M${x0} ${y}H318m-7 -4.5l7 4.5l-7 4.5" fill="none" stroke="var(--ink)" stroke-width="1.6"/>` + txt(320, y + 18, 'pH', { b: true, a: 'end' });
    o.pKA.forEach(k => s += `<path d="M${X(k)} ${y - 32}V${y + 5}" stroke="var(--ink)" stroke-width="1.6"/>` + txt(X(k), y + 18, v(k) + (Number.isInteger(k) ? ',0' : ''), { s: 13 }));
    q.forEach(p => s += `<path d="M${X(p)} ${y}V${y - 32}l-6 -8h12l-6 8" fill="var(--k3)" stroke="none"/>` + txt(Math.max(30, X(p)), 14, `pH = ${v(p)}${Number.isInteger(p) ? ',0' : ''}`, { b: true, c: 'var(--k3)', s: 13 }));
    return svg(W, H, `Axe de pH : ${o.noms.map((n, i) => n + (i < o.pKA.length ? ` jusqu'à ${v(o.pKA[i])}` : ' au-delà')).join(', ')}`, s);
  }
  /* ---------- orbites ---------- */
  const SOLEIL = '#E8A317';
  /* flèche de vecteur + son nom surmonté d'une flèche */
  function vecteur(x, y, dx, dy, c, nom, ind, t = 16, cote2) {
    const L = Math.hypot(dx, dy), a = dx / L, b = dy / L, X = x + dx, Y = y + dy, p = t > 14 ? 9 : 7.5;
    const cote = Math.abs(a) > .8 ? [0, b > 0 ? 1 : -1] : [a >= 0 ? 1 : -1, 0], lx = cote2 ? x + dx * .62 + cote2[0] * t * .95 : X + a * p * 1.25 + cote[0] * p * .5, ly = (cote2 ? y + dy * .62 + cote2[1] * t * .95 : Y + b * p * 1.25 + cote[1] * p * .6) + t * .32;
    const w = t * .62, g = lx - w / 2, h = ly - t * .82;
    return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${(X - a * p * .8).toFixed(1)} ${(Y - b * p * .8).toFixed(1)}" stroke="${c}" stroke-width="${t > 14 ? 3 : 2.6}" stroke-linecap="round"/><path d="M${X.toFixed(1)} ${Y.toFixed(1)}L${(X - a * p - b * p * .5).toFixed(1)} ${(Y - b * p + a * p * .5).toFixed(1)}L${(X - a * p + b * p * .5).toFixed(1)} ${(Y - b * p - a * p * .5).toFixed(1)}Z" fill="${c}"/>`
      + `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="${t}" fill="${c}" stroke="var(--fond, var(--card))" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${nom}${ind ? `<tspan font-size="${t * .68}" dy="${t * .22}" font-style="normal">${ind}</tspan>` : ''}</text><path d="M${g.toFixed(1)} ${h.toFixed(1)}h${w.toFixed(1)}m-3 -2.4l3 2.4l-3 2.4" fill="none" stroke="${c}" stroke-width="1.4"/>`;
  }
  const pointe = (x, y, a, c = 'var(--muted)', p = 8) => `<path d="M${(x + p * Math.cos(a)).toFixed(1)} ${(y + p * Math.sin(a)).toFixed(1)}L${(x + p * Math.cos(a + 2.5)).toFixed(1)} ${(y + p * Math.sin(a + 2.5)).toFixed(1)}L${(x + p * Math.cos(a - 2.5)).toFixed(1)} ${(y + p * Math.sin(a - 2.5)).toFixed(1)}Z" fill="${c}"/>`;
  const NOMDIR = { centre: 'vers le centre', ext: "vers l'extérieur", tan: 'tangent, dans le sens du mouvement', antitan: 'tangent, en sens inverse du mouvement', deT: 'appliqué sur la Terre, vers le satellite' };
  /* satellite S sur une orbite circulaire (sens direct) ; vec : [nom, indice, direction] */
  function orbite(o) {
    const pt = o.petit, W = pt ? 160 : 330, H = pt ? 148 : 214, cx = pt ? (Math.cos(o.a ?? 0) < 0 ? 88 : 72) : 156, cy = pt ? 86 : 114, r = pt ? 50 : 82, ra = pt ? 13 : 30, l = pt ? 34 : 50, th = o.a ?? (pt ? -.72 : -.6), sens = o.sens || 1;
    const x = cx + r * Math.cos(th), y = cy + r * Math.sin(th), ce = [-Math.cos(th), -Math.sin(th)], ta = [sens * Math.sin(th), -sens * Math.cos(th)];
    const D = { centre: ce, ext: [-ce[0], -ce[1]], tan: ta, antitan: [-ta[0], -ta[1]] };
    let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--muted2)" stroke-width="1.6"/>`;
    const af = 2.3, fx = cx + r * Math.cos(af), fy = cy + r * Math.sin(af); s += pointe(fx, fy, af - sens * Math.PI / 2, 'var(--ink)', pt ? 7 : 9);
    const etoile = o.astre === 'étoile'; s += `<circle cx="${cx}" cy="${cy}" r="${ra}" fill="${etoile ? SOLEIL : 'var(--d2)'}" stroke="${etoile ? SOLEIL : 'var(--k2)'}" stroke-width="1.5"/>`;
    if (pt) s += txt(cx - Math.sign(Math.cos(th)) * (ra + 8), cy + 5, 'T', { b: true, s: 14 });
    if (o.rh || o.R) { // rayon et altitude, mesurés sur un autre rayon de l'orbite
      const g = o.rh ? 2.95 : Math.PI, u = [Math.cos(g), Math.sin(g)], n = [-u[1], u[0]], P = (d, e = 0) => [cx + u[0] * d + n[0] * e, cy + u[1] * d + n[1] * e], seg = (a, b, c) => { const p = P(a), q = P(b); return `<path d="M${p} L${q}" stroke="${c}" stroke-width="2"/>`; };
      const lab = (d, e, t, i, c) => { const p = P(d, e); return `<text x="${p[0]}" y="${p[1]}" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="15" fill="${c}">${t}${i ? `<tspan font-size="10" dy="3">${i}</tspan>` : ''}</text>`; };
      s += o.rh ? seg(0, ra, 'var(--ink)') + seg(ra, r, 'var(--k3)') + lab(ra * .52, 6, o.rh[0], o.rh[1], 'var(--ink)') + lab((ra + r) / 2, 8, 'h', '', 'var(--k3)') : seg(0, r, 'var(--ink)') + lab((ra + r) / 2, 8, 'R', '', 'var(--ink)');
    }
    s += `<circle cx="${cx}" cy="${cy}" r="2.5" fill="var(--ink)"/>`;
    o.vec.forEach(([n, i, d], k) => { const c = n === 'u' ? (i === 'n' ? 'var(--k3)' : 'var(--k2)') : n === 'v' ? 'var(--k2)' : 'var(--k3)';
      s += d === 'deT' ? vecteur(cx, cy, -ce[0] * l, -ce[1] * l * 1.0, c, n, i, pt ? 14 : 17, D.antitan) : vecteur(x, y, D[d][0] * l, D[d][1] * l, c, n, i, pt ? 14 : 17, d === 'centre' ? D.antitan : null); });
    const nomS = o.S || 'S', cs = o.vec.some(v => v[2] === 'ext') ? [antiX(ta, 15), antiY(ta, 15)] : [-ce[0] * 14, -ce[1] * 14];
    s += `<circle cx="${x}" cy="${y}" r="${pt ? 4.5 : 6}" fill="var(--ink)"/>` + txt(x + cs[0] + (nomS.length > 2 ? 18 : 0), y + cs[1] + 5, nomS, { b: true, s: pt ? 14 : 15, halo: true });
    if (!pt) s += txt(cx, cy + ra + 17, o.astre, { b: true, s: 13, halo: true });
    return svg(W, H, `Orbite circulaire autour de ${o.astre || 'la Terre'} ; ${o.vec.map(v => `vecteur ${v[0]}${v[1] ? ' indice ' + v[1] : ''} ${NOMDIR[v[2]]}`).join(' ; ')}`, s);
  }
  const antiX = (t, d) => -t[0] * d, antiY = (t, d) => -t[1] * d;
  function ellipse(o) {
    const pt = o.petit, W = pt ? 160 : 330, H = pt ? 112 : 256, cx = W / 2, cy = pt ? 56 : 98, a = pt ? 68 : 138, b = pt ? 42 : 90, c = Math.sqrt(a * a - b * b), rs = pt ? 8 : 11;
    const S = { foyer: [cx - c, cy], centre: [cx, cy], bord: [cx - a, cy], petitaxe: [cx, cy - b * .55] }[o.soleil];
    let s = `<path d="M${cx - a} ${cy}H${cx + a}M${cx} ${cy - b}V${cy + b}" stroke="var(--line)" stroke-width="1.4" stroke-dasharray="4 4"/><ellipse cx="${cx}" cy="${cy}" rx="${a}" ry="${b}" fill="none" stroke="var(--muted2)" stroke-width="1.8"/><circle cx="${S[0]}" cy="${S[1]}" r="${rs}" fill="${SOLEIL}"/>`;
    if (o.cotes) {
      const y = cy + b + 24, cote = (x0, x1, t) => `<path d="M${x0 + 1} ${y}H${x1 - 1}" stroke="var(--ink)" stroke-width="1.5"/>` + pointe(x0 + 7, y, Math.PI, 'var(--ink)', 6) + pointe(x1 - 7, y, 0, 'var(--ink)', 6) + txt((x0 + x1) / 2, y + 18, t, { b: true, s: 13 });
      s += `<path d="M${cx - a} ${cy}V${y + 5}M${S[0]} ${cy + rs}V${y + 5}M${cx + a} ${cy}V${y + 5}" stroke="var(--muted2)" stroke-width="1" stroke-dasharray="3 3"/>` + cote(cx - a, S[0], o.cotes[0]) + cote(S[0], cx + a, o.cotes[1]);
      s += txt(cx, 250, "Schéma sans souci d'échelle", { c: 'var(--muted)' }); [[cx - a, 'P', -13], [cx + a, 'A', 13]].forEach(([x, n, d]) => s += `<circle cx="${x}" cy="${cy}" r="4.5" fill="var(--ink)"/>` + txt(x + d, cy + 5, n, { b: true, s: 15 })); s += txt(S[0], cy - rs - 6, 'S', { b: true, s: 15, halo: true });
    } else { const t = -.75, x = cx + a * Math.cos(t), y = cy + b * Math.sin(t); s += `<circle cx="${x}" cy="${y}" r="4.5" fill="var(--ink)"/>` + txt(x + 11, y - 3, 'C', { b: true, s: 14 }); }
    return svg(W, H, `Ellipse, Soleil placé ${{ foyer: 'sur le grand axe, décalé du centre', centre: "au centre de l'ellipse", bord: 'sur la trajectoire', petitaxe: 'sur le petit axe' }[o.soleil]}${o.cotes ? ` ; distances ${o.cotes.join(' et ')}` : ''}`, s);
  }
  /* loi des aires : arcs parcourus pendant la même durée, calculés avec l'équation de Kepler */
  function aires() {
    const W = 330, H = 236, a = 134, b = 96, cx = 165, cy = 112, c = Math.sqrt(a * a - b * b), e = c / a, S = [cx - c, cy];
    const P = M => { let E = M; for (let i = 0; i < 60; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return [cx - a * Math.cos(E), cy - b * Math.sin(E)]; };
    const sect = (m0, m1, coul, fond) => { const p = Array.from({ length: 41 }, (_, i) => P(m0 + (m1 - m0) * i / 40)); return `<path d="M${S}L${p.map(q => q.map(z => z.toFixed(1))).join('L')}Z" fill="${fond}" stroke="${coul}" stroke-width="1.6" stroke-linejoin="round"/>`; };
    const d = .3, pts = [[-d, 'P₁', -14, 16], [d, 'P₂', -14, -8], [Math.PI - d, 'P₃', 17, -5], [Math.PI + d, 'P₄', 17, 14]];
    let s = sect(-d, d, 'var(--k1)', 'var(--d3)') + sect(Math.PI - d, Math.PI + d, 'var(--k3)', 'var(--d1)') + `<ellipse cx="${cx}" cy="${cy}" rx="${a}" ry="${b}" fill="none" stroke="var(--muted2)" stroke-width="1.8"/>` + pointe(cx, cy - b, 0, 'var(--ink)', 9) + `<circle cx="${S[0]}" cy="${S[1]}" r="11" fill="${SOLEIL}"/>` + txt(S[0] + 4, S[1] + 28, 'S', { b: true, s: 15, halo: true });
    pts.forEach(([m, n, dx, dy]) => { const p = P(m); s += `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="var(--ink)"/>` + txt(p[0] + dx, p[1] + dy, n, { b: true, s: 15 }); });
    return svg(W, H, 'Orbite elliptique : arc P1P2 long, près du Soleil ; arc P3P4 court, loin du Soleil ; aires balayées égales', s + txt(W / 2, H - 6, "Schéma sans souci d'échelle", { c: 'var(--muted)' }));
  }
  function secteurs() {
    const W = 330, H = 190, cx = 165, cy = 95, r = 78, p = t => [cx + r * Math.cos(t), cy + r * Math.sin(t)], sect = (a, z, c, f, n) => { const A = p(a), Z = p(z), m = (a + z) / 2; return `<path d="M${cx} ${cy}L${A}A${r} ${r} 0 0 0 ${Z}Z" fill="${f}" stroke="${c}" stroke-width="1.6"/>` + txt(cx + r * .66 * Math.cos(m), cy + r * .66 * Math.sin(m) + 5, n, { b: true, c, s: 14 }) + txt(cx + (r + 17) * Math.cos(m), cy + (r + 14) * Math.sin(m) + 5, 'Δt', { b: true, s: 14 }) + [A, Z].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="4" fill="var(--ink)"/>`).join(''); };
    return svg(W, H, 'Orbite circulaire de centre E ; deux secteurs de même aire, parcourus pendant la même durée', `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--muted2)" stroke-width="1.8"/>` + sect(.25, -.65, 'var(--k1)', 'var(--d3)', 'A₁') + sect(-2.2, -3.1, 'var(--k3)', 'var(--d1)', 'A₂') + pointe(cx, cy - r, Math.PI, 'var(--ink)', 9) + `<circle cx="${cx}" cy="${cy}" r="11" fill="${SOLEIL}"/>` + txt(cx, cy + 28, 'E', { b: true, s: 15 }));
  }
  function deuxorbites(o) {
    const [bas, haut] = o.noms || ['Sentinel-2', 'Météosat'];
    const W = 330, H = 212, cx = 128, cy = 106, sat = (r, t, n, c, dx, dy, a) => { const x = cx + r * Math.cos(t), y = cy + r * Math.sin(t); return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c}" stroke-width="1.8"/><circle cx="${x}" cy="${y}" r="5.5" fill="${c}"/>` + txt(x + dx, y + dy, n, { b: true, c, s: 14, a, halo: true }); };
    return svg(W, H, `Deux orbites circulaires autour de la Terre : ${bas} proche, ${haut} éloigné`, sat(92, -.5, haut, 'var(--k3)', 11, 2, 'start') + sat(42, .75, bas, 'var(--k1)', 10, 12, 'start') + `<circle cx="${cx}" cy="${cy}" r="25" fill="var(--d2)" stroke="var(--k2)" stroke-width="1.5"/>` + txt(cx, cy + 4.5, 'Terre', { b: true, s: 13 }) + txt(W - 6, H - 4, "Sans souci d'échelle", { c: 'var(--muted)', a: 'end' }));
  }
  function polaire() {
    const W = 330, H = 218, cx = 150, cy = 108, r = 50, rx = 30, ry = 92;
    return svg(W, H, "Terre avec son équateur et son axe des pôles ; l'orbite du satellite passe au-dessus des deux pôles", `<path d="M${cx} ${cy - ry}A${rx} ${ry} 0 0 0 ${cx} ${cy + ry}" fill="none" stroke="var(--k3)" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--d2)" stroke="var(--k2)" stroke-width="1.5"/><path d="M${cx} ${cy - r - 14}V${cy + r + 14}" stroke="var(--muted2)" stroke-width="1.4" stroke-dasharray="4 3"/><path d="M${cx - r} ${cy}A${r} 12 0 0 0 ${cx + r} ${cy}" fill="none" stroke="var(--k2)" stroke-width="2"/><path d="M${cx} ${cy - ry}A${rx} ${ry} 0 0 1 ${cx} ${cy + ry}" fill="none" stroke="var(--k3)" stroke-width="2.4"/>`
      + pointe(cx + rx * .87, cy - ry * .5, 1.75, 'var(--k3)', 9) + `<circle cx="${cx + rx * .87}" cy="${cy + ry * .5}" r="5.5" fill="var(--k3)"/>` + txt(cx + rx * .87 + 12, cy + ry * .5 + 9, 'satellite', { b: true, c: 'var(--k3)', a: 'start', s: 14, halo: true }) + txt(cx + r + 8, cy + 4, 'équateur', { b: true, c: 'var(--k2)', a: 'start', s: 14 }) + txt(cx - 14, cy - r - 6, 'N', { b: true, s: 14 }) + txt(cx - 14, cy + r + 16, 'S', { b: true, s: 14 }));
  }
  /* nuage de points aligné sur une droite passant par l'origine */
  function droite(o) {
    const r = repere({ x: o.x, y: o.y, px: o.px, py: o.py, px2: o.px / 2, py2: o.py / 2, xl: o.xl, yl: o.yl, H: 236, haut: 14 });
    let s = r.s + `<path d="M${r.X(0)} ${r.Y(0)}L${r.X(Math.min(o.x[1], o.y[1] / o.k))} ${r.Y(Math.min(o.y[1], o.k * o.x[1]))}" stroke="${COUL[1]}" stroke-width="2.4"/>`;
    o.pts.forEach(([x, y, n, dx = 9, dy = 14]) => { const X = r.X(x), Y = r.Y(y); s += `<path d="M${X - 4.5} ${Y - 4.5}l9 9m0 -9l-9 9" stroke="${COUL[2]}" stroke-width="2.2" stroke-linecap="round"/>` + (Math.abs(dy) > 20 ? `<path d="M${X + 3} ${Y - 5}L${X + dx + 2} ${Y + dy + 3}" stroke="var(--muted2)" stroke-width="1.2"/>` : '') + (n ? txt(X + dx, Y + dy, n, { b: true, s: 13, a: dx < 0 ? 'end' : 'start', halo: true }) : ''); });
    return svg(r.W, r.H, `Graphique ${o.yl} en fonction de ${o.xl} : points alignés sur une droite passant par l'origine`, s);
  }
  /* quatre points sur une ellipse : A et C aux extrémités du grand axe */
  function ellipsepts(o) {
    const W = 330, H = 214, cx = 165, cy = 107, a = 134, b = 82, c = Math.sqrt(a * a - b * b), xs = o.cote === 'g' ? cx - c : cx + c;
    let s = `<path d="M${cx - a} ${cy}H${cx + a}" stroke="var(--line)" stroke-width="1.4" stroke-dasharray="4 4"/><ellipse cx="${cx}" cy="${cy}" rx="${a}" ry="${b}" fill="none" stroke="var(--muted2)" stroke-width="1.8"/>` + pointe(cx + a * Math.cos(-2.2), cy + b * Math.sin(-2.2), 2.45, 'var(--ink)', 9) + `<circle cx="${xs}" cy="${cy}" r="11" fill="${SOLEIL}"/>` + txt(xs, cy + 28, 'S', { b: true, s: 15 });
    [[cx - a, cy, 'M₁', -17, 5], [cx, cy - b, 'M₂', 0, -10], [cx + a, cy, 'M₃', 17, 5], [cx, cy + b, 'M₄', 0, 20]].forEach(([x, y, n, dx, dy]) => s += `<circle cx="${x}" cy="${y}" r="5" fill="var(--ink)"/>` + txt(x + dx, y + dy, n, { b: true, s: 16 }));
    return svg(W, H, `Orbite elliptique avec quatre points M₁ à gauche, M₂ en haut, M₃ à droite et M₄ en bas ; le Soleil S est du côté du point ${o.cote === 'g' ? 'M₁' : 'M₃'}`, s);
  }
  /* longueurs remarquables d'une ellipse, numérotées ; n : [demi-grand axe, grand axe, Soleil-aphélie, demi-petit axe] */
  function axes(o) {
    const W = 330, H = 250, cx = 165, cy = 88, a = 140, b = 72, c = Math.sqrt(a * a - b * b), xs = cx - c, co = (x0, x1, y, n, k) => `<path d="M${x0 + 1} ${y}H${x1 - 1}" stroke="${k}" stroke-width="2.2"/>` + pointe(x0 + 7, y, Math.PI, k, 7) + pointe(x1 - 7, y, 0, k, 7) + `<circle cx="${(x0 + x1) / 2}" cy="${y}" r="10.5" fill="var(--card)" stroke="${k}" stroke-width="1.8"/>` + txt((x0 + x1) / 2, y + 5, n, { b: true, c: k, s: 14 });
    const y1 = cy + b + 18, y2 = y1 + 28, y3 = y2 + 28;
    let s = `<path d="M${cx - a} ${cy}V${y3 + 5}M${cx + a} ${cy}V${y3 + 5}M${cx} ${cy}V${y1 + 5}M${xs} ${cy}V${y2 + 5}" stroke="var(--muted2)" stroke-width="1" stroke-dasharray="3 3"/><path d="M${cx - a} ${cy}H${cx + a}" stroke="var(--line)" stroke-width="1.4" stroke-dasharray="4 4"/><ellipse cx="${cx}" cy="${cy}" rx="${a}" ry="${b}" fill="none" stroke="var(--muted2)" stroke-width="1.8"/>`;
    s += `<path d="M${cx} ${cy - 1}V${cy - b + 1}" stroke="var(--k2)" stroke-width="2.2"/>` + pointe(cx, cy - b + 7, -Math.PI / 2, 'var(--k2)', 7) + pointe(cx, cy - 7, Math.PI / 2, 'var(--k2)', 7) + `<circle cx="${cx}" cy="${cy - b / 2}" r="10.5" fill="var(--card)" stroke="var(--k2)" stroke-width="1.8"/>` + txt(cx, cy - b / 2 + 5, o.n[3], { b: true, c: 'var(--k2)', s: 14 });
    s += co(cx, cx + a, y1, o.n[0], 'var(--k2)') + co(xs, cx + a, y2, o.n[2], 'var(--k2)') + co(cx - a, cx + a, y3, o.n[1], 'var(--k2)') + `<circle cx="${xs}" cy="${cy}" r="10" fill="${SOLEIL}"/>` + txt(xs + 17, cy + 5, 'S', { b: true, s: 15 }) + `<circle cx="${cx}" cy="${cy}" r="3.5" fill="var(--ink)"/>` + txt(cx + 12, cy + 16, 'O', { b: true, s: 14 });
    return svg(W, H, `Ellipse de centre O. Longueur ${o.n[0]} : de O à l'extrémité droite. Longueur ${o.n[1]} : d'une extrémité à l'autre. Longueur ${o.n[2]} : de S à l'extrémité droite. Longueur ${o.n[3]} : de O au sommet haut`, s);
  }
  /* positions relevées à intervalles de temps égaux */
  function chrono(o) {
    const W = 160, H = 132, cx = 80, cy = 70, r = 48, rx = 66, ry = 38, el = o.mode === 'ellipse';
    const pas = { ok: [40, 40, 40, 40, 40, 40, 40], accel: [16, 23, 31, 40, 50, 61, 73], irreg: [22, 62, 22, 62, 22, 62, 22] }[o.mode];
    let t = 0, pts = el ? Array.from({ length: 9 }, (_, i) => [cx + rx * Math.cos(-i * .69), cy + ry * Math.sin(-i * .69)]) : [0, ...pas].map(p => { t += p; const u = -(t - 20) * Math.PI / 180; return [cx + r * Math.cos(u), cy + r * Math.sin(u)]; });
    const s = `<ellipse cx="${cx}" cy="${cy}" rx="${el ? rx : r}" ry="${el ? ry : r}" fill="none" stroke="var(--muted2)" stroke-width="1.4"/><circle cx="${el ? cx - 40 : cx}" cy="${cy}" r="9" fill="var(--d2)" stroke="var(--k2)" stroke-width="1.5"/>` + pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5" fill="var(--k3)"/>`).join('');
    return svg(W, H, { ok: 'Positions régulièrement espacées sur un cercle', accel: 'Positions de plus en plus écartées sur un cercle', irreg: 'Positions irrégulièrement espacées sur un cercle', ellipse: 'Positions espacées sur une ellipse' }[o.mode], s);
  }
  /* force exercée par la Terre sur un satellite en deux positions */
  function deuxforces(o) {
    const W = 160, H = 148, cx = 80, cy = 78, r = 50, l = 31;
    let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--muted2)" stroke-width="1.6"/>` + pointe(cx, cy + r, 0, 'var(--ink)', 7) + `<circle cx="${cx}" cy="${cy}" r="12" fill="var(--d2)" stroke="var(--k2)" stroke-width="1.5"/>` + txt(cx, cy + 5, 'T', { b: true, s: 13 });
    [[-.45, 'A'], [-2.75, 'B']].forEach(([t, n]) => { const x = cx + r * Math.cos(t), y = cy + r * Math.sin(t), u = [Math.cos(t), Math.sin(t)], d = { centre: [-u[0], -u[1]], ext: u, tan: [u[1], -u[0]], bas: [0, 1] }[o.mode], g = Math.sign(u[0]), ex = o.mode === 'ext';
      s += vecteur(x, y, d[0] * l * (ex ? .75 : 1), d[1] * l * (ex ? .75 : 1), 'var(--k3)', 'F', '', 14, ex ? [0, -1] : o.mode === 'tan' ? [g, 0] : o.mode === 'bas' ? [g, 0] : [0, 1.05]) + `<circle cx="${x}" cy="${y}" r="4.5" fill="var(--ink)"/>` + txt(x + g * (ex ? 2 : 11), y + (ex ? 18 : o.mode === 'tan' ? (g > 0 ? 14 : -5) : -5), n, { b: true, s: 14, halo: true }); });
    return svg(W, H, { centre: 'En A et en B, force dirigée vers le centre de la Terre', ext: "En A et en B, force dirigée vers l'extérieur", tan: 'En A et en B, force tangente à la trajectoire', bas: 'En A et en B, force dirigée vers le bas de la feuille' }[o.mode], s);
  }
  /* ---- ch. 7 ---- */
  const ind = (a, b, t = 14) => `${a}<tspan dy="4" font-size="${t - 4}">${b}</tspan>`;
  /* grandeur qui part de yi et tend vers yf ; ref : droite en pointillés [valeur, nom, indice] */
  function montee(o) {
    const r = repere({ ...o, haut: 16 }), f = t => o.yf + (o.yi - o.yf) * Math.exp(-t / o.tau);
    let s = r.s;
    if (o.ref) s += `<path d="M${r.gauche} ${r.Y(o.ref[0])}H${r.W - 12}" stroke="var(--k3)" stroke-width="2" stroke-dasharray="7 5"/>` + txt(r.gauche + 12, r.Y(o.ref[0]) - 8, ind(o.ref[1], o.ref[2], 15), { a: 'start', b: true, c: 'var(--k3)', s: 15, halo: true });
    s += r.courbe(f, 'var(--k2)');
    return svg(r.W, r.H, `${o.yl} en fonction de ${o.xl} : la courbe part de ${v(o.yi)} et atteint un palier à ${v(o.yf)}${o.ref ? ` ; droite en pointillés à ${v(o.ref[0])} (${o.ref[1]} ${o.ref[2]})` : ''}`, s);
  }
  /* quantités de matière de deux ions au cours du temps */
  function deuxn(o) {
    const r = repere({ ...o, xl: 't (min)', yl: 'n (mmol)', haut: 16 });
    let s = r.s;
    o.c.forEach(([n, a, z], i) => { const c = COUL[i * 2]; s += r.courbe(t => z + (a - z) * Math.exp(-t / o.tau), c) + txt(r.X(o.x[1] * .8), r.Y(z) + (z > o.c[1 - i][2] ? -9 : 19), n, { b: true, c, s: 15, halo: true }); });
    return svg(r.W, r.H, o.c.map(([n, a, z]) => `n(${n}) passe de ${v(a)} à ${v(z)} mmol`).join(' ; '), s);
  }
  /* allure de x(t), en petit */
  function minix(o) {
    const W = 160, H = 132, x0 = 22, x1 = 150, y0 = 112, yM = 44, h = y0 - yM, P = f => Array.from({ length: 81 }, (_, i) => { const u = i / 80; return `${i ? 'L' : 'M'}${(x0 + u * (x1 - x0 - 6)).toFixed(1)} ${(y0 - h * f(u)).toFixed(1)}`; }).join('');
    const e = u => 1 - Math.exp(-u * 6.5), f = { totale: e, limitee: u => .58 * e(u), droite: u => 1.18 * u * .8, baisse: u => 1 - .9 * e(u), depasse: u => 1.3 * e(u) }[o.mode];
    const s = `<path d="M${x0} ${yM}H${x1}" stroke="var(--k3)" stroke-width="1.8" stroke-dasharray="6 4"/>` + txt(x1, yM + (o.mode === 'depasse' ? 17 : -7), ind('x', 'max', 14), { a: 'end', b: true, c: 'var(--k3)', s: 14, halo: true })
      + `<path d="M${x0} 18V${y0}H${x1}" fill="none" stroke="var(--ink)" stroke-width="1.5"/>` + txt(x0 + 8, 24, 'x', { a: 'start', b: true, s: 14 }) + txt(x1, y0 + 16, 't', { a: 'end', b: true, s: 14 }) + `<path d="${P(f)}" fill="none" stroke="var(--k2)" stroke-width="2.8" stroke-linejoin="round"/>`;
    return svg(W, H, { totale: "L'avancement augmente puis atteint x max", limitee: "L'avancement augmente puis reste constant sous x max", droite: "L'avancement augmente sans palier", baisse: "L'avancement part de x max et diminue", depasse: "L'avancement augmente puis dépasse x max" }[o.mode], s);
  }
  const axeQ = (x0, x1, y) => `<path d="M${x0} ${y}H${x1}m-7 -4.5l7 4.5l-7 4.5" fill="none" stroke="var(--ink)" stroke-width="1.6"/>`;
  /* axe avec Qr,i, K et le sens de variation de Qr ; q : g (à gauche de K) ou d ; vers : 1 vers K, -1 à l'opposé */
  function axeq(o) {
    const W = 160, H = 108, y = 72, xK = o.q === 'g' ? 106 : 54, xQ = o.q === 'g' ? 54 : 106, sg = Math.sign(xK - xQ) * o.vers, xa = xQ + sg * 6, xb = xQ + sg * 38;
    const s = axeQ(8, 152, y) + `<path d="M${xK} ${y - 9}V${y + 9}" stroke="var(--k2)" stroke-width="2.6"/>` + txt(xK, y + 26, 'K', { b: true, c: 'var(--k2)', s: 15 }) + `<path d="M${xQ} ${y - 9}V${y + 9}" stroke="var(--k3)" stroke-width="2.6"/>` + txt(xQ, y + 26, ind('Q', 'r,i', 15), { b: true, c: 'var(--k3)', s: 15 })
      + `<path d="M${xa} ${y - 24}H${xb - sg * 7}" stroke="var(--k3)" stroke-width="3"/>` + pointe(xb - sg * 6, y - 24, sg > 0 ? 0 : Math.PI, 'var(--k3)', 9);
    return svg(W, H, `Axe : Qr,i ${o.q === 'g' ? 'à gauche' : 'à droite'} de K, flèche ${o.vers > 0 ? 'vers K' : "à l'opposé de K"}`, s);
  }
  /* axe avec K au centre et les Qr,i de plusieurs mélanges ; position relative entre -1 et 1 */
  function axem(o) {
    const W = 330, H = 104, y = 62, xK = 160, X = p => xK + p * 130;
    let s = axeQ(10, 312, y) + txt(316, y + 24, ind('Q', 'r,i', 15), { b: true, a: 'end', s: 15 }) + `<path d="M${xK} ${y - 9}V${y + 9}" stroke="var(--k2)" stroke-width="2.8"/>` + txt(xK, y + 28, 'K', { b: true, c: 'var(--k2)', s: 16 });
    o.pos.forEach(([n, p]) => s += `<circle cx="${X(p)}" cy="${y}" r="5.5" fill="var(--k3)"/><path d="M${X(p)} ${y - 8}V${y - 20}" stroke="var(--k3)" stroke-width="1.6"/>` + txt(X(p), y - 27, n, { b: true, c: 'var(--k3)', s: 16 }));
    return svg(W, H, `Axe des quotients de réaction initiaux : ${o.pos.map(([n, p]) => `${n} ${p < 0 ? 'à gauche de K' : p > 0 ? 'à droite de K' : 'sur K'}`).join(', ')}`, s);
  }
  const T = { montee, deuxn, minix, axeq, axem, allure, becher, ellipsepts, axes, chrono, deuxforces, distribution, titrage, ostwald, tampon, predominance, orbite, ellipse, aires, secteurs, deuxorbites, polaire, droite };
  return o => o ? T[o.type](o) : '';
})();
