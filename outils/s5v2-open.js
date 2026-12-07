// S5 V2 : ouverture façon S2 (Outlook → invitation → Teams de groupe → salle)
window.fromSnap = (C, name, order) => { const sn = C.sn, acts = C.acts || {};
  const MAPS = ['arrowsMap','baseWidgetsMap','containerBoxesMap','chartsMap','activitiesMap','areasMap','imagesMap','textsMap','svgsMap','richContentsMap','pinsMap','groupsMap','widgetsAudioMap','widgetsVideoMap'];
  const nsid = uuid(); const idMap = {}; idMap[sn.data.Id] = nsid; MAPS.forEach(m => Object.keys(sn[m] || {}).forEach(k => { idMap[k] = uuid(); }));
  const walk = (o) => { if (Array.isArray(o)) return o.map(walk); if (o && typeof o === 'object') { const r = {}; Object.keys(o).forEach(k => { r[idMap[k] || k] = (k === 'refId') ? G.nid() : walk(o[k]); }); return r; } if (typeof o === 'string' && idMap[o]) return idMap[o]; return o; };
  const out = { data: walk(sn.data), background: sn.background, dragAndDrop: sn.dragAndDrop }; const pend = [];
  MAPS.forEach(m => { const s2 = sn[m] || {}; const dst = {}; Object.keys(s2).forEach(k => { const item = walk(s2[k]); if (item && item.data && item.data.interactivities) { const inter = {}; Object.keys(acts[k] || {}).forEach(ev => { const a = acts[k][ev]; if (a.type === 'goToSlide') return; const aid = G.nid(); pend.push([aid, walk(J(a))]); inter[ev] = aid; }); item.data.interactivities = inter; } dst[idMap[k]] = item; }); out[m] = dst; });
  out.data.Id = nsid; out.data.Name = name; out.data.Order = String(order); out.data.BigOrder = String(order);
  U(() => { pend.forEach(([aid, spec]) => ia.set(aid, spec)); G.r.slidesStore.slidesMap.set(nsid, out); });
  const neo = G.r.slidesStore.slidesMap.get(nsid); if (neo && neo.data.setOrder) neo.data.setOrder(String(order)); return neo; };
window.S5OPEN = async () => { const L = window.RLOG = []; const log = m => L.push(m); const wait = ms => new Promise(r => setTimeout(r, ms));
  const C = JSON.parse(localStorage.getItem('S2OPEN')); const by = n => G.slides().find(s => s.data.Name === n);
  const B = 'https://meujesse.github.io/demos/nhood/'; const MSG = B + 's5-messagerie.html?';
  const setSrc = (s, q) => { const rc = s.orderedItems.find(i => i.data.LayerTitle === 'messagerie'); const url = MSG + q + '&v=1'; U(() => { rc.data.Source = '<div class="card-iframe"><iframe src="' + url.replace(/&/g, '&amp;') + '" width="100%" height="100%" frameborder="0" allowfullscreen></iframe></div>'; rc.data.originalUrl = url; }); };
  const top = s => s.orderedItems.filter(i => !i.data.IdGroup);
  const ids = {}; let o = 500;
  // 1. boîte mail
  let s = fromSnap(C['S2 · Écran 1 · La boîte mail'], 'S5 · Écran 1 · La boîte mail', o++); ids.boite = s.data.Id; await NB.sel(s, 1500);
  setSrc(s, 'vue=boite'); NB.setText(H.by(s, 'consigne-texte'), 'Lis tes mails, puis accepte l’invitation de Camille.'); await H.setBg(s, B + 's5v2-fond-msg-boite.jpg'); log('boite');
  // 2. réunion acceptée + notification Teams du groupe
  s = fromSnap(C['S2 · Écran 1 · Réunion acceptée'], 'S5 · Écran 1 · Réunion acceptée', o++); ids.acc = s.data.Id; await NB.sel(s, 1500);
  setSrc(s, 'vue=boite&accepte=1&notif=0'); NB.setText(H.by(s, 'teams-nom'), 'Parcours de Nhooders'); NB.setText(H.by(s, 'teams-message'), 'Camille : Merci d’avoir accepté, tous les deux ! 🙌 Le principe : une vidéo d’une minute par personne…');
  const tg = top(s).find(i => i.data.LayerTitle === 'groupe-noe-teams'); const lab = H.kids(s, tg).find(i => i.type === 'text' && TX(i) === 'Répondre à Noé'); if (lab) NB.setText(lab, 'Ouvrir la conversation'); U(() => { tg.data.LayerTitle = 'groupe-teams'; });
  await H.setBg(s, B + 's5v2-fond-msg-accepte.jpg'); log('acceptee');
  // 3. Teams r=0 : brief + question
  s = fromSnap(C['S2 · Écran 1 · Le message de Noé'], 'S5 · Écran 1 · Le brief de Camille', o++); ids.t0 = s.data.Id; await NB.sel(s, 1500);
  setSrc(s, 'vue=teams&r=0'); const q = top(s).find(i => i.type === 'text' && /Que réponds-tu/.test(TX(i))); NB.setText(q, 'Que réponds-tu ?');
  const card = top(s).find(i => i.type === 'svg' && /^carte-c/.test(i.data.LayerTitle || '')); U(() => { card.data.setPosition('262px', '338px'); q.data.setPosition('290px', '360px'); });
  const chs = top(s).filter(i => i.type === 'group').sort((a, b) => H.Y(a) - H.Y(b)); const labels = ['Belle idée ! Tu as déjà préparé les questions ?', 'Pourquoi ces quatre-là ?', 'Une seule question en une minute, ça suffit ?'];
  chs.forEach((g, n) => { const t = H.kids(s, g).find(i => i.type === 'text'); NB.setText(t, labels[n]); U(() => g.data.setPosition('262px', (420 + n * 58) + 'px')); });
  await H.setBg(s, B + 's5v2-fond-msg-t0.jpg'); ids.chs = chs.map(g => g.data.Id); log('t0 ' + chs.length);
  // 4-6. réponses r=1..3
  ids.r = [];
  for (let r = 1; r <= 3; r++) { s = fromSnap(C['S2 · Écran 1 · Réponse 1'], 'S5 · Écran 1 · Réponse ' + r, o++); ids.r.push(s.data.Id); await NB.sel(s, 1400); setSrc(s, 'vue=teams&r=' + r);
    const g = top(s).find(i => i.type === 'group'); const t = H.kids(s, g).find(i => i.type === 'text' && i.data.LayerTitle !== 'fleche'); NB.setText(t, 'Rejoindre la salle'); await H.setBg(s, B + 's5v2-fond-msg-t1.jpg'); log('r' + r); }
  // 7. salle : « Ah, te voilà ! »
  const acc = by('S5 · Accroche'); const tpl = H.dup(acc.data.Id, '_vide', o++); await wait(800); [...tpl.orderedItems].filter(i => !i.data.IdGroup && !['fond', 'logo-ss'].includes(i.data.LayerTitle)).forEach(i => H.rm(tpl, i));
  NB.wires = []; NB.ids.GRILLE = by('S5 · Écran 2 · La grille').data.Id;
  const r7 = await NB.page({ k: 'SALLE', name: 'S5 · Écran 1 · Ah, te voilà', b: [['ca', 'Ah, te voilà !\nJe suis contente de démarrer ce projet.\nTiens, voilà la grille.']], next: ['Voir la grille', 'GRILLE'] }, o++, S5V2.tags);
  U(() => tpl.data.setName('_tpl_salle')); ids.salle = NB.ids.SALLE; log('salle y' + r7.y + ' ' + r7.warn.join(';')); NB.wire();
  // liaisons
  const it = (sid, f) => G.slide(sid).orderedItems.find(f);
  H.go(it(ids.boite, i => i.data.LayerTitle === 'zone-accepter'), ids.acc);
  H.go(it(ids.acc, i => i.data.LayerTitle === 'groupe-teams'), ids.t0);
  ids.chs.forEach((gid, n) => H.go(it(ids.t0, i => i.data.Id === gid), ids.r[n]));
  ids.r.forEach(rid => H.go(it(rid, i => i.type === 'group' && !i.data.IdGroup), ids.salle));
  const p2 = by('Comment ça marche'); const go2 = p2.orderedItems.find(i => i.type === 'group' && /C.est parti/.test(H.label(p2, i) || '')); if (go2) H.go(go2, ids.boite); else log('pas de bouton P2');
  window.S5IDS = ids; log('FIN'); };
