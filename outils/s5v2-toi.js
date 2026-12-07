// Ajoute la phrase de l'apprenant (TOI) en tête des pages où Noé complète : reconstruit la page, rebranche, supprime l'ancienne
window.S5TOI = async () => { const L = window.RLOG = []; const log = m => L.push(m); const wait = ms => new Promise(r => setTimeout(r, ms));
  const TOI = { MB: "Elle n'a pas envie de parler de ses enfants.", MC: "Une minute, c'est trop court pour ce sujet.", GB: "Elle est trop vague, il faudrait la préciser.", GC: "Lui aussi, on pourrait le questionner sur sa famille.", NB: "Son parcours n'intéressera pas grand monde.", NC: "Il vaut mieux ne pas parler de son âge.", SB: "Sam n'a sûrement aucune cause à défendre.", SC: "Il faudrait une question plus personnelle." };
  const by = n => G.slides().find(s => s.data.Name === n);
  const popTxt = t => (G.popups().find(p => p.orderedItems.some(i => i.type === 'text' && TX(i).trim() === t)) || {}).data;
  NB.notes = { sexisme: popTxt('Sexisme ordinaire').Id, roles: popTxt('Rôles implicites').Id, represent: popTxt('Représentativité').Id, securite: popTxt('Sécurité relationnelle').Id };
  const nextName = { MAI_NOE: 'S5 · Écran 3 · Mai · Noé réagit', NQ: 'S5 · Écran 3 · Nadia · Pourquoi ?', SQ: 'S5 · Écran 3 · Sam · Pourquoi ?', SAM_NOE: 'S5 · Écran 3 · Sam · Noé réagit' };
  for (const sp0 of S5V2.pages.filter(p => TOI[p.k])) { try {
    const old = by(sp0.name); if (!old) { log(sp0.k + ' introuvable'); continue; } const order = Number(old.data.Order);
    G.slides().filter(s => s.data.Name === '_vide').forEach(s => U(() => s.data.setName('_x' + s.data.Id.slice(0, 5))));
    const tpl = H.dup(old.data.Id, '_vide', 950); await wait(800); [...tpl.orderedItems].filter(i => !i.data.IdGroup && !['fond', 'logo-ss'].includes(i.data.LayerTitle)).forEach(i => H.rm(tpl, i));
    NB.ids = {}; Object.entries(nextName).forEach(([k, n]) => NB.ids[k] = by(n).data.Id); NB.wires = [];
    const sp = Object.assign({}, sp0, { name: sp0.name + ' ', b: [['toi', TOI[sp0.k]]].concat(sp0.b) });
    const r = await NB.page(sp, order + 0.5, S5V2.tags); NB.wire(); const neo = G.slide(NB.ids[sp0.k]);
    // rebrancher tout ce qui menait à l'ancienne page
    let n = 0; G.slides().concat(G.popups()).forEach(s => s.orderedItems.forEach(i => Object.entries(i.data.interactivities || {}).forEach(([ev, id]) => { const a = ia.get(id); if (a && a.type === 'goToSlide' && a.target && a.target.slideId === old.data.Id) { H.go(i, neo.data.Id); n++; } })));
    G.r.slidesStore.deleteSlides([old, tpl]); await wait(800); U(() => neo.data.setName(sp0.name)); U(() => neo.data.setOrder(String(order)));
    log(sp0.k + ' y' + r.y + ' liens ' + n + (r.warn.length ? ' ' + r.warn.join(';') : ''));
  } catch (e) { log(sp0.k + ' ERR ' + e.message); } }
  // ordre propre
  G.slides().slice().sort((a, b) => Number(a.data.Order) - Number(b.data.Order)).forEach((s, i) => U(() => s.data.setOrder(String(i))));
  await SAVE(); log('FIN'); };
