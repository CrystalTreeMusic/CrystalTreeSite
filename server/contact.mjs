// Receives the inquiry form and emails it to you through Resend.
// Settings live in your host's "Environment variables", never in the website's files:
//   RESEND_API_KEY   the key from resend.com
//   BOOKING_EMAIL    where inquiries should arrive
//   FROM_EMAIL       optional, e.g. "Crystal Tree <website@crystaltreemusic.com>" once your domain is verified in Resend
const LIMITS = { type: 60, name: 100, email: 200, organization: 150, date: 10, location: 150, budget: 80, message: 4000 };
const hits = new Map(); // a light brake per server instance: 5 messages in 10 minutes per visitor
const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
const line = v => v.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ').trim(); // one line only: nothing can slip into the email's headers

export async function contact(request) {
  if (request.method !== 'POST') return reply(405, { error: 'Send the form from the website.' });
  // only our own pages may post here
  const origin = request.headers.get('origin'), host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (origin) { let ok = false; try { ok = new URL(origin).host === host; } catch { } if (!ok) return reply(403, { error: 'Send the form from the website.' }); }
  if (!/^application\/json\b/i.test(request.headers.get('content-type') || '')) return reply(415, { error: 'Send the form from the website.' });
  const raw = await request.text(); if (raw.length > 12000) return reply(413, { error: 'That message is too long. Shorten it and send again.' });
  let body; try { body = JSON.parse(raw); } catch { return reply(400, { error: 'Your message was not sent. Reload the page and try again.' }); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return reply(400, { error: 'Your message was not sent. Reload the page and try again.' });

  // robots fill the hidden field or answer instantly. They are told it worked, and nothing is sent.
  if (String(body.website || '') || !(Number(body.elapsed) > 2500)) return reply(200, { ok: true });

  const d = {}; for (const [k, max] of Object.entries(LIMITS)) { const v = String(body[k] ?? ''); d[k] = (k === 'message' ? v.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim() : line(v)).slice(0, max); }
  const fields = {};
  if (!d.type) fields.type = 'Choose what this is about.';
  if (!d.name) fields.name = 'Enter your name.';
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]{2,}$/.test(d.email)) fields.email = 'Enter a complete email address.';
  if (d.date && (!/^\d{4}-\d{2}-\d{2}$/.test(d.date) || Number.isNaN(Date.parse(d.date)))) fields.date = 'Choose the event date again.';
  if (d.message.length < 10) fields.message = 'Add a little more detail.';
  if (Object.keys(fields).length) return reply(422, { error: 'Check the fields marked above.', fields });

  const who = (request.headers.get('x-forwarded-for') || request.headers.get('x-nf-client-connection-ip') || 'unknown').split(',')[0].trim(), t = Date.now(), seen = (hits.get(who) || []).filter(x => t - x < 600000);
  if (seen.length >= 5) return reply(429, { error: 'Several messages arrived in a short time. Wait ten minutes and try again.' });
  if (hits.size > 5000) hits.clear(); hits.set(who, [...seen, t]);

  const { RESEND_API_KEY: key, BOOKING_EMAIL: to, FROM_EMAIL: from } = process.env;
  if (!key || !to) { console.error('Contact form: set RESEND_API_KEY and BOOKING_EMAIL in your host\u2019s environment variables.'); return reply(503, { error: 'The form is not connected yet.' }); }
  const text = [['Inquiry', d.type], ['Name', d.name], ['Email', d.email], ['Organization', d.organization], ['Event date', d.date], ['Event location', d.location], ['Budget', d.budget]].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n') + `\n\n${d.message}\n\nReply to this email to answer ${d.name} directly.`;
  try {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(12000), headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' }, body: JSON.stringify({ from: from || 'Crystal Tree website <onboarding@resend.dev>', to: [to], reply_to: d.email, subject: `${d.type}: ${d.name}${d.location ? `, ${d.location}` : ''}`.slice(0, 180), text }) });
    if (!r.ok) { console.error('Contact form: Resend answered', r.status, (await r.text()).slice(0, 400)); return reply(502, { error: 'Your message was not sent. Try again in a minute.' }); }
  } catch (e) { console.error('Contact form:', e?.message); return reply(502, { error: 'Your message was not sent. Try again in a minute.' }); }
  return reply(200, { ok: true });
}
