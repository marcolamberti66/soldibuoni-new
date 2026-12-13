// Tabelle delle pagine /dati in CSV (UTF-8, separatore virgola, decimali con il punto).
// Generate in build dagli stessi calcoli delle pagine. Licenza CC-BY 4.0: la citazione
// richiesta è indicata nella pagina di ogni tabella.
import type { APIRoute } from 'astro';
import { classificaAddizionali, classificaImu, classificaAnni, aliquotaMassima, datiAddizionale, CAPOLUOGHI, REDDITI_ESEMPIO, addizionali } from '../../../lib/capoluoghi.js';
import { storicoCarrello } from '../../../lib/inflazione-casa.js';

const cella = (v: unknown) => {
  if (v == null || (typeof v === 'number' && !Number.isFinite(v))) return '';
  const s = typeof v === 'number' ? String(Math.round(v * 1000) / 1000) : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const csv = (righe: unknown[][]) => '﻿' + righe.map((r) => r.map(cella).join(',')).join('\n') + '\n';

const TABELLE: Record<string, () => unknown[][]> = {
  'addizionali-irpef': () => {
    const ordine = classificaAddizionali(30000).map((x) => x.slug);
    return [
      ['capoluogo', 'sigla', 'regione', 'anno_delibera', 'esenzione_euro', 'aliquota_comunale_max_pct', ...REDDITI_ESEMPIO.flatMap((r) => [`comunale_${r}`, `regionale_${r}`, `totale_${r}`])],
      ...ordine.map((slug) => {
        const c = CAPOLUOGHI.find((x) => x.slug === slug)!;
        const d = datiAddizionale(slug);
        return [c.nome, c.sigla, c.regione, d.anno, d.esenzione || 0, aliquotaMassima(d),
          ...REDDITI_ESEMPIO.flatMap((r) => { const a = addizionali(slug, r); return [Math.round(a.comunale), Math.round(a.regionale), Math.round(a.totale)]; })];
      }),
    ];
  },
  'imu-seconda-casa': () => [
    ['capoluogo', 'sigla', 'regione', 'anno_prospetto', 'aliquota_sfitta_pct', 'aliquota_concordato_pct', 'rendita_stimata_80mq', 'imu_sfitta_euro', 'imu_concordato_euro'],
    ...classificaImu().map((x) => [x.nome, x.sigla, x.regione, x.annoProspetto, x.disposizione, x.concordato, x.rendita, x.imuDisposizione, x.imuConcordato]),
  ],
  'anni-stipendio-casa': () => [
    ['capoluogo', 'sigla', 'regione', 'prezzo_mq', 'prezzo_80mq', 'reddito_dipendente_medio', 'netto_stimato', 'anni_reddito_lordo', 'anni_netto', 'affitto_80mq_mese', 'quota_affitto_su_netto'],
    ...classificaAnni().map((x) => [x.nome, x.sigla, x.regione, x.prezzoMq, x.prezzo, x.reddito, x.netto, x.anniLordo, x.anniNetto, x.affittoMese, x.quotaAffittoNetto]),
  ],
  'inflazione-casa': () => [
    ['mese', 'provvisorio', 'inflazione_generale_pct', 'proprietario_euro_mese', 'proprietario_anno_prima', 'proprietario_variazione_pct', 'inquilino_euro_mese', 'inquilino_anno_prima', 'inquilino_variazione_pct'],
    ...storicoCarrello().map((c) => [c.mese, c.provvisorio ? 'si' : 'no', c.generale, c.proprietario.ora, c.proprietario.prima, c.proprietario.variazione, c.inquilino.ora, c.inquilino.prima, c.inquilino.variazione]),
  ],
};

export function getStaticPaths() {
  return Object.keys(TABELLE).map((file) => ({ params: { file } }));
}

export const GET: APIRoute = ({ params }) =>
  new Response(csv(TABELLE[params.file as string]()), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
