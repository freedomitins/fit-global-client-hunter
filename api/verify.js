import { sendJson, readBody, isEmail, cleanEmail, isRoleEmail, emailCategory, DISPOSABLE, FREE_MAIL, fetchWithTimeout } from '../lib/util.js';

async function mxCheck(domain) {
  try {
    const r = await fetchWithTimeout(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=MX`, { headers: { accept: 'application/dns-json' } }, 6000);
    const j = await r.json();
    if (j.Status === 3) return { exists: false, mx: [] };
    const mx = (j.Answer || []).filter(a => a.type === 15).map(a => a.data);
    return { exists: true, mx };
  } catch { return { exists: null, mx: [] }; }
}

async function zeroBounce(email) {
  const key = process.env.ZEROBOUNCE_API_KEY;
  if (!key) return null;
  const r = await fetchWithTimeout(`https://api.zerobounce.net/v2/validate?api_key=${encodeURIComponent(key)}&email=${encodeURIComponent(email)}`, {}, 10000);
  const j = await r.json();
  if (j.error) return { providerError: j.error };
  return j;
}

async function verifyOne(raw) {
  const email = cleanEmail(raw);
  const base = { email, category: isEmail(email) ? emailCategory(email) : null, roleBased: isRoleEmail(email), provider: 'built-in checks', checkedAt: new Date().toISOString() };
  if (!isEmail(email)) return { ...base, status: 'INVALID', reason: 'Email format is not valid.' };
  const domain = email.split('@')[1];
  if (DISPOSABLE.has(domain)) return { ...base, status: 'DISPOSABLE', reason: 'Disposable/temporary email domain. Excluded from outreach.' };

  const zb = await zeroBounce(email).catch(e => ({ providerError: String(e.message || e) }));
  if (zb && !zb.providerError && zb.status) {
    const sub = (zb.sub_status || '').toLowerCase();
    const map = { valid: 'VALID', invalid: 'INVALID', 'catch-all': 'CATCH-ALL', unknown: 'UNKNOWN', spamtrap: 'RISKY', abuse: 'RISKY', do_not_mail: 'RISKY' };
    let status = map[zb.status] || 'UNKNOWN';
    if (status === 'VALID' && ['spamtrap', 'abuse', 'do_not_mail', 'role_based_catch_all'].includes(sub)) status = 'RISKY';
    return { ...base, status, subStatus: zb.sub_status || '', provider: 'ZeroBounce', reason: `ZeroBounce: ${zb.status}${zb.sub_status ? ' / ' + zb.sub_status : ''}.` };
  }

  const { exists, mx } = await mxCheck(domain);
  if (exists === false) return { ...base, status: 'INVALID', reason: 'Domain does not exist (NXDOMAIN).' };
  if (exists && mx.length === 0) return { ...base, status: 'INVALID', reason: 'Domain has no MX mail records.' };
  if (FREE_MAIL.has(domain)) return { ...base, status: 'RISKY', reason: 'Free-mail domain (e.g. Gmail). Not a verified business mailbox.' };
  return { ...base, status: 'UNKNOWN', reason: process.env.ZEROBOUNCE_API_KEY ? 'ZeroBounce could not confirm this mailbox (provider returned no verdict, or credits may be exhausted). Treat as UNKNOWN — do not send.' : 'Syntax OK and domain MX found, but mailbox is NOT confirmed. Connect ZeroBounce (ZEROBOUNCE_API_KEY) for true VALID/INVALID. MX is a domain check, not mailbox proof.', mxFound: mx.length > 0, providerNote: zb?.providerError ? `ZeroBounce error: ${zb.providerError}` : undefined };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'POST only' });
  const body = await readBody(req);
  let emails = Array.isArray(body.emails) ? body.emails : (body.email ? [body.email] : []);
  emails = [...new Set(emails.map(cleanEmail).filter(Boolean))].slice(0, 100);
  if (!emails.length) return sendJson(res, 400, { error: 'Provide email or emails[]' });
  const results = [];
  for (const e of emails) results.push(await verifyOne(e));
  sendJson(res, 200, { results, zerobounceConfigured: Boolean(process.env.ZEROBOUNCE_API_KEY) });
}
