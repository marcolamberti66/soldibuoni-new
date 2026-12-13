// ─────────────────────────────────────────────────────────────
// La tua città (#/citta): addizionali IRPEF, IMU, prezzi OMI e inflazione
// della casa per il capoluogo della casa. Stessi dati e calcoli delle
// pagine /dati del sito (src/lib/capoluoghi.js, src/lib/inflazione-casa.js).
// Caricata a parte: i dati dei 109 capoluoghi non pesano sul resto dell'app.
// ─────────────────────────────────────────────────────────────
import { useState } from 'react';
import { CAPOLUOGHI, addizionali, datiAddizionale, aliquotaMassima, imuSecondaCasa, anniPerCasa, REDDITI_ESEMPIO,
  IMU_RIVALUTAZIONE, IMU_MOLTIPLICATORE, IMU_RIDUZIONE_CONCORDATO, MQ_CASA } from '../../lib/capoluoghi.js';
import { carrelloCasa, meseTesto } from '../../lib/inflazione-casa.js';
import { RENDITE_CAPOLUOGHI } from '../../data/rendite-capoluoghi.js';
import { PREZZI_CAPOLUOGHI, FONTE_OMI_CAPOLUOGHI } from '../../data/prezzi-capoluoghi.js';
import { FONTE_IMU } from '../../data/imu-capoluoghi.js';
import { FONTE_ADDIZIONALI } from '../../data/addizionali-comunali.js';
import { eur, num } from '../../casa/model.js';
import { usoDi } from '../../data/affitti.js';
import { Campo } from './ui.jsx';
import { Testata } from './Aggiungi.jsx';

const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '');
export const capoluogoDi = (citta) => CAPOLUOGHI.find((c) => norm(c.nome) === norm(citta)) || null;
const pct = (n, d = 2) => (n == null ? '—' : num(n, d).replace(/,?0+$/, '') + '%');

export default function DatiCitta({ stato, vai }) {
  const casa = stato.casa || {};
  const uso = usoDi(casa);
  const [slug, setSlug] = useState(() => capoluogoDi(casa.citta)?.slug || '');
  const c = CAPOLUOGHI.find((x) => x.slug === slug);
  const mq = Number(casa.mq) > 0 ? Number(casa.mq) : MQ_CASA;
  const inf = carrelloCasa();

  let imu = null, add = null, omi = null, anni = null;
  if (c) {
    imu = imuSecondaCasa(c.slug);
    const r = RENDITE_CAPOLUOGHI[c.slug];
    if (imu && !imu.esclusa && r) {
      const base = r.renditaMq * mq * IMU_RIVALUTAZIONE * IMU_MOLTIPLICATORE;
      imu.stimaSfitta = imu.disposizione != null ? base * imu.disposizione / 100 : null;
      imu.stimaConcordato = imu.concordato != null ? base * imu.concordato / 100 * IMU_RIDUZIONE_CONCORDATO : null;
    }
    add = { d: datiAddizionale(c.slug), righe: REDDITI_ESEMPIO.map((r) => ({ r, ...addizionali(c.slug, r) })) };
    omi = PREZZI_CAPOLUOGHI[c.slug] || null;
    anni = anniPerCasa(c.slug);
  }

  return (
    <section className="ca-page">
      <Testata titolo="La tua città" sotto="Tasse locali, prezzi delle case e spese della casa, dai dati pubblici." onIndietro={() => vai('pratiche')} />

      <Campo label="Capoluogo">
        <select value={slug} onChange={(e) => setSlug(e.target.value)}>
          <option value="">Scegli il capoluogo</option>
          {CAPOLUOGHI.map((x) => <option key={x.slug} value={x.slug}>{x.nome} ({x.sigla})</option>)}
        </select>
      </Campo>
      {!c && casa.citta && <p className="ca-muted small">«{casa.citta}» non è un capoluogo di provincia: per ora abbiamo i dati dei {CAPOLUOGHI.length} capoluoghi. Puoi scegliere il più vicino.</p>}

      {c && (<>
        <section className="ca-dash-s" aria-labelledby="dc-imu">
          <h2 className="ca-h2" id="dc-imu">IMU {FONTE_IMU.anno}</h2>
          <div className="ca-card">
            {imu?.esclusa ? <p>A {c.nome} {imu.esclusa}.</p> : !imu ? <p className="ca-muted">Aliquote non disponibili.</p> : (<>
              {uso === 'principale' && <p>Se questa è la tua abitazione principale non paghi l'IMU, salvo le categorie A/1, A/8 e A/9. Le aliquote qui sotto valgono per una seconda casa o una casa affittata.</p>}
              <div className="ca-rend-dett"><dl>
                <div><dt>Aliquota casa sfitta</dt><dd className="num">{pct(imu.disposizione)}</dd></div>
                <div><dt>Aliquota canone concordato</dt><dd className="num">{pct(imu.concordato)}</dd></div>
                {imu.stimaSfitta != null && <div><dt>Stima per {num(mq)} m², sfitta</dt><dd className="num">{eur(imu.stimaSfitta)} l'anno</dd></div>}
                {imu.stimaConcordato != null && <div><dt>Stima per {num(mq)} m², concordato</dt><dd className="num">{eur(imu.stimaConcordato)} l'anno</dd></div>}
              </dl></div>
              {imu.nota && <p className="ca-muted small">Nel prospetto: {imu.nota}.</p>}
              <p className="ca-muted small">Aliquote dal prospetto {imu.annoProspetto} del comune ({FONTE_IMU.nome}){imu.annoProspetto < FONTE_IMU.anno ? `: il prospetto ${FONTE_IMU.anno} non c'è, valgono le aliquote dell'anno prima` : ''}. La stima usa la rendita catastale media al m² delle abitazioni di {c.nome}{Number(casa.mq) > 0 ? ' e i metri quadri della tua casa' : ` e ${MQ_CASA} m²`}: nostro calcolo. Per l'importo esatto serve la rendita della tua visura catastale.</p>
            </>)}
          </div>
        </section>

        <section className="ca-dash-s" aria-labelledby="dc-add">
          <h2 className="ca-h2" id="dc-add">Addizionali IRPEF {FONTE_ADDIZIONALI.anno}</h2>
          <div className="ca-card">
            <div className="ca-rend-dett"><dl>
              {add.righe.map((x) => <div key={x.r}><dt>Con {eur(x.r)} di reddito imponibile</dt><dd className="num">{eur(x.totale)} l'anno</dd></div>)}
            </dl></div>
            <p className="ca-muted small">Comunale più regionale. Aliquota comunale {add.d.nonApplica ? 'non applicata' : pct(aliquotaMassima(add.d))}{add.d.esenzione ? `, esenzione fino a ${eur(add.d.esenzione)}` : ''}, delibera {add.d.anno}. Fonte: {FONTE_ADDIZIONALI.nome}; calcolo nostro, senza esenzioni per ISEE o invalidità.</p>
          </div>
        </section>

        {omi && (
          <section className="ca-dash-s" aria-labelledby="dc-omi">
            <h2 className="ca-h2" id="dc-omi">Prezzi delle case</h2>
            <div className="ca-card">
              <div className="ca-rend-dett"><dl>
                <div><dt>Compravendita, media comunale</dt><dd className="num">{eur(omi.prezzoMq)} al m²</dd></div>
                <div><dt>Affitto, media comunale</dt><dd className="num">{eur(omi.affittoMq, 1)} al m² al mese</dd></div>
                {anni && <div><dt>Anni di reddito per {MQ_CASA} m²</dt><dd className="num">{num(anni.anniLordo, 1)}</dd></div>}
              </dl></div>
              <p className="ca-muted small">Fonte: {FONTE_OMI_CAPOLUOGHI.nome}, quotazioni {FONTE_OMI_CAPOLUOGHI.periodo}, licenza <a href={FONTE_OMI_CAPOLUOGHI.licenzaUrl} target="_blank" rel="noopener">{FONTE_OMI_CAPOLUOGHI.licenza}</a>. Medie delle zone del comune: nostro calcolo, la zona della casa può cambiare molto il valore.</p>
            </div>
          </section>
        )}

        <p><a className="ca-link" href={`/dati/citta/${c.slug}`}>Tutti i dati di {c.nome} e il confronto con gli altri capoluoghi</a></p>
      </>)}

      <section className="ca-dash-s" aria-labelledby="dc-inf">
        <h2 className="ca-h2" id="dc-inf">Inflazione della casa</h2>
        <div className="ca-card">
          <p>A {meseTesto(inf.mese)}{inf.provvisorio ? ' (stima provvisoria)' : ''} le spese correnti della casa costano il <b className="num">{num(Math.abs(inf.proprietario.variazione), 1)}% {inf.proprietario.variazione >= 0 ? 'in più' : 'in meno'}</b> di un anno prima, con un'inflazione generale del {num(inf.generale, 1)}%: per una famiglia media in casa di proprietà sono {eur(Math.abs(inf.proprietario.diff))} al mese {inf.proprietario.diff >= 0 ? 'in più' : 'in meno'}.</p>
          <p className="ca-muted small">Dato nazionale. Nostro calcolo su prezzi al consumo e spesa media delle famiglie ISTAT. <a href="/dati/inflazione-casa">Metodo e serie mensile</a>.</p>
        </div>
      </section>
    </section>
  );
}
