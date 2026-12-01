// Outil de montage des séquences Nhood dans l'éditeur Genially (à charger après genially-lib.js).
// Travaille dans un double de la séquence 2 : capture les éléments modèles (NB.capture), puis
// construit les pages à partir d'une description (NB.page), réécrit les fenêtres (NB.note,
// NB.quizWin, NB.levWin) et relie les boutons (NB.wire).
(() => {
const NB = window.NB = window.NB || {}; const px = v => parseFloat(v) || 0; const wait = ms => new Promise(r => setTimeout(r, ms));
const TX = i => i.type === 'text' ? G.plain(i.data.Content) : ''; window.TX = window.TX || TX;
NB.base = NB.base || 'https://meujesse.github.io/demos/nhood/';
NB.pg = n => G.slides().find(s => s.data.Name === n);
NB.sel = async (s, ms) => { G.r.canvaStore.setSelectedSlide(s); G.r.canvaStore.selectItemsExclusively([]); await wait(ms || 1500); };
NB.typo = t => String(t).replace(/ ([?!;:»])/g, ' $1').replace(/« /g, '« ').replace(/'/g, '’');
NB.content = (c0, text, color) => { const doc = J(c0); const para0 = doc.content.find(x => x.type === 'paragraph') || { type: 'paragraph', attrs: {} }; let marks = null; (function w(x) { if (marks) return; if (x.type === 'text') { marks = x.marks || []; return; } (x.content || []).forEach(w); })(doc); marks = J(marks || []).filter(m => m.type !== 'fontSize'); if (color) { marks = marks.filter(m => m.type !== 'textColor'); marks.push({ type: 'textColor', attrs: { color } }); } doc.content = String(text).split('\n').map(t => ({ type: 'paragraph', attrs: J(para0.attrs || {}), content: t === '' ? [] : [{ type: 'text', text: t, marks: J(marks) }] })); return doc; };
NB.setText = (it, text, color) => U(() => { it.data.setContent(NB.content(it.data.Content, text, color)); if (it.data.setTextMessage) it.data.setTextMessage(text); else it.data.TextMessage = text; });
// mesures dans le DOM de la page affichée
NB.el = i => document.getElementById(i.data.Id);
NB.realH = i => { const el = NB.el(i); if (!el) return 0; const sc = el.getBoundingClientRect().width / px(i.data.Size.Width); const v = el.querySelector('.remirror-viewer'); if (!v) return 0; const r = document.createRange(); r.selectNodeContents(v); const rc = [...r.getClientRects()].filter(x => x.width > 0); if (!rc.length) return 0; return (Math.max(...rc.map(x => x.bottom)) - el.getBoundingClientRect().top) / sc; };
NB.natW = i => { const el = NB.el(i); if (!el) return 0; const v = el.querySelector('.remirror-viewer'); if (!v) return 0; const sc = el.getBoundingClientRect().width / px(i.data.Size.Width); const o = [v.style.whiteSpace, v.style.width]; v.style.whiteSpace = 'nowrap'; v.style.width = 'max-content'; let w = 0; v.querySelectorAll('p').forEach(p => { const r = document.createRange(); r.selectNodeContents(p); w = Math.max(w, r.getBoundingClientRect().width); }); v.style.whiteSpace = o[0]; v.style.width = o[1]; return w / sc; };
NB.lines = i => { const el = NB.el(i); if (!el) return []; const out = []; el.querySelectorAll('.remirror-viewer p').forEach(p => { const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); const words = []; let n; while ((n = w.nextNode())) { const re = /[^ \t\n\r]+/g; let m; while ((m = re.exec(n.data))) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const rc = [...r.getClientRects()].filter(x => x.width > 0); if (rc.length) words.push([m[0], Math.round(rc[rc.length - 1].top)]); } } const tops = [...new Set(words.map(x => x[1]))]; const last = Math.max(...tops); out.push({ lines: tops.length, last: words.filter(x => x[1] === last).map(x => x[0]) }); }); return out; };
// veuve : colle les deux derniers mots quand le dernier est seul sur sa ligne
NB.widow = async (it) => { for (let k = 0; k < 2; k++) { const L = NB.lines(it); const bad = L.some(l => l.lines > 1 && l.last.length === 1); if (!bad) return false; const t = TX(it).split('\n').map((p, n) => { const l = L[n]; if (!l || !(l.lines > 1 && l.last.length === 1)) return p; const i = p.lastIndexOf(' '); return i < 0 ? p : p.slice(0, i) + ' ' + p.slice(i + 1); }).join('\n'); NB.setText(it, t); await wait(500); } return true; };
// ---------- modèles
const snap = it => ({ type: it.type, data: J(it.data) });
const grp = (s, g) => ({ g: J(g.$treenode.snapshot), kids: H.kids(s, g).map(k => ({ type: k.type, snap: J(k.$treenode.snapshot) })) });
NB.capture = () => { const P = {}; const fin = NB.pg('S2 · Fin · Grégoire retient'), q = NB.pg('S2 · Réunion · Quelle question ?'), diag = NB.pg('S2 · Écran 3 · Le diagnostic'), lev = NB.pg('S2 · Écran 4 · Les leviers');
  const top = s => s.orderedItems.filter(i => !i.data.IdGroup);
  P.card = snap(top(fin).find(i => i.type === 'svg' && /^carte-c/.test(i.data.LayerTitle || '')));
  P.pill = snap(top(fin).find(i => i.data.LayerTitle === 'etiquette-nom'));
  P.nom = snap(top(fin).find(i => i.type === 'text' && /^nom-/.test(i.data.LayerTitle || '')));
  P.body = snap(top(fin).find(i => i.type === 'text' && !i.data.LayerTitle));
  P.logo = snap(top(fin).find(i => i.data.LayerTitle === 'logo-ss'));
  P.voile = snap(top(q).find(i => i.data.LayerTitle === 'voile'));
  const gq = top(q).filter(i => i.type === 'group');
  P.choice = grp(q, gq.find(g => !g.data.LayerTitle)); P.gris = grp(q, gq.find(g => /^gris/.test(g.data.LayerTitle || ''))); P.nav = grp(q, gq.find(g => /continuer/.test(g.data.LayerTitle || '')));
  const gf = top(fin).filter(i => i.type === 'group');
  P.green = grp(fin, gf.find(g => H.label(fin, g) === 'Terminer cette séquence')); P.carnetBtn = grp(fin, gf.find(g => H.label(fin, g) === 'Carnet de notes'));
  P.carnetClic = snap(H.by(diag, 'carnet-clic')); P.carnetFlotte = snap(H.by(diag, 'carnet-flotte'));
  P.pastille = {}; for (let n = 1; n <= 6; n++) P.pastille[n] = snap(H.by(diag, 'pastille-' + n)); P.vu = snap(H.by(diag, 'vu-1'));
  P.plus = {}; for (let n = 1; n <= 8; n++) P.plus[n] = snap(H.by(lev, 'plus-levier-' + n)); P.vuLev = snap(H.by(lev, 'vu-levier-1'));
  P.paper = snap(top(lev).find(i => i.type === 'text' && /^paperboard/.test(i.data.LayerTitle || '')));
  NB.P = P; try { localStorage.setItem('NB_PROTO', JSON.stringify(P)); } catch (e) {} return Object.keys(P); };
NB.restore = () => { try { NB.P = JSON.parse(localStorage.getItem('NB_PROTO')); } catch (e) {} return !!NB.P; };
NB.add = (s, p, over) => { const d = J(p.data); const id = G.nid(); d.Id = id; d.IdSlide = s.data.Id; d.IdGroup = null; d.interactivities = {}; d.ZIndex = String(Number(s.highestZIndex || 30) + 1); Object.assign(d, over || {}); U(() => s.addItem({ Id: id, type: p.type, data: d })); return s.orderedItems.find(i => i.data.Id === id); };
NB.addGroup = (s, pg, x, y, lt) => { const MAPKEY = { text: 'textsMap', svg: 'svgsMap', image: 'imagesMap' }; const ngid = uuid(); const z0 = Number(s.highestZIndex || 40); const gmap = {}; const ks = []; pg.kids.forEach((k, n) => { const nid = uuid(); const sn = J(k.snap); sn.data.Id = nid; sn.data.IdSlide = s.data.Id; sn.data.IdGroup = ngid; sn.data.ZIndex = String(z0 + 2 + n); sn.data.interactivities = {}; ks.push([MAPKEY[k.type], nid, sn]); gmap[nid] = true; }); const gs = J(pg.g); gs.data.Id = ngid; gs.data.IdSlide = s.data.Id; gs.data.ZIndex = String(z0 + 1); gs.data.Position = { PositionLeft: x + 'px', PositionTop: y + 'px' }; gs.data.interactivities = {}; gs.data.LayerTitle = lt || null; gs.groupedItemsMap = gmap; U(() => { ks.forEach(([key, id, sn]) => s[key].set(id, sn)); s.groupsMap.set(ngid, gs); }); return s.orderedItems.find(i => i.data.Id === ngid); };
NB.pos = (it, x, y, w, h) => U(() => { it.data.setPosition(x + 'px', y + 'px'); if (w) it.data.setSize(w + 'px', (h || px(it.data.Size.Height)) + 'px'); });
NB.anim = (it, eff, delay, dur) => U(() => { it.data.EffectIn = eff; it.data.DurationIn = dur || 'vel1'; it.data.DelayIn = String(Math.round(delay * 100) / 100); });
NB.animGroup = (s, g, eff, delay) => { NB.anim(g, eff, delay); H.kids(s, g).forEach(k => NB.anim(k, 'fade-in', delay)); };
// libellé d'un bouton + largeur ajustée au texte (à appeler quand la page est affichée)
NB.btnFit = (s, g, minW) => { const k = H.kids(s, g); const lab = k.find(i => i.type === 'text' && i.data.LayerTitle !== 'fleche'); const fl = k.find(i => i.data.LayerTitle === 'fleche'); const bg = k.find(i => i.type === 'svg' && i.data.LayerTitle !== 'INFO'); const nat = Math.ceil(NB.natW(lab)) + 8; if (!fl) return nat; const lx = px(lab.data.Position.PositionLeft); const w = Math.max(minW || 0, lx + nat + 30 + 30); U(() => { lab.data.setSize(nat + 'px', lab.data.Size.Height); fl.data.setPosition((lx + nat) + 'px', fl.data.Position.PositionTop); bg.data.setSize(w + 'px', bg.data.Size.Height); g.data.setSize(w + 'px', g.data.Size.Height); }); return w; };
NB.btnLabel = (s, g, label) => { const lab = H.kids(s, g).find(i => i.type === 'text' && i.data.LayerTitle !== 'fleche'); NB.setText(lab, label); };
// boutons de choix : même largeur pour tous, celle des bulles, élargie seulement si un libellé l'exige (640 au plus)
NB.fitChoices = (s, gs, minW) => { if (!gs.length) return 0; const labs = gs.map(g => H.kids(s, g).find(i => i.type === 'text')); const W = Math.min(640, Math.max(minW || 540, Math.ceil(Math.max(...labs.map(l => NB.natW(l)))) + 56 + 28)); gs.forEach((g, n) => { const bg = H.kids(s, g).find(i => i.type === 'svg' && i.data.LayerTitle !== 'INFO'); U(() => { bg.data.setSize(W + 'px', bg.data.Size.Height); labs[n].data.setSize((W - 72) + 'px', labs[n].data.Size.Height); g.data.setSize(W + 'px', g.data.Size.Height); }); }); return W; };
// ---------- bulles : création provisoire puis mise en place après mesure
NB.mkBulle = (s, o) => { const b = { o }; b.card = NB.add(s, NB.P.card, { LayerTitle: 'carte-' + o.id, Opacity: o.opacity || '1' }); NB.pos(b.card, o.x, 900, o.w, 67);
  if (o.tag) { b.pill = NB.add(s, NB.P.pill, { LayerTitle: 'etiquette-nom' }); b.nom = NB.add(s, NB.P.nom, { LayerTitle: 'nom-' + o.tag, Content: NB.content(NB.P.nom.data.Content, o.tag), TextMessage: o.tag }); NB.pos(b.nom, o.x + 35, 900, 500, 20); NB.pos(b.pill, o.x + 20, 900, 80, 28); }
  b.body = NB.add(s, NB.P.body, { LayerTitle: o.lt || null, Content: NB.content(NB.P.body.data.Content, o.text), TextMessage: o.text }); NB.pos(b.body, o.x + 28, 20, o.w - 56 - (o.padR || 0) - (o.padL || 0), 23); return b; };
NB.placeBulle = (b, y, delay, eff) => { const o = b.o; const hb = Math.max(23, Math.round(NB.realH(b.body) / 23) * 23); const ch = Math.max(o.minH || 0, hb + 44); NB.pos(b.card, o.x, y, o.w, ch); NB.pos(b.body, o.x + 28 + (o.padL || 0), y + 22 + Math.round((ch - hb - 44) / 2), o.w - 56 - (o.padR || 0) - (o.padL || 0), hb);
  if (b.nom) { const nw = Math.ceil(NB.natW(b.nom)) + 6; NB.pos(b.nom, o.x + 35, y - 29, nw, 20); NB.pos(b.pill, o.x + 20, y - 32, nw + 30, 28); }
  [b.card, b.pill, b.nom, b.body].filter(Boolean).forEach(i => NB.anim(i, eff || 'fade-in-top', delay)); b.y = y; b.h = ch; b.bas = y + ch; return b; };
NB.voile = s => { const v = NB.add(s, NB.P.voile, {}); U(() => { v.data.setZIndex('2'); }); return v; };
NB.carnet = (s, popId, delay) => { const clic = NB.add(s, NB.P.carnetClic, {}); const fl = NB.add(s, NB.P.carnetFlotte, {}); const g = NB.addGroup(s, NB.P.carnetBtn, 962, 565, 'carnet-bouton'); NB.anim(fl, 'swirl-in-fwd', delay, 'vel2'); NB.animGroup(s, g, 'bounce-in-fwd', delay); U(() => { fl.data.setZIndex(String(Number(s.highestZIndex) + 1)); clic.data.setZIndex(String(Number(s.highestZIndex) + 2)); }); if (popId) { H.pop(clic, popId); H.pop(g, popId); } return { clic, fl, g }; };
NB.wires = NB.wires || []; NB.ids = NB.ids || {};
// ---------- page générique : bulles en colonne à gauche, question, choix, bouton de suite, carnet
NB.page = async (sp, order, tags) => { const s = H.dup(NB.pg('_vide').data.Id, sp.name, order); NB.ids[sp.k] = s.data.Id; await NB.sel(s, 1600);
  if (sp.img) { const ok = await H.setBg(s, NB.base + sp.img + '.jpg'); if (!ok) console.warn('fond non posé', sp.k); }
  if (sp.voile) NB.voile(s);
  const x = sp.x || 32, w = sp.w || 576; const bs = (sp.b || []).map(([t, text], n) => NB.mkBulle(s, { id: 'b' + (n + 1), x, w, tag: t ? (tags[t] || t) : '', text: NB.typo(text), lt: n ? 'texte-' + (n + 1) : null }));
  if (sp.ask) bs.push(NB.mkBulle(s, { id: 'x', x, w, tag: '', text: NB.typo(sp.ask), lt: 'texte-x', ask: true }));
  const ch = (sp.choices || []).map(([label]) => { const g = NB.addGroup(s, NB.P.choice, x, 900); NB.btnLabel(s, g, NB.typo(label)); return g; });
  let nx = null; if (sp.next) { nx = NB.addGroup(s, NB.P.nav, x + 28, 900); NB.btnLabel(s, nx, NB.typo(sp.next[0])); }
  await wait(1300); for (const b of bs) await NB.widow(b.body);
  let y = sp.y0 || 26, d = 0.3; bs.forEach((b, n) => { y += b.o.tag ? 32 : 0; NB.placeBulle(b, y, d); y = b.bas + (bs[n + 1] && bs[n + 1].o.tag ? 15 : 14); d += b.o.ask ? 0.5 : 0.9 + Math.min(1.2, b.o.text.length / 160); });
  const warn = []; NB.fitChoices(s, ch, w); ch.forEach((g, n) => { const lab = H.kids(s, g).find(i => i.type === 'text'); if (NB.natW(lab) > px(lab.data.Size.Width) + 2) warn.push('choix trop long : ' + TX(lab)); NB.pos(g, x, y + n * 62); NB.animGroup(s, g, 'fade-in-bottom', d + n * 0.45); NB.wires.push([s.data.Id, g.data.Id, sp.choices[n][1]]); });
  if (ch.length) { y += ch.length * 62; d += ch.length * 0.45; }
  if (nx) { NB.btnFit(s, nx, 200); NB.pos(nx, x + 28, y + 8); NB.animGroup(s, nx, 'fade-in-bottom', d); NB.wires.push([s.data.Id, nx.data.Id, sp.next[1]]); y += 60; }
  if (y > 585) warn.push('bas de page à ' + y);
  if (sp.note) { NB.carnet(s, NB.notes && NB.notes[sp.note], d + 0.3); NB.noteAt = NB.noteAt || {}; NB.noteAt[sp.k] = sp.note; }
  H.fast(s); return { id: s.data.Id, y, warn }; };
NB.wire = () => { const miss = []; NB.wires.forEach(([sid, iid, to]) => { const s = G.all().find(x => x.data.Id === sid); const it = s && s.orderedItems.find(i => i.data.Id === iid); const tid = NB.ids[to]; if (!it || !tid) { miss.push(to); return; } H.go(it, tid); }); return miss; };
// ---------- fenêtres
NB.winOf = (re) => G.popups().filter(p => p.orderedItems.some(i => re.test(i.data.LayerTitle || '') || re.test(TX(i))));
// copie le contenu d'une fenêtre modèle dans une autre fenêtre (qui garde son identité)
NB.convert = (dst, src) => { const sn = J(src.$treenode.snapshot); const MAPS = ['arrowsMap', 'baseWidgetsMap', 'containerBoxesMap', 'chartsMap', 'areasMap', 'imagesMap', 'textsMap', 'svgsMap', 'richContentsMap', 'pinsMap', 'groupsMap', 'widgetsAudioMap', 'widgetsVideoMap', 'activitiesMap']; const idMap = {}; idMap[src.data.Id] = dst.data.Id; MAPS.forEach(m => Object.keys(sn[m] || {}).forEach(k => { idMap[k] = uuid(); }));
  const walk = (o) => { if (Array.isArray(o)) return o.map(walk); if (o && typeof o === 'object') { const r = {}; Object.keys(o).forEach(k => { r[idMap[k] || k] = (k === 'refId') ? G.nid() : walk(o[k]); }); return r; } if (typeof o === 'string' && idMap[o]) return idMap[o]; return o; };
  const pend = []; const out = {}; MAPS.forEach(m => { const s2 = sn[m] || {}; const d2 = {}; Object.keys(s2).forEach(k => { const item = walk(s2[k]); if (item && item.data && item.data.interactivities) { const inter = {}; Object.keys(item.data.interactivities).forEach(ev => { const a = ia.get(s2[k].data.interactivities[ev]); if (a) pend.push([idMap[k], ev, walk(J(a))]); }); item.data.interactivities = inter; } d2[idMap[k]] = item; }); out[m] = d2; });
  [...dst.orderedItems].forEach(it => { try { U(() => dst.removeItem(it)); } catch (e) {} });
  U(() => { MAPS.forEach(m => Object.keys(out[m]).forEach(k => dst[m].set(k, out[m][k]))); dst.data.BackgroundColor = sn.data.BackgroundColor; });
  // les actions se créent et se branchent dans le même geste, sinon Genially les purge
  pend.forEach(([iid, ev, spec]) => { const it = dst.orderedItems.find(i => i.data.Id === iid); if (it) { delete spec.refId; H.act(it, ev, spec); } }); return dst.orderedItems.length; };
NB.note = async (pop, o) => { await NB.sel(pop, 1500); const by = lt => H.by(pop, lt); const ti = by('carnet-titre'), p1 = by('carnet-para-1'), p2 = by('carnet-para-2'), so = by('carnet-souligne'), lo = by('marqueur-loupe'); const rc = pop.orderedItems.find(i => i.type === 'rich-content' && /carnet\.html/.test(i.data.Source || ''));
  NB.setText(ti, NB.typo(o.titre)); NB.setText(p1, NB.typo(o.p1)); NB.setText(p2, NB.typo(o.p2)); U(() => { ti.data.setSize('800px', ti.data.Size.Height); });
  U(() => { rc.data.Source = rc.data.Source.replace(/onglet=NOTE\+\d+\+%2F\+\d+/, 'onglet=NOTE+' + o.n + '+%2F+' + o.total).replace(/([?&])s=\d+/, '$1s=' + o.seq); if (rc.data.originalUrl) rc.data.originalUrl = rc.data.originalUrl.replace(/onglet=NOTE\+\d+\+%2F\+\d+/, 'onglet=NOTE+' + o.n + '+%2F+' + o.total).replace(/([?&])s=\d+/, '$1s=' + o.seq); });
  await wait(1200); const tw = Math.ceil(NB.natW(ti)) + 4; U(() => { ti.data.setSize(tw + 'px', ti.data.Size.Height); so.data.setSize((tw - 4) + 'px', so.data.Size.Height); lo.data.setPosition((230 + tw + 10) + 'px', lo.data.Position.PositionTop); });
  const l1 = Math.max(1, Math.round(NB.realH(p1) / 38)), l2 = Math.max(1, Math.round(NB.realH(p2) / 38)); U(() => { p1.data.setSize(p1.data.Size.Width, (l1 * 38) + 'px'); p2.data.setPosition(p2.data.Position.PositionLeft, (170 + l1 * 38) + 'px'); p2.data.setSize(p2.data.Size.Width, (l2 * 38) + 'px'); });
  H.tip(lo, NB.typo(o.loupe)); return { tw, l1, l2, lignes: l1 + l2 }; };
NB.quizWin = async (pop, o) => { await NB.sel(pop, 1400); const f = re => pop.orderedItems.find(i => re.test(i.data.LayerTitle || '')); const nom = pop.orderedItems.find(i => i.type === 'text' && /nom-/.test(i.data.LayerTitle || '')); const pill = pop.orderedItems.find(i => i.type === 'svg' && /etiquette-nom/.test(i.data.LayerTitle || '')); const card = pop.orderedItems.find(i => i.type === 'svg' && /-carte-/.test(i.data.LayerTitle || '')); const body = pop.orderedItems.find(i => i.type === 'text' && /^fenetre/.test(i.data.LayerTitle || '') && !/nom-/.test(i.data.LayerTitle || '')); const act = pop.orderedItems.find(i => i.type === 'activity');
  NB.setText(nom, o.tag); NB.setText(body, NB.typo(o.texte)); NB.setText(f(/^retour-ok-texte/), NB.typo(o.ok)); NB.setText(f(/^retour-ko-texte/), NB.typo(o.ko)); const cl = pop.orderedItems.find(i => i.type === 'text' && i.data.LayerTitle === 'fermer-fenetre'); if (o.close) NB.setText(cl, o.close);
  U(() => { act.data.Question = NB.typo(o.q); act.data.Answers = o.a.map(([t, ok]) => ({ Id: uuid(), Text: NB.typo(t), IsCorrect: !!ok })); nom.data.setSize('700px', nom.data.Size.Height); });
  await wait(1100); const nw = Math.ceil(NB.natW(nom)) + 6; U(() => { nom.data.setSize(nw + 'px', nom.data.Size.Height); pill.data.setSize((nw + 30) + 'px', pill.data.Size.Height); });
  const hb = Math.max(23, Math.round(NB.realH(body) / 23) * 23); U(() => { body.data.setSize(body.data.Size.Width, hb + 'px'); card.data.setSize(card.data.Size.Width, (hb + 44) + 'px'); });
  return { nw, hb }; };
NB.levWin = async (pop, o) => { await NB.sel(pop, 1300); const top = pop.orderedItems.filter(i => !i.data.IdGroup); const tx = top.filter(i => i.type === 'text' && i.data.LayerTitle === 'levier-texte').sort((a, b) => H.Y(a) - H.Y(b)); const cards = top.filter(i => i.type === 'svg' && i.data.LayerTitle === 'levier-carte').sort((a, b) => H.Y(a) - H.Y(b)); const noms = top.filter(i => i.type === 'text' && /^nom-/.test(i.data.LayerTitle || '')).sort((a, b) => H.Y(a) - H.Y(b)); const pills = top.filter(i => i.type === 'svg' && i.data.LayerTitle === 'etiquette-nom').sort((a, b) => H.Y(a) - H.Y(b));
  NB.setText(noms[0], o.tag); if (o.tag2) NB.setText(noms[1], o.tag2); if (o.tag3) NB.setText(noms[2], o.tag3); NB.setText(tx[0], NB.typo(o.titre)); NB.setText(tx[1], NB.typo(o.pourquoi)); NB.setText(tx[2], NB.typo(o.pratique)); const cl = pop.orderedItems.find(i => i.type === 'text' && i.data.LayerTitle === 'fermer-fenetre'); if (o.close) NB.setText(cl, o.close);
  U(() => noms.forEach(n => n.data.setSize('900px', n.data.Size.Height))); await wait(1000); for (const t of tx) await NB.widow(t);
  let y = 62; const hs = []; for (let k = 0; k < 3; k++) { const lh = k === 0 ? 28 : 23; const h = Math.max(lh, Math.round(NB.realH(tx[k]) / lh) * lh); hs.push(h); const nw = Math.ceil(NB.natW(noms[k])) + 6; U(() => { pills[k].data.setPosition('52px', (y - 32) + 'px'); pills[k].data.setSize((nw + 30) + 'px', '28px'); noms[k].data.setPosition('67px', (y - 29) + 'px'); noms[k].data.setSize(nw + 'px', '20px'); cards[k].data.setPosition('32px', y + 'px'); cards[k].data.setSize(cards[k].data.Size.Width, (h + 44) + 'px'); tx[k].data.setPosition('60px', (y + 22) + 'px'); tx[k].data.setSize(tx[k].data.Size.Width, h + 'px'); }); y += h + 44 + 50; }
  return hs; };
NB.popReveal = (it, revealIds, popId) => H.act(it, 'click', { type: 'parallel', interactivityActions: [H.reveal(revealIds), { refId: G.nid(), type: 'slidePopup', targetSlideId: popId }] });

// ---------- pages spéciales
// image posée (vignette) : dépôt du fichier puis mise en place
NB.img = async (s, url, x, y, w, h, lt) => { const blob = H.bgCache[url] || (H.bgCache[url] = await (await fetch(url)).blob()); const neo = await H.drop(s, new File([blob], url.split('/').pop(), { type: blob.type || 'image/png' })); if (!neo) return null; U(() => { neo.data.setPosition(x + 'px', y + 'px'); neo.data.setSize(w + 'px', h + 'px'); neo.data.LayerTitle = lt || 'vignette'; neo.data.EffectIn = 'none'; neo.data.setZIndex(String(Number(s.highestZIndex || 40) + 1)); }); return neo; };
// pastille numérotée qui ouvre une fenêtre et laisse une coche ; la dernière révèle aussi le bouton de suite
NB.pastille = (s, n, x, y, popId, extraReveal, delay, small) => { const P = small ? NB.P.plus[n] : NB.P.pastille[n]; const sz = small ? 34 : 54; const pa = NB.add(s, P, { LayerTitle: (small ? 'plus-levier-' : 'pastille-') + n, Name: 'pastille-' + n }); const vu = NB.add(s, small ? NB.P.vuLev : NB.P.vu, { LayerTitle: (small ? 'vu-levier-' : 'vu-') + n, Name: 'vu-' + n }); U(() => { pa.data.setPosition(x + 'px', y + 'px'); vu.data.setPosition(x + 'px', y + 'px'); pa.data.setSize(sz + 'px', sz + 'px'); vu.data.setSize(sz + 'px', sz + 'px'); }); NB.anim(pa, small ? 'fade-in' : 'bounce-in-fwd', delay); NB.anim(vu, 'fade-in', 0); NB.popReveal(pa, [vu.data.Id].concat(extraReveal || []), popId); H.pop(vu, popId); return { pa, vu }; };
// grille de cartes (une personne par ligne) : vignette, étiquette, texte, pastille numérotée
NB.grille = async (sp, order, tags) => { const s = H.dup(NB.pg('_vide').data.Id, sp.name, order); NB.ids[sp.k] = s.data.Id; await NB.sel(s, 1600); if (sp.img) await H.setBg(s, NB.base + sp.img + '.jpg'); NB.voile(s);
  const lx = 32, lw = 400; const bs = (sp.b || []).map(([t, text], n) => NB.mkBulle(s, { id: 'b' + (n + 1), x: lx, w: lw, tag: t ? (tags[t] || t) : '', text: NB.typo(text), lt: n ? 'texte-' + (n + 1) : null }));
  const rx = sp.rx || 470, rw = sp.rw || 698; const rows = sp.cards.map((c, n) => NB.mkBulle(s, { id: 'r' + (n + 1), x: rx, w: rw, tag: c.nom, text: NB.typo(c.q || c.t || ''), lt: 'ligne-' + (n + 1), padL: 84, padR: 64, minH: 90 }));
  const nx = NB.addGroup(s, NB.P.nav, lx + 28, 900, 'continuer-grille'); NB.btnLabel(s, nx, NB.typo(sp.next[0]));
  await wait(1400); for (const b of bs.concat(rows)) await NB.widow(b.body);
  let y = 26, d = 0.3; bs.forEach((b, n) => { y += b.o.tag ? 32 : 0; NB.placeBulle(b, y, d); y = b.bas + 14; d += 0.9; });
  NB.btnFit(s, nx, 200); NB.pos(nx, lx + 28, y + 8); NB.animGroup(s, nx, 'fade-in-bottom', 0); NB.wires.push([s.data.Id, nx.data.Id, sp.next[1]]);
  let ry = sp.ry || 58; const pitch = sp.pitch || 132; const warn = [];
  for (let n = 0; n < rows.length; n++) { const b = rows[n], c = sp.cards[n]; NB.placeBulle(b, ry, 0.5 + n * 0.25, 'fade-in'); const last = n === rows.length - 1; NB.pastille(s, n + 1, rx + rw - 68, ry + Math.round((b.h - 54) / 2), NB.wins[c.win], last ? [nx.data.Id] : [], 0.9 + n * 0.25);
    if (c.img) { const im = await NB.img(s, NB.base + c.img + '-rond.png', rx + 16, ry + Math.round((b.h - 68) / 2), 68, 68, 'vignette-' + (n + 1)); if (!im) warn.push('vignette ' + c.img); else NB.anim(im, 'fade-in', 0.5 + n * 0.25); }
    ry = b.bas + (pitch - b.h > 40 ? pitch - b.h : 42); }
  if (ry - 42 > 660) warn.push('lignes trop basses ' + ry); H.fast(s); return { id: s.data.Id, warn }; };
// page des leviers : liste numérotée sur un tableau, chaque numéro ouvre sa fenêtre
NB.leviers = async (sp, order, tags) => { const s = H.dup(NB.pg('_vide').data.Id, sp.name, order); NB.ids[sp.k] = s.data.Id; await NB.sel(s, 1600); if (sp.img) await H.setBg(s, NB.base + sp.img + '.jpg');
  const bs = sp.b.map(([tg, text], n) => NB.mkBulle(s, { id: 'b' + (n + 1), x: sp.ix || 16, w: sp.iw || 226, tag: tg ? (tags[tg] || tg) : '', text: NB.typo(text), lt: n ? 'texte-' + (n + 1) : null })); const nx = NB.addGroup(s, NB.P.nav, 16, 900, 'continuer-leviers'); NB.btnLabel(s, nx, NB.typo(sp.next[0]));
  const bx = sp.bx || 276, by = sp.by || 93, pitch = sp.pitch || 58; const rows = sp.leviers.map((l, n) => { const t = NB.add(s, NB.P.paper, { LayerTitle: 'paperboard-levier-' + (n + 1), Content: NB.content(NB.P.paper.data.Content, NB.typo(l[0])), TextMessage: NB.typo(l[0]) }); NB.pos(t, bx + 42, by + 1 + n * pitch, sp.tw || 380, 30); NB.anim(t, 'fade-in', 0.5 + n * 0.2); return t; });
  await wait(1300); let iy = sp.iy || 26; for (const b of bs) { await NB.widow(b.body); iy += b.o.tag ? 32 : 0; NB.placeBulle(b, iy, 0.3); iy = b.bas + 14; } NB.btnFit(s, nx, 200); NB.pos(nx, 16, 533); NB.animGroup(s, nx, 'fade-in-bottom', 0); NB.wires.push([s.data.Id, nx.data.Id, sp.next[1]]);
  const warn = []; rows.forEach((t, n) => { if (NB.natW(t) > px(t.data.Size.Width)) warn.push('levier trop long : ' + TX(t)); const last = n === rows.length - 1; NB.pastille(s, n + 1, bx, by + n * pitch, NB.wins['l' + (n + 1)], last ? [nx.data.Id] : [], 0.6 + n * 0.2, true); });
  if (sp.note) NB.carnet(s, NB.notes[sp.note], 0.4); H.fast(s); return { id: s.data.Id, warn }; };
// page de fin : réplique, notification (suspense), réaction, résumé, deux boutons
NB.fin = async (sp, order, tags) => { const s = H.dup(NB.pg('_vide').data.Id, sp.name, order); NB.ids[sp.k] = s.data.Id; await NB.sel(s, 1600); if (sp.img) await H.setBg(s, NB.base + sp.img + '.jpg');
  const x = sp.x || 32, w = sp.w || 540; const b1 = NB.mkBulle(s, { id: 'b1', x, w, tag: tags[sp.b[0][0]] || sp.b[0][0], text: NB.typo(sp.b[0][1]) });
  const toast = NB.mkBulle(s, { id: 'suite', x: sp.tx || x, w: sp.tw || w, tag: '', text: NB.typo(sp.toast[1]), lt: 'suite-texte' }); const tt = NB.add(s, NB.P.nom, { LayerTitle: 'nom-suite', Content: NB.content(NB.P.nom.data.Content, sp.toast[0], 'rgb(0, 153, 68)'), TextMessage: sp.toast[0] });
  const b2 = NB.mkBulle(s, { id: 'suite2', x, w, tag: tags[sp.suite[0]] || sp.suite[0], text: NB.typo(sp.suite[1]), lt: 'suite2-texte' }); const rs = NB.mkBulle(s, { id: 'resume', x, w, tag: '', text: NB.typo(sp.resume), lt: 'texte-resume' });
  const g1 = NB.addGroup(s, NB.P.nav, x, 900); NB.btnLabel(s, g1, NB.typo(sp.revoir[0])); const g2 = NB.addGroup(s, NB.P.green, x, 900); NB.btnLabel(s, g2, 'Terminer cette séquence');
  await wait(1400); for (const b of [b1, toast, b2, rs]) await NB.widow(b.body);
  let y = 58; NB.placeBulle(b1, y, 0.3); y = b1.bas + 14;
  // la notification : carte un peu plus haute, l'étiquette verte est écrite dedans
  toast.o.minH = 0; NB.placeBulle(toast, y, 1.5, 'bounce-in-fwd'); const th = toast.h + 22; NB.pos(toast.card, toast.o.x, y, toast.o.w, th); NB.pos(toast.body, toast.o.x + 28, y + 42, toast.o.w - 56, th - 64); NB.pos(tt, toast.o.x + 28, y + 16, toast.o.w - 56, 20); NB.anim(tt, 'bounce-in-fwd', 1.5); U(() => { tt.data.setZIndex(String(Number(s.highestZIndex) + 1)); }); y += th + 15;
  y += 32; NB.placeBulle(b2, y, 2.4); y = b2.bas + 14; NB.placeBulle(rs, y, 3.4); y = rs.bas + 18;
  const w1 = NB.btnFit(s, g1, 200); NB.btnFit(s, g2, 200); NB.pos(g1, x, y); NB.pos(g2, x + w1 + 16, y); NB.animGroup(s, g1, 'fade-in-bottom', 4.2); NB.animGroup(s, g2, 'fade-in-bottom', 4.6); NB.wires.push([s.data.Id, g1.data.Id, sp.revoir[1]]); NB.wires.push([s.data.Id, g2.data.Id, '_badge']);
  H.fast(s); return { id: s.data.Id, y: y + 52, warn: y + 52 > 585 ? ['boutons trop bas ' + (y + 52)] : [] }; };
NB.badge = (seq, o) => { const s = G.slides().find(x => /^Fin de séquence/.test(x.data.Name)); U(() => { s.data.Name = 'Fin de séquence ' + seq; }); NB.ids._badge = s.data.Id; const tx = s.orderedItems.filter(i => i.type === 'text' && !i.data.IdGroup); const f = re => tx.find(i => re.test(TX(i)));
  NB.setText(f(/TERMINÉE/), 'SÉQUENCE ' + seq + ' TERMINÉE'); NB.setText(f(/^Bravo/), 'Bravo, ton ' + o.ordinal + ' badge\nest à toi !'); NB.setText(f(/ comme /), NB.typo(o.texte)); NB.setText(f(/TA COLLECTION/), 'TA COLLECTION · ' + seq + ' / 8');
  s.orderedItems.filter(i => i.type === 'rich-content' && /nhooders\.html/.test(i.data.Source || '')).forEach(rc => U(() => { rc.data.Source = rc.data.Source.replace(/([?&])n=\d+/, '$1n=' + seq).replace(/([?&])v=\d+/, '$1v=7'); if (rc.data.originalUrl) rc.data.originalUrl = rc.data.originalUrl.replace(/([?&])n=\d+/, '$1n=' + seq).replace(/([?&])v=\d+/, '$1v=7'); if (/^badge-/.test(rc.data.LayerTitle || '')) rc.data.LayerTitle = 'badge-' + o.lettre.toLowerCase(); })); return s.data.Id; };
NB.accueil = (seq, titre, sous) => { const s = NB.pg('Accueil'); const tx = s.orderedItems.filter(i => i.type === 'text' && !i.data.IdGroup).sort((a, b) => H.Y(a) - H.Y(b)); NB.setText(tx[0], 'Parcours diversité, égalité des chances et inclusion · Séquence ' + seq); NB.setText(tx[1], NB.typo(titre)); NB.setText(tx[2], NB.typo(sous)); return tx.length; };

// page « critères » : copie de la page à cocher (quiz à réponses multiples), deux vignettes à droite de la consigne
NB.crit = async (sp, order) => { const src = NB.pg(NB.critModel || 'S2 · Écran 5 · Ton top 3'); const s = H.dup(src.data.Id, sp.name, order); NB.ids[sp.k] = s.data.Id; await NB.sel(s, 1600); if (sp.img) await H.setBg(s, NB.base + sp.img + '.jpg'); const v = H.by(s, 'voile'); const f = H.by(s, 'fond'); U(() => { if (f) f.data.setZIndex('1'); if (v) v.data.setZIndex('2'); });
  const top = s.orderedItems.filter(i => !i.data.IdGroup); const body = top.find(i => i.type === 'text' && !i.data.LayerTitle); const act = top.find(i => i.type === 'activity'); const okT = H.by(s, 'top3-ok-texte'); const g = top.find(i => i.type === 'group');
  NB.setText(body, NB.typo(sp.texte)); NB.setText(okT, NB.typo(sp.ok)); U(() => { act.data.Question = NB.typo(sp.q); act.data.Answers = sp.a.map(a => ({ Id: uuid(), Text: NB.typo(a), IsCorrect: true })); }); NB.btnLabel(s, g, NB.typo(sp.next[0])); await wait(1200); await NB.widow(body); NB.btnFit(s, g, 200); H.go(g, NB.ids[sp.next[1]] || s.data.Id); NB.wires.push([s.data.Id, g.data.Id, sp.next[1]]);
  const warn = []; for (let n = 0; n < (sp.vig || []).length; n++) { const im = await NB.img(s, NB.base + sp.vig[n] + '.png', 760 + n * 76, 41, 68, 68, 'vignette-' + (n + 1)); if (!im) warn.push('vignette ' + sp.vig[n]); }
  H.fast(s); return { id: s.data.Id, warn }; };
// tableau de bord d'un binôme : niveaux par compétence (points), ce que le groupe a, ce qui lui manque, réaction d'un personnage
NB.dash = async (sp, order, tags) => { const s = H.dup(NB.pg('_vide').data.Id, sp.name, order); NB.ids[sp.k] = s.data.Id; await NB.sel(s, 1600); if (sp.img) await H.setBg(s, NB.base + sp.img + '.jpg'); NB.voile(s);
  const lx = 32, lw = 520, rx = 580, rw = 588; const ti = NB.mkBulle(s, { id: 'titre', x: lx, w: lw, tag: sp.tag, text: sp.titre, padL: 150, minH: 90 });
  const ax = NB.add(s, NB.P.card, { LayerTitle: 'carte-axes' }); const rows = sp.axes.map(([lab, v], n) => { const a = NB.add(s, NB.P.body, { LayerTitle: 'axe-' + (n + 1), Content: NB.content(NB.P.body.data.Content, lab), TextMessage: lab }); const pts = '●'.repeat(v) + '○'.repeat(3 - v); const b = NB.add(s, NB.P.body, { LayerTitle: 'points-' + (n + 1), Content: NB.content(NB.P.body.data.Content, pts, 'rgb(0, 153, 68)'), TextMessage: pts }); return [a, b]; });
  const cap = NB.add(s, NB.P.nom, { LayerTitle: 'nom-legende', Content: NB.content(NB.P.nom.data.Content, sp.legende), TextMessage: sp.legende });
  const rb = sp.droite.map(([tg, text], n) => NB.mkBulle(s, { id: 'd' + (n + 1), x: rx, w: rw, tag: tags[tg] || tg, text: NB.typo(text), lt: 'texte-d' + (n + 1) })); const nx = NB.addGroup(s, NB.P.choice, rx, 900); NB.btnLabel(s, nx, NB.typo(sp.next[0]));
  await wait(1400); for (const b of rb) await NB.widow(b.body);
  NB.placeBulle(ti, 58, 0.3); const ay = ti.bas + 14; NB.pos(ax, lx, ay, lw, sp.axes.length * 40 + 36); NB.anim(ax, 'fade-in-top', 0.6); rows.forEach(([a, b], n) => { NB.pos(a, lx + 28, ay + 22 + n * 40, 300, 23); NB.pos(b, lx + 360, ay + 20 + n * 40, 130, 23); NB.anim(a, 'fade-in', 0.7 + n * 0.12); NB.anim(b, 'fade-in', 0.9 + n * 0.12); }); NB.pos(cap, lx + 6, ay + sp.axes.length * 40 + 46, lw, 20); NB.anim(cap, 'fade-in', 1.6);
  let y = 26, d = 1.8; rb.forEach(b => { y += 32; NB.placeBulle(b, y, d); y = b.bas + 15; d += 1.0; }); NB.fitChoices(s, [nx], 300); NB.pos(nx, rx, y + 4); NB.animGroup(s, nx, 'fade-in-bottom', d); NB.wires.push([s.data.Id, nx.data.Id, sp.next[1]]);
  const warn = []; for (let n = 0; n < (sp.vig || []).length; n++) { const im = await NB.img(s, NB.base + sp.vig[n] + '.png', lx + 16 + n * 64, 58 + Math.round((ti.h - 60) / 2), 60, 60, 'vignette-' + (n + 1)); if (!im) warn.push('vignette ' + sp.vig[n]); else NB.anim(im, 'fade-in', 0.3); }
  if (sp.note) NB.carnet(s, NB.notes[sp.note], d + 0.4); if (y + 60 > 560) warn.push('colonne droite basse ' + y); H.fast(s); return { id: s.data.Id, warn }; };

// passe « veuves » sur tout le module : colle les deux derniers mots quand le dernier (ponctuation comprise) est seul sur sa ligne
NB.widowAll = async (filter) => { const out = []; for (const s of G.all()) { if (filter && !filter(s)) continue; const txs = s.orderedItems.filter(i => i.type === 'text' && !i.data.IdGroup && TX(i).length > 20 && !/^nom|etiquette|paperboard|carnet-titre|fermer|points-|axe-/.test(i.data.LayerTitle || '')); if (!txs.length) continue; await NB.sel(s, 1200); for (const t of txs) { if (await NB.widow(t)) out.push((s.data.Name || 'fenêtre ' + s.data.Id.slice(0, 6)) + ' : …' + TX(t).slice(-28)); } } return out; };
return 'NB prêt';
})()
