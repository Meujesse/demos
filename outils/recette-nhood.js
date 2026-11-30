// Recette automatique d'un Genially Nhood (à charger après genially-lib.js et audit-genially.js).
// RECETTE() parcourt toutes les pages et fenêtres, mesure le rendu dans l'éditeur et remplit window.REC.
(function () {
  const px = v => parseFloat(v) || 0;
  const lastWords = p => { const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); const words = []; let n; while ((n = w.nextNode())) { const re = /\S+/g; let m; while ((m = re.exec(n.data))) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const rc = [...r.getClientRects()].filter(x => x.width > 0); if (rc.length) words.push([m[0], Math.round(rc[rc.length - 1].top)]); } } if (!words.length) return { lines: 0, last: [] }; const tops = [...new Set(words.map(x => x[1]))]; const last = Math.max(...tops); return { lines: tops.length, last: words.filter(x => x[1] === last).map(x => x[0]) }; };
  const natW = it => { const el = document.getElementById(it.data.Id); if (!el) return 0; const v = el.querySelector('.remirror-viewer'); if (!v) return 0; const sc = el.getBoundingClientRect().width / px(it.data.Size.Width); const o = [v.style.whiteSpace, v.style.width]; v.style.whiteSpace = 'nowrap'; v.style.width = 'max-content'; const p = v.querySelector('p') || v; const r = document.createRange(); r.selectNodeContents(p); const w = r.getBoundingClientRect().width; v.style.whiteSpace = o[0]; v.style.width = o[1]; return w / sc; };
  window.RECETTE = (opts = {}) => {
    window.REC = { done: false, pb: [] };
    const P = (s, msg) => REC.pb.push((s.data.Order > 1000 ? 'fenêtre ' + s.data.Id.slice(0, 6) : 'p' + s.data.Order) + ' ' + (s.data.Name || '').slice(0, 38) + ' → ' + msg);
    (async () => {
      const all = [...G.slides(), ...G.popups()];
      for (const s of all) {
        G.r.canvaStore.setSelectedSlide(s); G.r.canvaStore.selectItemsExclusively([]);
        await new Promise(r => setTimeout(r, opts.wait || 1800));
        const top = s.orderedItems.filter(i => !i.data.IdGroup);
        for (const i of s.orderedItems) {
          const el = document.getElementById(i.data.Id); if (!el) continue;
          const sc = el.getBoundingClientRect().width / Math.max(1, px(i.data.Size.Width));
          if (i.type === 'text' && !i.data.containerBoxId) {
            const v = el.querySelector('.remirror-viewer'); if (!v) continue;
            const t = TX(i).trim(); if (t.length < 2) continue;
            const r = document.createRange(); r.selectNodeContents(v); const rects = [...r.getClientRects()].filter(x => x.width > 0);
            if (rects.length) { const hb = (Math.max(...rects.map(x => x.bottom)) - el.getBoundingClientRect().top) / sc; if (hb > px(i.data.Size.Height) + 6) P(s, 'texte qui déborde de sa boîte (' + Math.round(hb) + ' > ' + px(i.data.Size.Height) + ') : « ' + t.slice(0, 50) + ' »'); }
            if (!i.data.IdGroup && t.length > 20 && !/^nom|etiquette|levier-titre|paperboard|idee-|carnet-titre/.test(i.data.LayerTitle || '')) {
              [...v.querySelectorAll('p')].forEach(p => { const L = lastWords(p); if (L.lines > 1 && L.last.length === 1) P(s, 'mot seul en fin de bulle : « …' + p.innerText.slice(-30) + ' »'); if (L.lines >= 5 && !/carnet-para/.test(i.data.LayerTitle || '')) P(s, L.lines + ' lignes : « ' + p.innerText.slice(0, 50) + '… »'); });
              // bulle : le texte doit tenir dans sa carte
              const x = px(i.data.Position.PositionLeft), y = px(i.data.Position.PositionTop);
              const card = top.filter(c => c.type === 'svg' && px(c.data.Position.PositionLeft) <= x + 2 && px(c.data.Position.PositionTop) <= y + 2 && px(c.data.Position.PositionLeft) + px(c.data.Size.Width) >= x + 20 && px(c.data.Position.PositionTop) + px(c.data.Size.Height) >= y + 10 && px(c.data.Size.Width) < 1100).sort((a, b) => px(a.data.Size.Width) * px(a.data.Size.Height) - px(b.data.Size.Width) * px(b.data.Size.Height))[0];
              if (card && rects.length) { const tb = y + (Math.max(...rects.map(q => q.bottom)) - el.getBoundingClientRect().top) / sc; const cb = px(card.data.Position.PositionTop) + px(card.data.Size.Height); if (tb > cb - 8) P(s, 'texte qui sort de sa bulle (' + Math.round(tb) + ' / ' + cb + ') : « ' + t.slice(0, 40) + ' »'); if (cb - tb > 40) P(s, 'bulle trop haute (' + Math.round(cb - tb) + ' px de vide sous le texte) : « ' + t.slice(0, 40) + ' »'); }
            }
          }
        }
        // boutons : libellé qui déborde, flèche collée, monogramme, hors cadre
        top.filter(g => g.type === 'group').forEach(g => {
          const k = H.kids(s, g); const lab = k.find(i => i.type === 'text' && i.data.LayerTitle !== 'fleche'); if (!lab) return;
          const nat = natW(lab); const fl = k.find(i => i.data.LayerTitle === 'fleche'); const W = px(g.data.Size.Width);
          if (nat > px(lab.data.Size.Width) + 2) P(s, 'libellé de bouton coupé : ' + TX(lab));
          if (fl) { const gap = px(fl.data.Position.PositionLeft) - (px(lab.data.Position.PositionLeft) + nat); if (gap < 6) P(s, 'flèche collée au texte : ' + TX(lab)); const ic = k.find(i => i.data.LayerTitle === 'INFO'); const lm = ic ? px(ic.data.Position.PositionLeft) : px(lab.data.Position.PositionLeft); const rm = W - (px(fl.data.Position.PositionLeft) + 30); if (Math.abs(lm - rm) > 18) P(s, 'contenu du bouton décentré (' + Math.round(lm) + ' / ' + Math.round(rm) + ') : ' + TX(lab)); }
          const gx = px(g.data.Position.PositionLeft), gy = px(g.data.Position.PositionTop), gh = px(g.data.Size.Height);
          if (gx < 130 && gy + gh > 590) P(s, 'bouton sur le monogramme : ' + TX(lab));
          if (gx < 0 || gy < 0 || gx + W > 1200 || gy + gh > 675) P(s, 'bouton hors cadre : ' + TX(lab));
        });
      }
      REC.audit = AUDIT().filter(x => !/typo|bouton de suite/.test(x[1]));
      REC.liens = H.check().missing;
      REC.done = true;
    })();
    return 'recette lancée';
  };
})();
