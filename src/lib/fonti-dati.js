// Fonti comuni alle pagine /dati.
import { FONTI_STIPENDIO } from './stipendio.js';
export const FONTE_STIPENDIO_REGIONALI = FONTI_STIPENDIO.find((f) => /regionale/.test(f.t));
