// Invio email transazionali via Brevo (stessa chiave già usata dal sito).
export async function inviaEmail({ apiKey, a, oggetto, html, testo, mittente, disiscrivi, unClic, tag = 'email-lunedi' }) {
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': apiKey, 'Content-Type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { name: 'SoldiBuoni', email: mittente || 'noreply@soldibuoni.it' },
      to: [{ email: a }],
      subject: oggetto,
      htmlContent: html,
      textContent: testo,
      tags: [tag],
      ...(disiscrivi ? { headers: { 'List-Unsubscribe': `<${unClic || disiscrivi}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } } : {}),
    }),
  });
  if (!r.ok) throw new Error('Brevo ' + r.status + ': ' + (await r.text()).slice(0, 200));
}
