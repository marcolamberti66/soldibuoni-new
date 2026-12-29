// ─────────────────────────────────────────────────────────────
// Motore avvisi e scadenze. Regole deterministiche, ognuna con
// un id stabile (così un avviso archiviato non ricompare finché
// il fatto che lo genera non cambia).
// ─────────────────────────────────────────────────────────────
import {
  CATEGORIE, FREQUENZE, RIFERIMENTO_ARERA, oggiISO, giorniTra, addGiorni, addMesi,
  dataDoc, consumoAnnuo, costoUnitarioPieno, num, dataBreve, eur, mesiCoperti,
} from './model.js';
import { scadenzeRegistro } from './registro.js';

const ordineLivello = { urgente: 0, attenzione: 1, info: 2 };

function ultimiDue(docs, cat, campo) {
  const lista = docs
    .filter((d) => d.categoria === cat && Number(d[campo]) > 0)
    .sort((a, b) => (dataDoc(b) || '').localeCompare(dataDoc(a) || ''));
  return [lista[0], lista[1]];
}

export function prossimaRicorrenza(r, oggi = oggiISO()) {
  if (!r.prossima_scadenza) return null;
  let d = r.prossima_scadenza;
  if (FREQUENZE[r.frequenza]?.unaVolta) return d >= addGiorni(oggi, -30) ? d : null;
  const mesi = FREQUENZE[r.frequenza]?.mesi || 1;
  // Sempre dalla data di partenza: così una rata del 31 torna al 31 dopo un mese più corto.
  for (let i = 1; d < oggi && i <= 240; i++) d = addMesi(r.prossima_scadenza, mesi * i);
  return d;
}

export function calcolaScadenze(stato, orizzonteGiorni = 120) {
  const oggi = oggiISO();
  const fine = addGiorni(oggi, orizzonteGiorni);
  const out = [];

  for (const d of stato.documenti) {
    const cat = CATEGORIE[d.categoria]?.label || 'Spesa';
    if (d.scadenza_pagamento && !d.pagato && d.scadenza_pagamento >= addGiorni(oggi, -30) && d.scadenza_pagamento <= fine) {
      out.push({
        id: 'pag-' + d.id, data: d.scadenza_pagamento, categoria: d.categoria, tipo: 'pagamento', docId: d.id,
        titolo: `Pagamento ${cat.toLowerCase()}${d.fornitore ? ' · ' + d.fornitore : ''}`,
        importo: d.importo, automatico: !!d.domiciliazione,
      });
    }
  }

  // Fine condizioni: solo dall'ultimo documento per categoria
  for (const cat of Object.keys(CATEGORIE)) {
    const ultimo = stato.documenti
      .filter((d) => d.categoria === cat && d.fine_condizioni)
      .sort((a, b) => (dataDoc(b) || '').localeCompare(dataDoc(a) || ''))[0];
    if (ultimo && ultimo.fine_condizioni >= addGiorni(oggi, -30) && ultimo.fine_condizioni <= addGiorni(oggi, 400)) {
      out.push({
        id: 'cond-' + ultimo.id, data: ultimo.fine_condizioni, categoria: cat, tipo: 'fine_condizioni', docId: ultimo.id,
        titolo: (cat === 'internet' || cat === 'mobile' ? 'Fine promozione ' : 'Scadono le condizioni ') + CATEGORIE[cat].label.toLowerCase(),
      });
    }
  }

  for (const r of stato.ricorrenti) {
    if (r.attiva === false) continue;
    const d = prossimaRicorrenza(r, oggi);
    if (d && d <= fine) {
      out.push({
        id: 'ric-' + r.id + '-' + d, data: d, categoria: r.categoria, tipo: 'ricorrente', ricId: r.id,
        titolo: r.nome || CATEGORIE[r.categoria]?.label, importo: r.importo, automatico: !!r.domiciliazione,
      });
    }
  }

  for (const r of stato.ricorrenti) {
    if (r.attiva === false || !r.data_fine || r.categoria !== 'affitto') continue;
    if (r.data_fine >= addGiorni(oggi, -30) && r.data_fine <= addGiorni(oggi, Math.max(orizzonteGiorni, 400))) {
      out.push({ id: 'fine-' + r.id, data: r.data_fine, categoria: 'affitto', tipo: 'fine_contratto', ricId: r.id, titolo: 'Scade il contratto di affitto' });
    }
  }

  for (const p of stato.promemoria) {
    if (!p.fatto && p.data && p.data <= fine) {
      out.push({ id: 'pro-' + p.id, data: p.data, categoria: p.categoria || 'altro', tipo: 'promemoria', promId: p.id, titolo: p.titolo });
    }
  }

  // Registro della casa: fine garanzie, manutenzioni, documenti in scadenza.
  for (const s of scadenzeRegistro(stato, orizzonteGiorni, oggi)) if (s.data <= fine) out.push(s);

  return out.sort((a, b) => a.data.localeCompare(b.data));
}

/**
 * Tutte le date dei prossimi mesi, ripetizioni comprese: calcolaScadenze dà solo la prossima
 * rata di ogni spesa fissa, che basta per avvisi e panoramica ma non per i totali di ogni mese.
 */
export function calendarioScadenze(stato, orizzonteGiorni = 365) {
  const fine = addGiorni(oggiISO(), orizzonteGiorni);
  const out = calcolaScadenze(stato, orizzonteGiorni);
  for (const r of stato.ricorrenti) {
    const prima = out.find((s) => s.tipo === 'ricorrente' && s.ricId === r.id);
    if (!prima || !FREQUENZE[r.frequenza]?.mesi) continue;
    let d = prima.data;
    for (let i = 0; i < 24; i++) {
      const dopo = prossimaRicorrenza(r, addGiorni(d, 1));
      if (!dopo || dopo <= d || dopo > fine || (r.data_fine && dopo > r.data_fine)) break;
      out.push({ ...prima, id: 'ric-' + r.id + '-' + dopo, data: dopo });
      d = dopo;
    }
  }
  return out.sort((a, b) => a.data.localeCompare(b.data));
}

const tra = (g) => (g === 1 ? 'domani' : `tra ${g} giorni`);

export function calcolaAvvisi(stato) {
  const oggi = oggiISO();
  const casa = stato.casa || {};
  const av = [];

  // 1. Scadenze imminenti (pagamenti non domiciliati, fine condizioni)
  for (const s of calcolaScadenze(stato, 75)) {
    const g = giorniTra(oggi, s.data);
    if (s.tipo === 'pagamento' && !s.automatico && g <= 14) {
      av.push({
        id: s.id, livello: g < 0 ? 'urgente' : g <= 5 ? 'urgente' : 'attenzione', categoria: s.categoria,
        titolo: g < 0 ? `Pagamento scaduto da ${-g} giorni` : g === 0 ? 'Pagamento in scadenza oggi' : `Pagamento ${tra(g)}`,
        testo: `${s.titolo}: ${eur(s.importo, 2)} entro il ${dataBreve(s.data)}. Se l'hai già pagata, segnala come pagata.`,
        azione: { tipo: 'pagato', docId: s.docId, label: 'Segna come pagata' },
      });
    }
    if (s.tipo === 'fine_condizioni' && g <= 60) {
      const tlc = s.categoria === 'internet' || s.categoria === 'mobile';
      av.push({
        id: s.id, livello: g <= 15 ? 'urgente' : 'attenzione', categoria: s.categoria,
        titolo: g < 0 ? `${s.titolo}: scadute il ${dataBreve(s.data)}` : `${s.titolo} ${tra(g)}`,
        testo: tlc
          ? 'A fine promozione il canone passa di solito al prezzo di listino. È il momento di verificare il nuovo importo e, se serve, cambiare operatore.'
          : 'Dopo questa data il fornitore può applicare un nuovo prezzo: deve comunicartelo per iscritto in anticipo. Controlla posta ed email e confronta prima di accettare il rinnovo.',
        azione: { tipo: 'vai', href: '#/prezzi', label: 'Confronta il prezzo' },
      });
    }
  }

  // Registro: manutenzioni dovute e garanzie che stanno per finire.
  for (const s of calcolaScadenze(stato, 30)) {
    if (s.tipo !== 'registro') continue;
    const g = giorniTra(oggi, s.data);
    const garanzia = s.titolo.startsWith('Fine garanzia');
    if (garanzia && g < 0) continue;
    if (s.id.startsWith('dis-')) {
      if (g < 0) continue;
      av.push({
        id: s.id + '-' + s.data, livello: g <= 10 ? 'urgente' : 'attenzione', categoria: 'altro',
        titolo: g === 0 ? `${s.titolo}: è oggi` : `${s.titolo} ${tra(g)}`,
        testo: 'Se non vuoi il rinnovo, la disdetta deve arrivare entro questa data, nel modo previsto dal contratto (di solito raccomandata o PEC). Tra le lettere c\'è un modello da completare.',
        azione: { tipo: 'vai', href: '#/lettere', label: 'Prepara la disdetta' },
      });
      continue;
    }
    av.push({
      id: s.id + '-' + s.data, livello: g < 0 ? 'urgente' : 'attenzione', categoria: 'manutenzione',
      titolo: garanzia ? `${s.titolo} ${tra(g)}` : g < 0 ? `${s.titolo}: da fare da ${-g} giorni` : g === 0 ? `${s.titolo}: oggi` : `${s.titolo} ${tra(g)}`,
      testo: garanzia ? 'Se il prodotto ha un difetto, segnalalo al venditore prima di questa data.' : "Quando l'hai fatta, segna la data nel registro: calcoliamo la prossima.",
      azione: { tipo: 'vai', href: '#/registro', label: 'Apri il registro' },
    });
  }

  // Contratto di affitto in scadenza: i termini di disdetta sono lunghi
  for (const s of calcolaScadenze(stato, 400)) {
    if (s.tipo !== 'fine_contratto') continue;
    const g = giorniTra(oggi, s.data);
    if (g <= 210) {
      av.push({
        id: s.id + '-' + s.data, livello: g <= 60 ? 'urgente' : 'attenzione', categoria: 'affitto',
        titolo: g < 0 ? 'Contratto di affitto scaduto' : `Il contratto di affitto scade ${tra(g)}`,
        testo: 'Disdetta e rinnovo hanno preavvisi lunghi, spesso sei mesi: rileggi il contratto per sapere entro quando devi comunicare le tue intenzioni.',
        azione: { tipo: 'vai', href: '#/voce/affitto', label: 'Vedi contratto' },
      });
    }
  }

  for (const cat of ['luce', 'gas']) {
    const label = CATEGORIE[cat].label.toLowerCase();
    const unita = CATEGORIE[cat].unita;

    // 2. Aumento del prezzo della materia prima tra le ultime due bollette
    const [a, b] = ultimiDue(stato.documenti, cat, 'prezzo_materia');
    if (a && b) {
      const delta = (a.prezzo_materia - b.prezzo_materia) / b.prezzo_materia;
      if (delta >= 0.1) {
        av.push({
          id: `prezzo-${cat}-${a.id}`, livello: 'attenzione', categoria: cat,
          titolo: `Prezzo ${label} salito del ${num(delta * 100)}%`,
          testo: `La componente energia è passata da ${num(b.prezzo_materia, 3)} a ${num(a.prezzo_materia, 3)} €/${unita}. ${a.tipo_prezzo === 'variabile' ? 'Con un prezzo variabile segue il mercato all\'ingrosso: verifica se il rialzo è generale o solo tuo.' : 'Con un prezzo fisso un aumento indica di solito un rinnovo delle condizioni.'}`,
          azione: { tipo: 'vai', href: '#/voce/' + cat, label: 'Confronta le bollette' },
        });
      }
    } else {
      const [x, y] = ultimiDue(stato.documenti, cat, 'consumo');
      const ux = x && costoUnitarioPieno(x), uy = y && costoUnitarioPieno(y);
      if (ux && uy && (ux - uy) / uy >= 0.15) {
        av.push({
          id: `unit-${cat}-${x.id}`, livello: 'info', categoria: cat,
          titolo: `Costo per ${unita} in aumento`,
          testo: `Tutto incluso hai pagato ${num(ux, 3)} €/${unita}, contro ${num(uy, 3)} della bolletta precedente. Parte della differenza può dipendere dai costi fissi su consumi più bassi.`,
          azione: { tipo: 'vai', href: '#/voce/' + cat, label: 'Vedi andamento' },
        });
      }
    }

    // 3. Ultima bolletta su consumi stimati / con conguaglio
    const ultimo = stato.documenti.filter((d) => d.categoria === cat).sort((p, q) => (dataDoc(q) || '').localeCompare(dataDoc(p) || ''))[0];
    if (ultimo?.consumi_stimati) {
      av.push({
        id: `stima-${ultimo.id}`, livello: 'info', categoria: cat,
        titolo: `Bolletta ${label} su consumi stimati`,
        testo: 'Stai pagando una stima, non quello che hai consumato. Comunica l\'autolettura al fornitore (app, sito o numero verde): eviti conguagli a sorpresa.',
      });
    }
    if (ultimo?.conguaglio) {
      av.push({
        id: `cong-${ultimo.id}`, livello: 'info', categoria: cat,
        titolo: `Conguaglio nella bolletta ${label}`,
        testo: 'Questa bolletta riallinea stime passate con i consumi reali. Se l\'importo è alto puoi chiedere la rateizzazione al fornitore.',
      });
    }

    // 4. Bolletta mancante (bimestrale attesa)
    if (ultimo && dataDoc(ultimo) && giorniTra(dataDoc(ultimo), oggi) > 80) {
      av.push({
        id: `manca-${cat}-${dataDoc(ultimo)}`, livello: 'info', categoria: cat,
        titolo: `Manca l'ultima bolletta ${label}`,
        testo: `L'ultima che hai caricato copre fino al ${dataBreve(dataDoc(ultimo))}. Aggiungila per tenere aggiornati costi e avvisi.`,
        azione: { tipo: 'vai', href: '#/aggiungi', label: 'Carica bolletta' },
      });
    }
  }

  // 4-bis. Anomalie rispetto allo storico della casa: stesso periodo dell'anno prima,
  // oppure un addebito del condominio fuori dalla media delle rate precedenti.
  for (const cat of ['luce', 'gas', 'acqua']) {
    const docs = stato.documenti.filter((d) => d.categoria === cat && d.periodo_al && Number(d.consumo) > 0)
      .sort((p, q) => q.periodo_al.localeCompare(p.periodo_al));
    const x = docs[0];
    if (!x) continue;
    const target = addGiorni(x.periodo_al, -365);
    const y = docs.find((d) => d !== x && Math.abs(giorniTra(d.periodo_al, target)) <= 45);
    if (!y) continue;
    const mx = Number(x.consumo) / mesiCoperti(x), my = Number(y.consumo) / mesiCoperti(y);
    const delta = (mx - my) / my;
    if (delta >= 0.25) {
      const unita = CATEGORIE[cat].unita;
      av.push({
        id: `storico-${cat}-${x.id}`, livello: 'info', categoria: cat,
        titolo: `${CATEGORIE[cat].label}: consumo +${num(delta * 100)}% sull'anno prima`,
        testo: `Nell'ultima bolletta circa ${num(mx)} ${unita} al mese, contro ${num(my)} nello stesso periodo dell'anno prima. Se non è cambiato nulla in casa, controlla che i consumi non siano stimati e confronta la lettura del contatore.`,
        azione: { tipo: 'vai', href: '#/voce/' + cat, label: 'Vedi le bollette' },
      });
    }
  }
  {
    const cond = stato.documenti.filter((d) => d.categoria === 'condominio' && Number(d.importo) > 0 && dataDoc(d))
      .sort((p, q) => dataDoc(q).localeCompare(dataDoc(p)));
    if (cond.length >= 4) {
      const [x, ...prima] = cond;
      const media = prima.slice(0, 6).reduce((t, d) => t + Number(d.importo) / mesiCoperti(d), 0) / Math.min(6, prima.length);
      const ora = Number(x.importo) / mesiCoperti(x);
      if (media > 0 && ora / media >= 1.3) {
        av.push({
          id: `storico-condominio-${x.id}`, livello: 'info', categoria: 'condominio',
          titolo: `Condominio: addebito del ${num((ora / media - 1) * 100)}% sopra la media`,
          testo: `L'ultimo addebito vale circa ${eur(ora)} al mese, contro una media di ${eur(media)} nelle rate precedenti. Può essere una spesa straordinaria deliberata in assemblea: verifica il verbale o chiedi il dettaglio all'amministratore.`,
          azione: { tipo: 'vai', href: '#/lettere', label: "Scrivi all'amministratore" },
        });
      }
    }
  }

  // 5. Consumi rispetto al riferimento ARERA
  const luce = consumoAnnuo(stato, 'luce');
  if (luce?.affidabile && luce.annuo > RIFERIMENTO_ARERA.luce.annuo * 1.5) {
    av.push({
      id: `cons-luce-${Math.round(luce.annuo / 100)}`, livello: 'info', categoria: 'luce',
      titolo: 'Consumi di luce sopra il riferimento',
      testo: `Consumi circa ${num(luce.annuo)} kWh l'anno, contro i ${num(RIFERIMENTO_ARERA.luce.annuo)} del cliente tipo ARERA.${casa.riscaldamento === 'pompa_calore' ? ' Con una pompa di calore è normale stare sopra.' : ' Se in casa siete in pochi, conviene guardare scaldabagno elettrico, climatizzazione ed elettrodomestici vecchi.'}`,
    });
  }
  const gas = consumoAnnuo(stato, 'gas');
  if (gas?.affidabile && casa.riscaldamento === 'gas_autonomo' && gas.annuo > RIFERIMENTO_ARERA.gas.annuo * 1.5) {
    av.push({
      id: `cons-gas-${Math.round(gas.annuo / 100)}`, livello: 'info', categoria: 'gas',
      titolo: 'Consumi di gas sopra il riferimento',
      testo: `Circa ${num(gas.annuo)} Smc l'anno, contro i ${num(RIFERIMENTO_ARERA.gas.annuo)} del cliente tipo ARERA con riscaldamento autonomo. Zona climatica e metri quadri contano molto: prima di intervenire controlla taratura della caldaia e temperatura impostata.`,
    });
  }

  return av
    .filter((a) => !stato.avvisi_letti?.[a.id])
    .sort((x, y) => ordineLivello[x.livello] - ordineLivello[y.livello]);
}
