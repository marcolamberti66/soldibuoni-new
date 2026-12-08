// Calendario iCalendar (RFC 5545) da un elenco di scadenze. Eventi di un giorno intero, UID stabili
// (così i calendari sottoscritti aggiornano invece di duplicare), promemoria due giorni prima.
const SITO = 'https://soldibuoni.it';

const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
// Righe di massimo 75 byte, continuazione con uno spazio (RFC 5545, 3.1).
function piega(riga) {
  const out = [];
  let cur = '', bytes = 0;
  for (const ch of riga) {
    const b = Buffer.byteLength(ch);
    if (bytes + b > (out.length ? 74 : 75)) { out.push(cur); cur = ''; bytes = 0; }
    cur += ch; bytes += b;
  }
  out.push(cur);
  return out.join('\r\n ');
}
const giorno = (iso) => iso.replace(/-/g, '');
const dopo = (iso) => new Date(Date.parse(iso + 'T12:00:00Z') + 86400000).toISOString().slice(0, 10);

export function calendario({ nome, descrizione, scadenze, aggiornato, profilo }) {
  const stamp = giorno(aggiornato) + 'T080000Z';
  const righe = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SoldiBuoni//Scadenze della casa//IT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    `X-WR-CALNAME:${esc(nome)}`, `X-WR-CALDESC:${esc(descrizione)}`, 'X-WR-TIMEZONE:Europe/Rome',
    'REFRESH-INTERVAL;VALUE=DURATION:P1D', 'X-PUBLISHED-TTL:P1D',
  ];
  for (const s of scadenze) {
    const link = `${SITO}${s.href.includes('#') ? s.href.replace('#', '?da=calendario#') : s.href + '?da=calendario'}`;
    const testo = `${s.d}\n\nRegola: ${s.regola}.\nFonte: ${s.fonte}\n\nApprofondisci: ${link}\nTutte le scadenze: ${SITO}/scadenze-casa?da=calendario\n\nSoldiBuoni, la redazione. Nessuno ci paga per consigliarti un fornitore.`;
    righe.push(
      'BEGIN:VEVENT', `UID:${s.id}@soldibuoni.it`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${giorno(s.data)}`, `DTEND;VALUE=DATE:${giorno(dopo(s.data))}`,
      `SUMMARY:${esc(s.t)}`, `DESCRIPTION:${esc(testo)}`, `URL:${link}`, 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(s.t)}`, 'TRIGGER:-P2D', 'END:VALARM',
      'END:VEVENT',
    );
  }
  righe.push('END:VCALENDAR');
  return righe.map(piega).join('\r\n') + '\r\n';
}
