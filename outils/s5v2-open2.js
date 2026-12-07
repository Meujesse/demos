// S5 V2 : ouverture construite avec les éléments de la S5 (Outlook → invitation → Teams de groupe → salle)
window.S5OPEN2 = async () => { const L = window.RLOG = []; const log = m => L.push(m); const wait = ms => new Promise(r => setTimeout(r, ms));
  const by = n => G.slides().find(s => s.data.Name === n); const MSG = 'https://meujesse.github.io/demos/nhood/s5-messagerie.html?';
  const strip = (s) => [...s.orderedItems].filter(i => !i.data.IdGroup && !['fond', 'logo-ss'].includes(i.data.LayerTitle)).forEach(i => H.rm(s, i));
  const rename = (s, n) => U(() => s.data.setName(n));
  G.slides().filter(s => s.data.Name === '_vide').forEach(s => rename(s, '_x_' + s.data.Id.slice(0, 6)));
  const logo = by('S5 · Accroche').orderedItems.find(i => i.data.LayerTitle === 'logo-ss'); const RC = { type: logo.type, data: J(logo.data) };
  const addRC = (s, q) => { const url = MSG + q + '&v=1'; const src = '<div class="card-iframe"><iframe src="' + url.replace(/&/g, '&amp;') + '" width="100%" height="100%" frameborder="0" allowfullscreen></iframe></div>';
    const fond = s.orderedItems.find(i => i.data.LayerTitle === 'fond'); const z0 = Number(fond ? fond.data.ZIndex : 1);
    s.orderedItems.filter(i => !i.data.IdGroup && i !== fond && Number(i.data.ZIndex) > z0).forEach(i => U(() => i.data.setZIndex(String(Number(i.data.ZIndex) + 1))));
    const rc = NB.add(s, RC, { LayerTitle: 'messagerie', Source: src, originalUrl: url, ZIndex: String(z0 + 1) }); U(() => { rc.data.setPosition('0px', '0px'); rc.data.setSize('1200px', '675px'); rc.data.setZIndex(String(z0 + 1)); }); return rc; };
  const zone = (s, x, y, w, h, lt) => { const z = NB.add(s, NB.P.card, { LayerTitle: lt, Opacity: '0.01' }); U(() => { z.data.setPosition(x + 'px', y + 'px'); z.data.setSize(w + 'px', h + 'px'); z.data.setZIndex(String(Number(s.highestZIndex) + 1)); }); return z; };
  NB.wires = []; NB.ids.GRILLE = by('S5 · Écran 2 · La grille').data.Id; const T = S5V2.tags; let o = 600;
  // salle (modèle : l'accroche, Camille et Noé dans la salle)
  let tpl = H.dup(by('S5 · Accroche').data.Id, '_vide', o++); await wait(900); strip(tpl);
  let r = await NB.page({ k: 'SALLE', name: 'S5 · Écran 1 · Ah, te voilà', b: [['ca', 'Ah, te voilà !\nJe suis contente de démarrer ce projet.\nTiens, voilà la grille.']], next: ['Voir la grille', 'GRILLE'] }, o++, T); log('salle ' + r.y);
  rename(tpl, '_tpl_salle');
  // pages de messagerie (modèle : page vide, le fond est la capture de la messagerie)
  tpl = H.dup(by('S5 · Accroche').data.Id, '_vide', o++); await wait(900); strip(tpl);
  r = await NB.page({ k: 'BOITE', name: 'S5 · Écran 1 · La boîte mail', img: 's5v2-fond-msg-boite', x: 524, w: 320, y0: 540, b: [['', 'Lis tes mails, puis accepte l’invitation de Camille.']] }, o++, T);
  let s = G.slide(NB.ids.BOITE); addRC(s, 'vue=boite'); const za = zone(s, 592, 225, 94, 28, 'zone-accepter'); log('boite ' + r.y);
  r = await NB.page({ k: 'ACC', name: 'S5 · Écran 1 · Réunion acceptée', img: 's5v2-fond-msg-accepte', x: 520, w: 300, y0: 600, next: ['Ouvrir la conversation', 'T0'] }, o++, T);
  s = G.slide(NB.ids.ACC); addRC(s, 'vue=boite&accepte=1'); const zt = zone(s, 850, 500, 340, 160, 'zone-teams'); log('acc ' + r.y);
  r = await NB.page({ k: 'T0', name: 'S5 · Écran 1 · Le brief de Camille', img: 's5v2-fond-msg-t0', x: 262, w: 640, y0: 340, ask: 'Que réponds-tu ?',
    choices: [['Belle idée ! Tu as déjà préparé les questions ?', 'R1'], ['Pourquoi ces quatre-là ?', 'R2'], ['Une seule question en une minute, ça suffit ?', 'R3']] }, o++, T);
  addRC(G.slide(NB.ids.T0), 'vue=teams&r=0'); log('t0 ' + r.y + ' ' + r.warn.join(';'));
  for (let n = 1; n <= 3; n++) { r = await NB.page({ k: 'R' + n, name: 'S5 · Écran 1 · Réponse ' + n, img: 's5v2-fond-msg-t1', x: 834, w: 320, y0: 552, next: ['Rejoindre la salle', 'SALLE'] }, o++, T); addRC(G.slide(NB.ids['R' + n]), 'vue=teams&r=' + n); log('r' + n + ' ' + r.y); }
  rename(tpl, '_tpl_msg');
  log('miss ' + NB.wire().join(','));
  H.go(za, NB.ids.ACC); H.go(zt, NB.ids.T0);
  const p2 = by('Comment ça marche'); const go2 = p2.orderedItems.find(i => i.type === 'group' && /C.est parti/.test(H.label(p2, i) || '')); if (go2) H.go(go2, NB.ids.BOITE); else log('pas de bouton P2');
  log('FIN'); };
