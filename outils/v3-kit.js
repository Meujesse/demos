// Outil d'édition des copies « V3 · retours Coralie » (à charger dans l'éditeur Genially, après genially-lib.js et nhood-build.js).
(() => {
const wait = ms => new Promise(r => setTimeout(r, ms));
const V = window.V3 = {};
const P = d => ({ x: parseFloat(d.Position.PositionLeft) || 0, y: parseFloat(d.Position.PositionTop) || 0, w: parseFloat(d.Size.Width) || 0, h: parseFloat(d.Size.Height) || 0 });
V.P = P; V.touched = new Set(); V.log = [];
V.find = (pre) => { const hits = []; for (const s of G.all()) for (const i of s.orderedItems) if (i.data.Id.startsWith(pre)) hits.push({ s, i }); if (hits.length !== 1) throw new Error('id ' + pre + ' : ' + hits.length + ' trouvé(s)'); return hits[0]; };
V.page = (name) => { const s = G.all().find(x => (x.data.Name || '') === name); if (!s) throw new Error('page introuvable ' + name); return s; };
V.num = (s) => { const k = G.slides().indexOf(s); return k >= 0 ? 'p' + (k + 1) : 'w' + (G.popups().indexOf(s) + 1); };
// textes : { 'idPrefixe': 'nouveau texte' }
V.setTexts = (map) => { const out = []; for (const [pre, txt] of Object.entries(map)) { const { s, i } = V.find(pre); if (i.type !== 'text') throw new Error(pre + ' : pas un texte (' + i.type + ')'); const t = NB.typo(txt); if (G.plain(i.data.Content) === t) { out.push(pre + ' =='); continue; } NB.setText(i, t); V.touched.add(s.data.Id); out.push(pre + ' ok'); } return out; };
// quiz : réponses et question
V.setQuiz = (quizPre, answers, question) => { const { s, i } = V.find(quizPre); const d = i.data; const ans = J(d.Answers); let n = 0; for (const a of ans) for (const [pre, txt] of Object.entries(answers || {})) if (a.Id.startsWith(pre)) { a.Text = NB.typo(txt); n++; } if (n !== Object.keys(answers || {}).length) throw new Error(quizPre + ' : ' + n + ' réponse(s) trouvée(s)'); U(() => { d.Answers = ans; if (question) d.Question = NB.typo(question); }); V.touched.add(s.data.Id); return ans.map(a => a.Text); };
// remise en place après changement de texte
V.reflowCarnet = async (s) => { const by = lt => H.by(s, lt); const ps = ['carnet-para-1', 'carnet-para-2', 'carnet-para-3'].map(by).filter(Boolean); const L = t => Math.max(1, Math.round(NB.realH(t) / 38)); let y = P(ps[0].data).y; const log = []; for (const p of ps) { const l = L(p); U(() => { p.data.setPosition(p.data.Position.PositionLeft, y + 'px'); p.data.setSize(p.data.Size.Width, (l * 38) + 'px'); }); y += l * 38; log.push(l); } const q = by('question-carnet'); return 'carnet lignes ' + log.join('+') + ' bas ' + y + (q && y > P(q.data).y - 4 ? ' ⚠ TOUCHE LE QUIZ ' + P(q.data).y : ''); };
V.reflow = async (s) => { await NB.sel(s, 1500); const top = () => s.orderedItems.filter(i => !i.data.IdGroup); if (top().some(i => i.data.LayerTitle === 'carnet-para-1')) return [await V.reflowCarnet(s)]; const log = [];
  for (const t of top().filter(i => i.type === 'text' && !/^carnet-/.test(i.data.LayerTitle || ''))) { const h = Math.ceil(NB.realH(t) || 0); const r = P(t.data); if (h && h > r.h + 4) U(() => t.data.setSize(r.w + 'px', h + 'px')); }
  const isTxt = i => i.type === 'text' && !/^nom-(?!suite)|^carnet-|notif|etiquette/.test(i.data.LayerTitle || '') || (i.type === 'text' && i.data.LayerTitle === 'nom-suite');
  const cards = top().filter(c => c.type === 'svg' && !/etiquette|fermer|INFO|souligne|marqueur|pastille|vu-|plus-/.test(c.data.LayerTitle || '') && P(c.data).w < 1000 && P(c.data).w > 150 && P(c.data).h >= 40).sort((a, b) => P(a.data).y - P(b.data).y);
  for (const card of cards) { const q = P(card.data); const inside = top().filter(t => isTxt(t) && (() => { const r = P(t.data); return r.x >= q.x - 2 && r.x + r.w <= q.x + q.w + 2 && r.y >= q.y - 2 && r.y < q.y + q.h; })());
    if (!inside.length) continue; const smaller = cards.some(c2 => c2 !== card && (() => { const z = P(c2.data); return z.x >= q.x - 2 && z.x + z.w <= q.x + q.w + 2 && z.y >= q.y - 2 && z.y + z.h <= q.y + q.h + 2 && z.w * z.h < q.w * q.h; })()); if (smaller) continue;
    const first = inside.slice().sort((a, b) => P(a.data).y - P(b.data).y)[0]; const padTop = P(first.data).y - q.y; if (padTop < 8 || padTop > 40) continue;
    const bottom = Math.max(...inside.map(t => P(t.data).y + Math.max(Math.ceil(NB.realH(t) || 0), 1))); const desired = Math.round(bottom - q.y + Math.min(padTop, 22)); const delta = desired - q.h; if (Math.abs(delta) < 3) continue;
    const oldBottom = q.y + q.h; const below = top().filter(o => o !== card && !inside.includes(o) && !/^(fond|voile|logo|carnet)/.test(o.data.LayerTitle || '') && (() => { const z = P(o.data); return z.w < 1000 && z.y >= oldBottom - 4 && z.x < q.x + q.w && z.x + z.w > q.x; })());
    U(() => { card.data.setSize(q.w + 'px', desired + 'px'); below.forEach(o => { const z = P(o.data); o.data.setPosition(z.x + 'px', (z.y + delta) + 'px'); }); });
    log.push((card.data.LayerTitle || 'carte') + ' ' + q.h + '→' + desired + ' (' + below.length + ' décalés)'); }
  return log; };
V.lst = (s) => s.orderedItems.filter(i => !i.data.IdGroup).map(i => { const p = P(i.data); return [i.data.Id.slice(0, 6), i.type.slice(0, 3), i.data.LayerTitle || '', p.x, p.y, p.w, p.h, (i.data.TextMessage || (i.type === 'group' ? V.label(s, i) : '')).slice(0, 26).replace(/\n/g, ' / ')].join('|'); });
V.reflowAll = async (ids) => { const out = {}; for (const id of (ids || [...V.touched])) { const s = G.all().find(x => x.data.Id === id); if (!s) continue; try { const r = await V.reflow(s); let q = []; try { q = await QA(s, V.num(s)); } catch (e) { q = ['QA ERR ' + e.message]; } if (r.length || q.length) out[V.num(s) + ' ' + (s.data.Name || '')] = { r, q }; } catch (e) { out[V.num(s)] = 'ERR ' + e.message; } } return out; };
// boutons
V.actOf = (it) => { const k = J(it.data.interactivities || {}).click; return k && ia.get(k) ? J(ia.get(k)) : null; };
V.exits = (s) => s.orderedItems.filter(i => !i.data.IdGroup && i.type === 'group').map(g => ({ g, a: V.actOf(g) })).filter(x => x.a && x.a.type === 'goToSlide');
V.label = (s, g) => { const k = H.kids(s, g).find(i => i.type === 'text' && i.data.LayerTitle !== 'fleche'); return k ? G.plain(k.data.Content) : ''; };
V.rmButton = (pre) => { const { s, i } = V.find(pre); const g = i.type === 'group' ? i : s.orderedItems.find(x => x.data.Id === i.data.IdGroup); if (!g) throw new Error(pre + ' : pas de groupe'); const lab = V.label(s, g); H.rm(s, g); return 'retiré «' + lab + '» de ' + V.num(s); };
// carnet automatique : le bouton de sortie de la page ouvre la note, le bouton de la note mène à la page suivante
V.notes = {};
V.carnetAuto = (s, opts) => { opts = opts || {}; const top = s.orderedItems.filter(i => !i.data.IdGroup); const links = top.filter(i => { const a = V.actOf(i); return a && a.type === 'slidePopup' && /carnet/.test(i.data.LayerTitle || '') || (a && a.type === 'slidePopup' && i.type === 'group' && /Carnet de notes/.test(V.label(s, i))); });
  if (!links.length) return V.num(s) + ' : pas de carnet'; const popId = V.actOf(links[0]).targetSlideId; const pop = G.popups().find(p => p.data.Id === popId); if (!pop) return V.num(s) + ' : note introuvable';
  const ex = V.exits(s); const targets = [...new Set(ex.map(x => x.a.target.slideId))];
  const titre = (pop.orderedItems.find(i => i.data.LayerTitle === 'carnet-titre') || { data: { TextMessage: '?' } }).data.TextMessage;
  if (opts.retirerSeulement) { V.rmCarnet(s); return V.num(s) + ' : carnet retiré (note «' + titre + '» affichée ailleurs)'; }
  if (targets.length !== 1) return V.num(s) + ' ⚠ ' + targets.length + ' sorties, note «' + titre + '» non branchée';
  const next = targets[0]; if (V.notes[popId] && V.notes[popId] !== next) return V.num(s) + ' ⚠ note «' + titre + '» déjà branchée vers une autre page';
  ex.forEach(x => H.pop(x.g, popId));
  const close = pop.orderedItems.find(i => i.data.LayerTitle === 'fermer-carnet-groupe'); if (!close) return V.num(s) + ' ⚠ pas de bouton dans la note «' + titre + '»';
  if (!V.notes[popId]) { H.go(close, next); const lab = H.kids(pop, close).find(i => i.type === 'text' && i.data.TextMessage !== '→'); if (lab) NB.setText(lab, 'Continuer'); V.notes[popId] = next; }
  V.rmCarnet(s); const nx = G.slides().find(x => x.data.Id === next); return V.num(s) + ' : «' + ex.map(x => V.label(s, x.g)).join('|') + '» → note «' + titre + '» → ' + (nx ? V.num(nx) : '?'); };
V.rmCarnet = (s) => { const top = s.orderedItems.filter(i => !i.data.IdGroup); top.filter(i => /^carnet-(flotte|clic|bouton)$/.test(i.data.LayerTitle || '') || (i.type === 'group' && /Carnet de notes/.test(V.label(s, i)))).forEach(i => H.rm(s, i)); };
// iframes
V.src = (from, to) => { let n = 0; for (const s of G.all()) for (const i of s.orderedItems) if (i.type === 'rich-content' && String(i.data.Source || '').includes(from)) { U(() => { i.data.Source = String(i.data.Source).split(from).join(to); if (i.data.originalUrl) i.data.originalUrl = String(i.data.originalUrl).split(from).join(to); }); n++; } return n; };
// recherche plein texte (contrôle)
V.grep = (re) => { const out = []; for (const s of G.all()) for (const i of s.orderedItems) { if (i.type === 'text' && re.test(G.plain(i.data.Content))) out.push(V.num(s) + ' ' + i.data.Id.slice(0, 6) + ' ' + G.plain(i.data.Content).replace(/\n/g, ' ⏎ ').slice(0, 90)); if (i.type === 'activity') { const d = i.data; [d.Question].concat((J(d.Answers) || []).map(a => a.Text)).forEach(t => { if (t && re.test(t)) out.push(V.num(s) + ' quiz ' + i.data.Id.slice(0, 6) + ' ' + t); }); } } return out; };
V.boot = async () => { for (const k of ['NH_BUB_SRC', 'NH_BRK_SRC', 'NH_QA_SRC', 'NH_BTNAUDIT_SRC', 'NH_STACKLEV_SRC', 'DUMP_SRC']) (0, eval)(localStorage.getItem(k)); return { pages: G.slides().length, fenetres: G.popups().length, titre: document.title }; };
/* ---- ajouts séquence 6 et suivantes ---- */
V.fixH = async (s) => { await NB.sel(s, 1300); let n = 0; for (const t of s.orderedItems.filter(i => !i.data.IdGroup && i.type === 'text')) { const h = Math.ceil(NB.realH(t) || 0); const r = P(t.data); if (h && h > r.h + 4) { U(() => t.data.setSize(r.w + 'px', h + 'px')); n++; } } return n; };
V.popOfCarnet = (s) => { const top = s.orderedItems.filter(i => !i.data.IdGroup); const l = top.find(i => { const a = V.actOf(i); return a && a.type === 'slidePopup' && (/carnet/.test(i.data.LayerTitle || '') || (i.type === 'group' && /Carnet de notes/.test(V.label(s, i)))); }); return l ? G.popups().find(p => p.data.Id === V.actOf(l).targetSlideId) : null; };
V.noteTitre = (pop) => (pop.orderedItems.find(i => i.data.LayerTitle === 'carnet-titre') || { data: { TextMessage: '?' } }).data.TextMessage;
// note d'une page à choix : on la branche sur la sortie des pages « exitPages » (toutes vont vers « next »)
V.carnetVia = (sNote, exitPages, next) => { const pop = V.popOfCarnet(sNote); if (!pop) return V.num(sNote) + ' : pas de carnet'; const popId = pop.data.Id; const titre = V.noteTitre(pop); const nextId = next.data.Id;
  if (V.notes[popId] && V.notes[popId] !== nextId) return V.num(sNote) + ' ⚠ note «' + titre + '» déjà branchée ailleurs';
  const close = pop.orderedItems.find(i => i.data.LayerTitle === 'fermer-carnet-groupe'); if (!close) return V.num(sNote) + ' ⚠ pas de bouton dans la note';
  const done = []; for (const e of exitPages) { const ex = V.exits(e).filter(x => x.a.target.slideId === nextId); if (!ex.length) return V.num(e) + ' ⚠ aucune sortie vers ' + V.num(next); ex.forEach(x => H.pop(x.g, popId)); done.push(V.num(e)); }
  if (!V.notes[popId]) { H.go(close, nextId); const lab = H.kids(pop, close).find(i => i.type === 'text' && i.data.TextMessage !== '→'); if (lab) NB.setText(lab, 'Continuer'); V.notes[popId] = nextId; }
  V.rmCarnet(sNote); exitPages.forEach(e => V.rmCarnet(e)); return V.num(sNote) + ' : note «' + titre + '» affichée à la sortie de ' + done.join(', ') + ' → ' + V.num(next); };
// infobulles (survol) : remplacement de texte dans le html
V.tips = (re) => { const out = []; for (const s of G.all()) for (const i of s.orderedItems) { const k = J(i.data.interactivities || {}).hover; const a = k && ia.get(k); if (a && a.type === 'htmlTooltip' && (!re || re.test(a.html))) out.push({ s, i, k, a: J(a) }); } return out; };
V.setTip = (from, to) => { let n = 0; for (const t of V.tips()) { if (!t.a.html.includes(from)) continue; const a = t.a; a.html = a.html.split(from).join(NB.typo(to)); U(() => ia.set(t.k, a)); n++; } return n; };
// remplacement dans tous les textes (nœud par nœud, les styles sont gardés) ; skip(s, i, texte) → true pour passer
V.repl = (re, to, skip) => { const out = []; for (const s of G.all()) for (const i of s.orderedItems) { if (i.type !== 'text' || !i.data.Content) continue; const plain = G.plain(i.data.Content); if (!re.test(plain)) continue; if (skip && skip(s, i, plain)) continue; const doc = J(i.data.Content); let ch = false; (function w(x) { if (x.type === 'text' && x.text) { const t = x.text.replace(re, to); if (t !== x.text) { x.text = t; ch = true; } } (x.content || []).forEach(w); })(doc); if (!ch) continue; U(() => { i.data.setContent(doc); const p = G.plain(doc); if (i.data.setTextMessage) i.data.setTextMessage(p); else i.data.TextMessage = p; }); V.touched.add(s.data.Id); out.push(V.num(s) + ' ' + i.data.Id.slice(0, 6)); } return out; };
// réponses de quiz, par libellé, dans tous les quiz
V.quizRepl = (map, question) => { let n = 0; for (const s of G.all()) for (const i of s.orderedItems) { if (i.type !== 'activity') continue; const d = i.data; const ans = J(d.Answers || []); let ch = false; for (const a of ans) { const k = Object.keys(map).find(o => NB.typo(o) === a.Text || o === a.Text); if (k) { a.Text = NB.typo(map[k]); ch = true; n++; } } const q = question && Object.keys(question).find(o => NB.typo(o) === d.Question || o === d.Question); if (ch || q) { U(() => { if (ch) d.Answers = ans; if (q) d.Question = NB.typo(question[q]); }); V.touched.add(s.data.Id); if (q) n++; } } return n; };
// insérer une page dupliquée juste après une autre, en renumérotant
V.dupAfter = (src, name, after) => { const sl = G.slides(); const k = sl.indexOf(after); const neo = H.dup(src.data.Id, name, k + 2); U(() => { sl.forEach((s, n) => { const o = String(n + 1 + (n > k ? 1 : 0)); if (s.data.setOrder) s.data.setOrder(o); else s.data.Order = o; }); if (neo.data.setOrder) neo.data.setOrder(String(k + 2)); }); return neo; };
})();
