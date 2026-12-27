import { sendJson, readBody, safeFetchText, extractEmails, emailCategory } from '../lib/util.js';

const TECH = [
  ['WordPress', /wp-content|wp-includes|wordpress/i], ['Elementor', /elementor/i], ['WooCommerce', /woocommerce/i],
  ['Shopify', /cdn\.shopify\.com|shopify/i], ['Webflow', /webflow/i], ['Wix', /wix\.com|wixstatic/i],
  ['Squarespace', /squarespace/i], ['Divi', /et_pb_|divi/i], ['Bootstrap', /bootstrap/i], ['jQuery', /jquery/i]
];

export default async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'POST only' });
  const body = await readBody(req);
  let url = String(body.url || '').trim();
  if (!url) return sendJson(res, 400, { error: 'url required' });
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  const started = Date.now();
  let home;
  try { home = await safeFetchText(url); }
  catch (e) {
    // one retry over http if https failed
    try { home = await safeFetchText(url.replace(/^https:/i, 'http:')); }
    catch { return sendJson(res, 200, { url, reachable: false, note: 'Website could not be loaded after retry. Unreachable does not prove the site is broken; it may be temporary or blocking bots.', error: String(e.message || e), issues: [], emails: [], technologies: [] }); }
  }
  const html = home.text || '';
  const base = new URL(home.url);
  const pages = [{ url: home.url, html }];
  for (const path of ['/contact', '/contact-us', '/about']) {
    try { const p = await safeFetchText(new URL(path, base).toString(), { ms: 7000 }); if (p.status < 400 && p.text) pages.push({ url: p.url, html: p.text }); } catch {}
  }
  const emailsMap = new Map();
  for (const p of pages) for (const e of extractEmails(p.html)) if (!emailsMap.has(e.email)) emailsMap.set(e.email, { email: e.email, sourceUrl: p.url, via: e.via, category: emailCategory(e.email), confidence: 'Official Website Source', foundAt: new Date().toISOString() });

  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]?.trim() || '';
  const metaDesc = /<meta[^>]+name=["']description["'][^>]*content=["']([^"']+)["']/i.test(html);
  const h1 = (html.match(/<h1[\s>]/gi) || []).length;
  const viewport = /<meta[^>]+name=["']viewport["']/i.test(html);
  const imgs = html.match(/<img\b[^>]*>/gi) || [];
  const imgsNoAlt = imgs.filter(t => !/alt=["'][^"']+["']/i.test(t)).length;
  const structured = /application\/ld\+json/i.test(html);
  const technologies = TECH.filter(([, re]) => re.test(html)).map(([n]) => n);
  const loadMs = Date.now() - started;

  const issues = [];
  const add = (issue, evidence, severity, service) => issues.push({ issue, evidence, severity, service });
  if (base.protocol !== 'https:') add('No HTTPS', `Site loaded over ${base.protocol}`, 'High', 'Website Maintenance / Migration');
  if (!title) add('Missing page title', 'No <title> found on homepage', 'Medium', 'Technical SEO Improvements');
  if (!metaDesc) add('Missing meta description', 'No meta description tag found', 'Medium', 'Technical SEO Improvements');
  if (h1 === 0) add('Missing H1 heading', 'No H1 tag on homepage', 'Medium', 'Website Redesign');
  if (!viewport) add('No mobile viewport', 'Viewport meta tag missing; mobile layout may be poor', 'High', 'Website Redesign');
  if (imgs.length && imgsNoAlt / imgs.length > 0.5) add('Many images missing alt text', `${imgsNoAlt} of ${imgs.length} images have no alt text`, 'Low', 'Technical SEO Improvements');
  if (!structured) add('No structured data', 'No JSON-LD schema found', 'Low', 'Technical SEO Improvements');
  if (loadMs > 6000) add('Slow first response', `Homepage + pages took about ${Math.round(loadMs / 1000)}s in this check`, 'Medium', 'Website Speed Optimization');
  if (!emailsMap.size) add('No published email found', 'No email on homepage/contact/about pages checked', 'Medium', 'Landing Page Development');

  const score = Math.max(5, 100 - issues.reduce((s, i) => s + (i.severity === 'High' ? 22 : i.severity === 'Medium' ? 12 : 5), 0));
  sendJson(res, 200, {
    url: home.url, reachable: true, httpStatus: home.status, https: base.protocol === 'https:',
    title, hasMetaDescription: metaDesc, h1Count: h1, mobileViewport: viewport,
    images: imgs.length, imagesMissingAlt: imgsNoAlt, structuredData: structured,
    technologies, issues, opportunityScore: Math.min(100, issues.reduce((s, i) => s + (i.severity === 'High' ? 25 : i.severity === 'Medium' ? 15 : 7), 10)),
    healthScore: score, emails: [...emailsMap.values()], pagesChecked: pages.map(p => p.url), scannedAt: new Date().toISOString(), loadMs
  });
}
