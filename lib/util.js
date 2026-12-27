import dns from 'node:dns/promises';
import net from 'node:net';

export const EMAIL_RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
export const isEmail = e => typeof e === 'string' && e.length <= 254 && EMAIL_RE.test(e.trim());
export const cleanEmail = e => String(e || '').trim().toLowerCase().replace(/[),.;:]+$/, '');

export function sendJson(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}

export async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body) { try { return JSON.parse(req.body); } catch { return {}; } }
  const chunks = [];
  for await (const c of req) { chunks.push(c); if (Buffer.concat(chunks).length > 1_000_000) break; }
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};
  try { return JSON.parse(raw); } catch { return {}; }
}

export async function fetchWithTimeout(url, opts = {}, ms = 10000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try { return await fetch(url, { ...opts, signal: ctrl.signal }); }
  finally { clearTimeout(t); }
}

function isPrivateIP(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) || (a === 169 && b === 254) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const low = ip.toLowerCase();
  return low === '::1' || low.startsWith('fe80') || low.startsWith('fc') || low.startsWith('fd') || low.startsWith('::ffff:127.') || low.startsWith('::ffff:10.') || low.startsWith('::ffff:192.168.');
}

// SSRF guard: only public http/https URLs
export async function assertPublicUrl(raw) {
  let u;
  try { u = new URL(raw); } catch { throw new Error('Invalid URL'); }
  if (!['http:', 'https:'].includes(u.protocol)) throw new Error('Only http/https URLs are allowed');
  const host = u.hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) throw new Error('Private host blocked');
  if (net.isIP(host)) { if (isPrivateIP(host)) throw new Error('Private IP blocked'); return u; }
  const records = await dns.lookup(host, { all: true });
  if (!records.length || records.some(r => isPrivateIP(r.address))) throw new Error('Host resolves to a private IP — blocked');
  return u;
}

export async function safeFetchText(rawUrl, { ms = 9000, maxBytes = 600_000, maxRedirects = 3 } = {}) {
  let url = rawUrl;
  for (let i = 0; i <= maxRedirects; i++) {
    const u = await assertPublicUrl(url);
    const res = await fetchWithTimeout(u.toString(), {
      redirect: 'manual',
      headers: { 'User-Agent': 'FIT-Global-Client-Hunter/1.0 (+https://freedomitinstitutions.com)', Accept: 'text/html,application/xhtml+xml' }
    }, ms);
    if ([301, 302, 303, 307, 308].includes(res.status)) {
      const loc = res.headers.get('location');
      if (!loc) return { status: res.status, url: u.toString(), text: '' };
      url = new URL(loc, u).toString();
      continue;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    return { status: res.status, url: u.toString(), text: buf.subarray(0, maxBytes).toString('utf8') };
  }
  throw new Error('Too many redirects');
}

export function extractEmails(html) {
  const found = new Map();
  const mailto = /mailto:([^"'?\s>]+)/gi;
  let m;
  while ((m = mailto.exec(html))) { const e = cleanEmail(decodeURIComponent(m[1])); if (isEmail(e)) found.set(e, 'mailto'); }
  const text = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ');
  const re = /[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  while ((m = re.exec(text))) { const e = cleanEmail(m[0]); if (isEmail(e) && !/\.(png|jpe?g|gif|svg|webp)$/i.test(e)) found.set(e, found.get(e) || 'visible text'); }
  return [...found.entries()].map(([email, via]) => ({ email, via }));
}

export function emailCategory(email) {
  const local = email.split('@')[0].toLowerCase();
  if (/^(sales|bizdev|business)/.test(local)) return 'Sales';
  if (/^(marketing|media|pr)/.test(local)) return 'Marketing';
  if (/^(support|help|service)/.test(local)) return 'Support';
  if (/^(owner|founder|ceo|director|manager|admin)/.test(local)) return 'Management';
  if (/^(info|contact|hello|office|enquiries|inquiries)/.test(local)) return 'General Business';
  return 'Other';
}
export const isRoleEmail = email => /^(info|contact|support|sales|admin|hello|office|help|enquiries|inquiries|marketing|service)@/i.test(email);

export const DISPOSABLE = new Set(['mailinator.com','tempmail.com','temp-mail.org','guerrillamail.com','10minutemail.com','yopmail.com','throwaway.email','getnada.com','maildrop.cc','sharklasers.com','dispostable.com','fakeinbox.com','trashmail.com','mintemail.com','mohmal.com','emailondeck.com','tempinbox.com','burnermail.io']);
export const FREE_MAIL = new Set(['gmail.com','yahoo.com','hotmail.com','outlook.com','aol.com','icloud.com','protonmail.com','mail.com','yandex.com']);
