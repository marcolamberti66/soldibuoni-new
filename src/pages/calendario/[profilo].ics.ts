// Calendari sottoscrivibili: /calendario/<profilo>.ics. Generati in build dal file delle scadenze.
import type { APIRoute } from 'astro';
import { PROFILI, ZONE, AGGIORNATO, perProfilo } from '../../data/scadenze.js';
import { calendario } from '../../lib/ics.js';

const FEED = [
  ...PROFILI.map((p) => ({ id: p.id, nome: `Casa: ${p.breve} (SoldiBuoni)`, descrizione: `Scadenze della casa per: ${p.t.toLowerCase()}. Ogni data con la sua fonte.` })),
  ...ZONE.map((z) => ({ id: `riscaldamento-${z.id}`, nome: `Riscaldamento ${z.t.toLowerCase()} (SoldiBuoni)`, descrizione: `Accensione e spegnimento degli impianti in ${z.t.toLowerCase()}, DPR 74/2013.` })),
];

export function getStaticPaths() {
  return FEED.map((f) => ({ params: { profilo: f.id }, props: f }));
}

export const GET: APIRoute = ({ props }) => {
  const f = props as (typeof FEED)[number];
  const body = calendario({ nome: f.nome, descrizione: f.descrizione, scadenze: perProfilo(f.id), aggiornato: AGGIORNATO, profilo: f.id });
  return new Response(body, { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
};
