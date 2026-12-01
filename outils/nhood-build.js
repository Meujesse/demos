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
NB.lines = i => { const el = NB.el(i); if (!el) return []; const out = []; el.querySelectorAll('.remirror-viewer p').forEach(p => { const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); const words = []; let n; while ((n = w.nextNode())) { const re = /\S+/g; let m; while ((m = re.exec(n.data))) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const rc = [...r.getClientRects()].filter(x => x.width > 0); if (rc.length) words.push([m[0], Math.round(rc[rc.length - 1].top)]); } } const tops = [...new Set(words.map(x => x[1]))]; const last = Math.max(...tops); out.push({ lines: tops.length, last: words.filter(x => x[1] === last).map(x => x[0]) }); }); return out; };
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
NB.levWin = async (pop, o) => { await NB.sel(pop, 1300); const tx = pop.orderedItems.filter(i => i.type === 'text' && i.data.LayerTitle === 'levier-texte').sort((a, b) => H.Y(a) - H.Y(b)); const tag = pop.orderedItems.find(i => i.type === 'text' && /^nom-LEVIER/.test(i.data.LayerTitle || '')); NB.setText(tag, o.tag); NB.setText(tx[0], NB.typo(o.titre)); NB.setText(tx[1], NB.typo(o.pourquoi)); NB.setText(tx[2], NB.typo(o.pratique)); const cl = pop.orderedItems.find(i => i.type === 'text' && i.data.LayerTitle === 'fermer-fenetre'); if (o.close) NB.setText(cl, o.close); await wait(900); return tx.map(t => Math.round(NB.realH(t))); };
NB.popReveal = (it, revealIds, popId) => H.act(it, 'click', { type: 'parallel', interactivityActions: [H.reveal(revealIds), { refId: G.nid(), type: 'slidePopup', targetSlideId: popId }] });
return 'NB prêt';
})()
