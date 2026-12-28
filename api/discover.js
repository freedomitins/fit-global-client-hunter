import { sendJson, readBody, fetchWithTimeout, safeFetchText, extractEmails, isEmail, cleanEmail, emailCategory } from '../lib/util.js';

const CATEGORY_TAGS = {
  'Real Estate Agencies': '["office"="estate_agent"]',
  'Restaurants': '["amenity"="restaurant"]',
  'Dental Clinics': '["healthcare"="dentist"]',
  'Medical Clinics': '["healthcare"="clinic"]',
  'Law Firms': '["office"="lawyer"]',
  'Construction Companies': '["office"="construction"]',
  'Marketing Agencies': '["office"="advertising_agency"]',
  'Digital Agencies': '["office"="advertising_agency"]',
  'Hotels': '["tourism"="hotel"]',
  'E-commerce Stores': '["shop"]',
  'Educational Institutions': '["amenity"~"school|college|university"]',
  'Consulting Companies': '["office"="consulting"]',
  'Accounting Firms': '["office"="accountant"]',
  'Local Service Businesses': '["shop"]',
  'Interior Design Companies': '["shop"="interior_decoration"]',
  'Automotive Businesses': '["shop"~"car_repair|car"]',
  'Small and Medium Businesses': '["office"]'
};
const MIRRORS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];

function authenticity(b) {
  let s = 30; const reasons = ['Listed in OpenStreetMap with a name (+30)'];
  if (b.website) { s += 25; reasons.push('Has a website (+25)'); }
  if (b.email) { s += 20; reasons.push('Published email found (+20)'); }
  if (b.phone || b.whatsapp) { s += 10; reasons.push('Phone/WhatsApp listed (+10)'); }
  if (b.address) { s += 10; reasons.push('Address listed (+10)'); }
  if (b.category) { s += 5; reasons.push('Category matches search (+5)'); }
  return { score: Math.min(100, s), reasons, status: s >= 75 ? 'Verified Business' : s >= 55 ? 'Partially Verified' : 'Needs Review' };
}

// Explicit WhatsApp links published on the business's own website only.
// Never guessed from a plain phone number or text on the page.
export function extractWhatsApp(html) {
  const text = String(html || '').replace(/&amp;/gi, '&');
  const patterns = [
    /(?:https?:\/\/)?(?:www\.)?wa\.me\/(\+?[\d\s().-]{7,20})/gi,
    /(?:https?:\/\/)?(?:api|web)\.whatsapp\.com\/send\?[^"'\s<>]*?phone=(\+?[\d\s().-]{7,20})/gi,
    /whatsapp:\/\/send\?[^"'\s<>]*?phone=(\+?[\d\s().-]{7,20})/gi
  ];
  for (const re of patterns) {
    let m;
    while ((m = re.exec(text))) {
      let digits = m[1].replace(/\D/g, '');
      if (digits.startsWith('00')) digits = digits.slice(2);
      if (digits.length >= 10 && digits.length <= 15) return '+' + digits;
    }
  }
  return '';
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'POST only' });
  const body = await readBody(req);
  const country = String(body.country || 'United States').slice(0, 80);
  const city = String(body.city || 'New York').slice(0, 80);
  const category = String(body.category || 'Real Estate Agencies').slice(0, 80);
  const keyword = String(body.keyword || '').slice(0, 60).replace(/["\\]/g, '');
  const limit = Math.min(50, Math.max(1, Number(body.limit) || 20));
  const contactableOnly = body.contactableOnly !== false;
  const diagnostics = [];

  // 1) Geocode city
  let geo;
  try {
    const r = await fetchWithTimeout(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(city + ', ' + country)}`, { headers: { 'User-Agent': 'FIT-Global-Client-Hunter/1.0 (admin@freedomitinstitutions.com)' } }, 10000);
    const j = await r.json();
    if (!j.length) return sendJson(res, 200, { businesses: [], diagnostics: [`Nominatim: city not found for "${city}, ${country}"`], kept: 0, dropped: 0 });
    geo = j[0];
    diagnostics.push(`Nominatim: located ${geo.display_name}`);
  } catch (e) { return sendJson(res, 502, { error: 'Geocoding failed. Please retry in a minute.', diagnostics: [String(e.message || e)] }); }

  const lat = Number(geo.lat), lon = Number(geo.lon);
  const radius = 15000;
  const tag = CATEGORY_TAGS[category];
  let query;
  if (keyword) {
    const filter = `["name"~"${keyword}",i]`;
    query = `[out:json][timeout:25];(node${filter}["name"](around:${radius},${lat},${lon});way${filter}["name"](around:${radius},${lat},${lon}););out center tags 300;`;
  } else if (tag) {
    query = `[out:json][timeout:25];(node${tag}["name"](around:${radius},${lat},${lon});way${tag}["name"](around:${radius},${lat},${lon}););out center tags 300;`;
  } else {
    // Custom category: match business names containing the core words
    const generic = new Set(['companies','company','agencies','agency','firms','firm','businesses','business','services','service','the','and','&']);
    const core = category.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter(w => w && !generic.has(w));
    const pattern = (core.length ? core : [category.toLowerCase()]).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    diagnostics.push(`Custom category search: businesses with name matching "${pattern}"`);
    const keys = ['office','shop','amenity','craft','healthcare','tourism'];
    const parts = keys.flatMap(k => [`node["${k}"]["name"~"${pattern}",i](around:${radius},${lat},${lon});`, `way["${k}"]["name"~"${pattern}",i](around:${radius},${lat},${lon});`]).join('');
    query = `[out:json][timeout:25];(${parts});out center tags 300;`;
  }

  let elements = null;
  for (const mirror of MIRRORS) {
    try {
      const r = await fetchWithTimeout(mirror, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'FIT-Global-Client-Hunter/1.0' }, body: 'data=' + encodeURIComponent(query) }, 30000);
      if (!r.ok) { diagnostics.push(`Overpass ${new URL(mirror).host}: HTTP ${r.status}`); continue; }
      const j = await r.json();
      elements = j.elements || [];
      diagnostics.push(`Overpass ${new URL(mirror).host}: ${elements.length} named businesses in pool`);
      break;
    } catch (e) { diagnostics.push(`Overpass ${new URL(mirror).host}: ${e.name === 'AbortError' ? 'timeout' : e.message}`); }
  }
  if (!elements) return sendJson(res, 502, { error: 'Business source is busy right now. Please retry in a few minutes.', diagnostics });

  const seen = new Set();
  let pool = [];
  for (const el of elements) {
    const t = el.tags || {};
    const name = t.name;
    if (!name) continue;
    const website = t['contact:website'] || t.website || '';
    const domain = website ? website.replace(/^https?:\/\//i, '').split('/')[0].toLowerCase() : '';
    const key = (name.toLowerCase() + '|' + domain);
    if (seen.has(key)) continue; seen.add(key);
    const email = cleanEmail(t['contact:email'] || t.email || '');
    const whatsapp = t['contact:whatsapp'] || t.whatsapp || '';
    pool.push({
      name, category, city, country,
      address: [t['addr:housenumber'], t['addr:street'], t['addr:city'], t['addr:postcode']].filter(Boolean).join(' '),
      website, phone: t['contact:phone'] || t.phone || '', whatsapp,
      whatsappSource: whatsapp ? 'OpenStreetMap directory tag' : '',
      email: isEmail(email) ? email : '', emailSource: isEmail(email) ? 'OpenStreetMap directory tag' : '', emailConfidence: isEmail(email) ? 'Trusted Business Directory' : '',
      source: 'OpenStreetMap', sourceUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
      collectedAt: new Date().toISOString()
    });
  }

  // 2) Enrich official websites for published emails AND explicit WhatsApp
  // links. Non-contactable businesses first (so WhatsApp-only leads are kept),
  // then contactable ones missing a channel (so both email + WhatsApp show).
  const contactable = b => Boolean(b.email || b.whatsapp);
  {
    const candidates = pool
      .filter(b => b.website && (!b.email || !b.whatsapp))
      .sort((a, b) => (contactable(a) - contactable(b)))
      .slice(0, 30);
    let enrichedEmails = 0, enrichedWhatsApp = 0;
    const deadline = Date.now() + 40000;
    for (let i = 0; i < candidates.length && Date.now() < deadline; i += 6) {
      await Promise.all(candidates.slice(i, i + 6).map(async b => {
        try {
          const home = await safeFetchText(b.website.startsWith('http') ? b.website : 'https://' + b.website, { ms: 7000 });
          let emails = extractEmails(home.text);
          let wa = extractWhatsApp(home.text);
          let emailSrc = home.url, waSrc = home.url;
          if ((!emails.length && !b.email) || (!wa && !b.whatsapp)) {
            try {
              const c = await safeFetchText(new URL('/contact', home.url).toString(), { ms: 6000 });
              if (!emails.length) { emails = extractEmails(c.text); emailSrc = c.url; }
              if (!wa) { wa = extractWhatsApp(c.text); waSrc = c.url; }
            } catch {}
          }
          if (!b.email && emails.length) { b.email = emails[0].email; b.emailSource = emailSrc; b.emailConfidence = 'Official Website Source'; b.emailCategory = emailCategory(b.email); enrichedEmails++; }
          if (!b.whatsapp && wa) { b.whatsapp = wa; b.whatsappSource = waSrc; enrichedWhatsApp++; }
        } catch {}
      }));
    }
    diagnostics.push(`Website enrichment: checked official websites, found ${enrichedEmails} published emails and ${enrichedWhatsApp} WhatsApp links`);
  }

  pool.sort((a, b) => (contactable(b) - contactable(a)) || ((b.website ? 1 : 0) - (a.website ? 1 : 0)));
  const keptAll = contactableOnly ? pool.filter(contactable) : pool;
  const dropped = pool.length - keptAll.length;
  const businesses = keptAll.slice(0, limit).map(b => ({ ...b, authenticity: authenticity(b) }));
  diagnostics.push(contactableOnly ? `Kept ${businesses.length} contactable, dropped ${dropped} without published email/WhatsApp` : `Showing ${businesses.length} businesses`);
  sendJson(res, 200, { businesses, kept: businesses.length, dropped, poolSize: pool.length, diagnostics });
}
