// Construit les pages de débat S5 V2 (à exécuter dans l'éditeur, après LOADNB + NB.restore + S5V2)
window.S5BUILD = async () => { const L = window.RLOG = []; const log = m => L.push(m); const wait = ms => new Promise(r => setTimeout(r, ms));
  const byName = n => G.slides().find(s => s.data.Name === n);
  const TPL = { Mai: 'S5 · Écran 3 · Mai · Camille ne suit pas', Greg: 'S5 · Écran 3 · Mai · Pourquoi ?', Nadia: 'S5 · Écran 3 · Nadia · Camille ne suit pas', Sam: 'S5 · Écran 3 · Sam · Camille ne suit pas' };
  const tpl = {}; let o = 900;
  for (const [k, n] of Object.entries(TPL)) { const s = H.dup(byName(n).data.Id, '_tpl_' + k, o++); await wait(800); [...s.orderedItems].filter(i => !i.data.IdGroup && !['fond', 'logo-ss'].includes(i.data.LayerTitle)).forEach(i => H.rm(s, i)); tpl[k] = s; log('tpl ' + k + ' ' + s.orderedItems.length); }
  const popTxt = t => (G.popups().find(p => p.orderedItems.some(i => i.type === 'text' && TX(i).trim() === t)) || {}).data;
  NB.notes = { sexisme: popTxt('Sexisme ordinaire').Id, roles: popTxt('Rôles implicites').Id, represent: popTxt('Représentativité').Id, securite: popTxt('Sécurité relationnelle').Id };
  NB.ids = { MAI_NOE: byName('S5 · Écran 3 · Mai · Noé réagit').data.Id, NQ: byName('S5 · Écran 3 · Nadia · Pourquoi ?').data.Id, SQ: byName('S5 · Écran 3 · Sam · Pourquoi ?').data.Id, SAM_NOE: byName('S5 · Écran 3 · Sam · Noé réagit').data.Id };
  NB.wires = [];
  for (const sp of S5V2.pages) { Object.values(tpl).forEach(t => U(() => t.data.setName ? t.data.setName('_x' + t.data.Id) : (t.data.Name = '_x'))); const t = tpl[sp.tpl]; U(() => t.data.setName ? t.data.setName('_vide') : (t.data.Name = '_vide'));
    try { const r = await NB.page(sp, o++, S5V2.tags); log(sp.k + ' y' + r.y + ' ' + r.warn.join(';')); } catch (e) { log(sp.k + ' ERR ' + e.message); } window.RFAIT = (window.RFAIT || 0) + 1; }
  log('wire miss ' + NB.wire().join(','));
  log('FIN'); };
