'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const today = () => new Date().toISOString().slice(0, 10);
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };

const DEFAULTS = {
  leads: [], drafts: [], verifications: [], suppression: [],
  settings: { customService: '', finder: { country: 'United States', city: 'New York', customCity: '', category: 'Real Estate Agencies', customCategory: '' }, name: '', email: '', title: 'Web Designer & WordPress Expert', institution: 'Freedom IT Institutions', website: 'https://freedomitinstitutions.com', dailyCap: 300, follow1: 5, follow2: 7 },
  progress: {}
};
let S;
try { S = { ...structuredClone(DEFAULTS), ...JSON.parse(localStorage.getItem('fgh_v1') || '{}') }; S.settings = { ...DEFAULTS.settings, ...(S.settings || {}) }; S.settings.finder = { ...DEFAULTS.settings.finder, ...((S.settings||{}).finder || {}) }; }
catch { S = structuredClone(DEFAULTS); }
const save = () => { localStorage.setItem('fgh_v1', JSON.stringify(S)); updateWaNavCount(); };
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.style.display = 'block'; setTimeout(() => t.style.display = 'none', 3400); }
async function api(path, body) {
  const r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || ('HTTP ' + r.status));
  return j;
}
const STATUSES = ['New','Business Verified','Website Analyzed','Email Found','Email Verified','Ready for Outreach','Contacted','Replied','Interested','Meeting Scheduled','Proposal Sent','Negotiation','Converted','Not Interested','Lost'];
const COUNTRIES = ['United States','United Kingdom','Canada','Australia','Germany','France','Netherlands','Switzerland','New Zealand','Ireland','United Arab Emirates','Saudi Arabia','Singapore','Bangladesh'];
const CATEGORIES = ['Real Estate Agencies','Restaurants','Dental Clinics','Medical Clinics','Law Firms','Construction Companies','Marketing Agencies','Digital Agencies','Hotels','E-commerce Stores','Educational Institutions','Consulting Companies','Accounting Firms','Local Service Businesses','Interior Design Companies','Automotive Businesses','Small and Medium Businesses'];

const CITIES = {
  'United States': ['New York','Los Angeles','Chicago','Houston','Miami','Dallas','Atlanta','Seattle','San Francisco','Boston','Denver','Phoenix'],
  'United Kingdom': ['London','Manchester','Birmingham','Leeds','Glasgow','Edinburgh','Bristol','Liverpool','Sheffield','Newcastle'],
  'Canada': ['Toronto','Vancouver','Montreal','Calgary','Ottawa','Edmonton','Winnipeg','Quebec City','Hamilton','Kitchener'],
  'Australia': ['Sydney','Melbourne','Brisbane','Perth','Adelaide','Gold Coast','Canberra','Newcastle','Wollongong','Geelong'],
  'Germany': ['Berlin','Munich','Hamburg','Cologne','Frankfurt','Stuttgart','Düsseldorf','Leipzig','Dortmund','Essen'],
  'France': ['Paris','Lyon','Marseille','Toulouse','Nice','Nantes','Bordeaux','Lille','Strasbourg','Montpellier'],
  'Netherlands': ['Amsterdam','Rotterdam','The Hague','Utrecht','Eindhoven','Groningen','Tilburg','Almere','Breda','Nijmegen'],
  'Switzerland': ['Zurich','Geneva','Basel','Bern','Lausanne','Winterthur','Lucerne','St. Gallen','Lugano','Biel'],
  'New Zealand': ['Auckland','Wellington','Christchurch','Hamilton','Tauranga','Dunedin','Palmerston North','Napier','Rotorua','Whangarei'],
  'Ireland': ['Dublin','Cork','Galway','Limerick','Waterford','Drogheda','Dundalk','Swords','Bray','Navan'],
  'United Arab Emirates': ['Dubai','Abu Dhabi','Sharjah','Ajman','Ras Al Khaimah','Fujairah','Al Ain','Umm Al Quwain'],
  'Saudi Arabia': ['Riyadh','Jeddah','Dammam','Mecca','Medina','Khobar','Dhahran','Tabuk','Abha','Taif'],
  'Singapore': ['Singapore'],
  'Bangladesh': ['Dhaka','Chattogram','Khulna','Rajshahi','Sylhet','Barishal','Cumilla','Narayanganj','Rangpur','Mymensingh']
};
const CUSTOM_CITY = '__custom_city', CUSTOM_CAT = '__custom_cat';
function cityOptions(country, selected) {
  const list = CITIES[country] || [];
  return list.map(c => `<option ${c === selected ? 'selected' : ''}>${c}</option>`).join('')
    + `<option value="${CUSTOM_CITY}" ${selected === CUSTOM_CITY ? 'selected' : ''}>✍ নিজের শহর লিখুন (Custom)</option>`;
}
function categoryOptions(selected) {
  return CATEGORIES.map(c => `<option ${c === selected ? 'selected' : ''}>${c}</option>`).join('')
    + `<option value="${CUSTOM_CAT}" ${selected === CUSTOM_CAT ? 'selected' : ''}>✍ নিজের Category লিখুন (Custom)</option>`;
}
function persistFinder() {
  const f = S.settings.finder;
  f.country = $('#fCountry')?.value || f.country;
  f.city = $('#fCity')?.value || f.city;
  f.customCity = ($('#fCustomCity')?.value || '').trim() || f.customCity;
  f.category = $('#fCat')?.value || f.category;
  f.customCategory = ($('#fCustomCat')?.value || '').trim() || f.customCategory;
  save();
}
function finderCountryChanged() {
  const country = $('#fCountry').value;
  const first = (CITIES[country] || [])[0] || CUSTOM_CITY;
  $('#fCity').innerHTML = cityOptions(country, first);
  $('#fCity').value = first;
  toggleFinderCustom();
  persistFinder();
}
function toggleFinderCustom() {
  const cityCustom = $('#fCity')?.value === CUSTOM_CITY;
  const catCustom = $('#fCat')?.value === CUSTOM_CAT;
  const cw = $('#fCustomCityWrap'), kw = $('#fCustomCatWrap');
  if (cw) cw.style.display = cityCustom ? 'block' : 'none';
  if (kw) kw.style.display = catCustom ? 'block' : 'none';
  persistFinder();
}
function resolveFinderCity() {
  if ($('#fCity').value !== CUSTOM_CITY) return $('#fCity').value;
  return ($('#fCustomCity')?.value || '').trim();
}
function resolveFinderCategory() {
  if ($('#fCat').value !== CUSTOM_CAT) return $('#fCat').value;
  return ($('#fCustomCat')?.value || '').trim();
}
const SERVICES = ['WordPress Development','Elementor Website Design','Website Redesign','Landing Page Development','WooCommerce Development','Website Speed Optimization','Website Maintenance','Website Migration'];
const CUSTOM_SERVICE = '__custom';
function serviceOptions() {
  return SERVICES.map(sv => `<option>${sv}</option>`).join('') + `<option value="${CUSTOM_SERVICE}">✍ নিজের Service লিখুন (Custom)</option>`;
}
function customServiceField(prefix) {
  return `<div id="${prefix}CustomWrap" style="display:none"><label>আপনার Service title লিখুন</label><input id="${prefix}CustomService" value="${esc(S.settings.customService || '')}" placeholder="যেমন: Restaurant Website Design" oninput="customServiceTyped('${prefix}')"></div>`;
}
function toggleCustomService(prefix) {
  const sel = document.getElementById(prefix + 'Service'), wrap = document.getElementById(prefix + 'CustomWrap');
  if (!sel || !wrap) return;
  const isCustom = sel.value === CUSTOM_SERVICE;
  wrap.style.display = isCustom ? 'block' : 'none';
  if (isCustom) document.getElementById(prefix + 'CustomService')?.focus();
}
function resolveService(prefix) {
  const sel = document.getElementById(prefix + 'Service');
  if (!sel) return SERVICES[0];
  if (sel.value !== CUSTOM_SERVICE) return sel.value;
  const typed = (document.getElementById(prefix + 'CustomService')?.value || '').trim();
  if (typed) { S.settings.customService = typed; save(); return typed; }
  return 'website design and development';
}
function customServiceTyped(prefix) {
  const typed = (document.getElementById(prefix + 'CustomService')?.value || '').trim();
  if (typed) { S.settings.customService = typed; save(); }
  if (prefix === 'c') composeServiceChanged(false);
}


const ICONS={
home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
start:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
dashboard:'<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-8"/><path d="M22 20H2"/>',
finder:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a15 15 0 0 1 0 18"/><path d="M12 3a15 15 0 0 0 0 18"/>',
scanner:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/><path d="M8 11h6"/><path d="M11 8v6"/>',
verify:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/><path d="m16 19 2 2 4-4"/>',
writer:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
whatsapp:'<path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5Z"/><path d="M9 8.8c.3 2.4 2.8 4.9 5.2 5.2l1.3-1.3 2.2.9c-.2 1.3-1.2 2.1-2.5 2-4.3-.5-7.2-3.4-7.7-7.7-.1-1.3.7-2.3 2-2.5l.9 2.2L9 8.8Z"/>',
crm:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 15.2c2.4.3 4 1.9 4.5 4.3"/>',
followups:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5"/><path d="M9 2h6"/>',
academy:'<path d="m2 9 10-5 10 5-10 5Z"/><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5"/><path d="M22 9v5"/>',
roadmap:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14"/><path d="M15 6v14"/>',
templates:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8"/><path d="M8 12h8"/><path d="M8 16h5"/>',
calculator:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7h7"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01"/>',
glossary:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5Z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
integrations:'<path d="M9 2v6"/><path d="M15 2v6"/><path d="M5 8h14v3a7 7 0 0 1-14 0Z"/><path d="M12 18v4"/>',
settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>',
shield:'<path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6Z"/><path d="m9 12 2 2 4-4"/>',
mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
building:'<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/><path d="M10 21v-3h4v3"/>'};
const icon=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]||''}</svg>`;

const VIEWS = [
  ['home','Home'],['start','শুরু করুন এখানে'],['dashboard','Dashboard'],['finder','Global Lead Finder'],
  ['scanner','Website Scanner'],['verify','Email Verification'],['writer','AI Email Writer'],
  ['crm','Smart CRM'],['whatsapp','WhatsApp Lead'],['followups','Follow-up Manager'],['academy','Academy'],['roadmap','90-Day Roadmap'],
  ['templates','Templates'],['calculator','Price Calculator'],['glossary','সহজ ভাষায়'],
  ['integrations','API Integrations'],['settings','Settings']
];
let current = 'home';
function waLeadCount() { return S.leads.filter(l => (l.whatsapp || '').trim()).length; }
function updateWaNavCount() {
  const el = document.getElementById('waNavCount');
  if (el) el.textContent = waLeadCount();
}
function renderNav() {
  $('#nav').innerHTML = VIEWS.map(([id, label]) => {
    const action = id === 'crm' ? "goCrm('all')" : id === 'whatsapp' ? "goCrm('whatsapp')" : `go('${id}')`;
    const count = id === 'whatsapp' ? `<span class="navCount" id="waNavCount">${waLeadCount()}</span>` : '';
    return `<button data-view="${id}" onclick="${action}">${icon(id)}<span>${label}</span>${count}</button>`;
  }).join('');
}
renderNav();
function syncNavActive() {
  // WhatsApp menu stays highlighted while the WhatsApp tab is open;
  // Smart CRM is highlighted for every other CRM tab.
  const activeId = current === 'crm' && crmTab === 'whatsapp' ? 'whatsapp' : current;
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('active', b.dataset.view === activeId));
  updateWaNavCount();
}
function go(id) {
  current = id;
  syncNavActive();
  document.getElementById('sidebar').classList.remove('open');
  RENDER[id]();
  window.scrollTo({ top: 0 });
}
const badge = (txt, cls) => `<span class="badge ${cls}">${esc(txt)}</span>`;
function statusBadge(st) {
  const map = { VALID:'b-ok', INVALID:'b-err', DISPOSABLE:'b-err', 'CATCH-ALL':'b-warn', UNKNOWN:'b-warn', RISKY:'b-warn', Converted:'b-ok', Replied:'b-info', Interested:'b-info' };
  return badge(st, map[st] || 'b-grey');
}
function gateCheck(lead) {
  const reasons = [];
  if (lead.emailStatus !== 'VALID') reasons.push('Email is not VALID (now: ' + (lead.emailStatus || 'not verified') + ')');
  if (!/Official Website/i.test(lead.emailConfidence || '')) reasons.push('Email source is not the official website');
  if ((lead.authenticity?.score || 0) < 70) reasons.push('Authenticity below 70');
  if (S.suppression.includes((lead.email || '').toLowerCase())) reasons.push('Email is suppressed / opted out');
  return { pass: reasons.length === 0, reasons };
}

const RENDER = {};
RENDER.home = () => {
  $('#view').innerHTML = `
  <div class="hero"><div style="margin-bottom:18px;max-width:340px"><img src="logo.png" alt="Freedom IT Institutions" style="width:100%;height:auto;display:block;filter:drop-shadow(0 2px 8px rgba(0,0,0,.4))"></div>
    <h1>Master Skills. Build Your Future. Go Global.</h1>
    <p>FIT Global Client Hunter সবার জন্য উন্মুক্ত — কোনো free/premium আলাদা version নেই, একটাই premium version, সব feature সবার জন্য। আসল business, প্রকাশিত email, সৎ verification আর মানবিক outreach দিয়ে ধাপে ধাপে client পাওয়ার পুরো system।</p>
    <div class="row"><button class="btn teal" onclick="go('start')">শুরু করুন এখানে →</button>
    <button class="btn ghost" onclick="go('finder')">Lead খুঁজুন</button></div>
  </div>
  <div class="card"><h3>Founder-এর বার্তা</h3>
  <p class="sub">আসসালামু আলাইকুম। আপনারা শুধু একটি কোর্সে যুক্ত হননি, যুক্ত হয়েছেন একটি <b>আস্থার পরিবারে</b>। এই platform-টি আমি ভালোবেসে সবার জন্য উন্মুক্ত করে দিলাম। মনে রাখবেন, Financial Freedom কোনো জাদু নয় — এটি skill, প্রতিদিনের সৎ কাজ আর ধৈর্যের roadmap। আমরা দিচ্ছি সঠিক পথ আর আসল data; হাঁটতে হবে আপনাদেরই, আমরা পাশে আছি।</p>
  <p style="margin:14px 0 0;font-weight:700"><span style="background:linear-gradient(90deg,#10D0F0,#1090C0);-webkit-background-clip:text;background-clip:text;color:transparent">- Rabiul Hossain</span> <span style="color:#1090C0">|</span> Founder &amp; CEO <span style="color:#1090C0">~</span> Freedom IT Institutions</p></div>
  <div class="grid">
    ${[['finder|আসল Business','OpenStreetMap থেকে সত্যিকারের business, ভুয়া lead নয়।'],['mail|প্রকাশিত Email','শুধু official website-এ প্রকাশিত email, sourceসহ। অনুমান করা email কখনো নয়।'],['shield|সৎ Verification','VALID না হলে VALID বলা হয় না। যাচাইহীন email outreach-এ যায় না।'],['writer|মানবিক Email','আসল website সমস্যা ধরে লেখা, আপনার নাম-email automatic signatureসহ।'],['followups|Follow-up System','৫ দিন, তারপর ৭ দিন — তারিখ নিজে নিজে তৈরি হয়।'],['academy|Academy + Roadmap','১৫টি skill আর 90 দিনের পরিকল্পনা, ধাপে ধাপে।']]
      .map(([t, d]) => { const [ic, title] = t.split('|'); return `<div class="card"><span class="ic">${icon(ic)}</span><h3>${title}</h3><p class="small">${d}</p></div>`; }).join('')}
  </div>
  <div class="note">সৎ কথা: কোনো system-ই client বা inbox-এ পৌঁছানোর guarantee দিতে পারে না। এই platform আপনার সম্ভাবনা সবচেয়ে বেশি বাড়ায় — সঠিক lead, সঠিক email, সঠিক follow-up দিয়ে।</div>`;
};

const WIZARD = [
  ['Profile সাজান','Settings-এ নিজের নাম, email, প্রতিষ্ঠান, website লিখুন। প্রতিটি email-এ এগুলো automatic বসবে।','settings'],
  ['Niche ও দেশ বাছুন','একটি business ধরন (যেমন Real Estate) আর একটি দেশ ঠিক করুন। সব একসঙ্গে নয়।','finder'],
  ['Lead খুঁজুন','Global Lead Finder-এ Search করুন। যোগাযোগের উপায় আছে এমন business-ই সামনে আসবে।','finder'],
  ['Website দেখুন','Scanner দিয়ে website-এর আসল সমস্যা জানুন। এই সমস্যাই আপনার email-এর মূল কথা।','scanner'],
  ['Email যাচাই করুন','Verification-এ email পরীক্ষা করুন। INVALID/DISPOSABLE হলে পাঠাবেন না।','verify'],
  ['Email লিখুন ও পাঠান','Email Writer থেকে তৈরি email copy করে নিজের Gmail থেকে পাঠান। শুরুতে দিনে ২০–৩০টি।','writer'],
  ['Follow-up ও হিসাব','CRM-এ Contacted করুন, ৫ দিন পর follow-up পাঠান। Reply এলে status বদলান।','followups']
];
RENDER.start = () => {
  const done = WIZARD.filter((_, i) => S.progress['wiz' + i]).length;
  $('#view').innerHTML = `<h1>শুরু করুন এখানে</h1><p class="sub">৭টি সহজ ধাপ। একটা করে শেষ করুন, tick দিন। অগ্রগতি save হয়ে থাকে। (${done}/${WIZARD.length} শেষ)</p>
  <div class="progress"><div style="width:${done / WIZARD.length * 100}%"></div></div>
  ${WIZARD.map(([t, d, v], i) => `<div class="card"><div class="check">
    <input type="checkbox" ${S.progress['wiz' + i] ? 'checked' : ''} onchange="S.progress['wiz${i}']=this.checked;save();RENDER.start()">
    <div><b>ধাপ ${i + 1}: ${t}</b><p class="small">${d}</p>
    <button class="btn small" onclick="go('${v}')">এই ধাপে যান →</button></div></div></div>`).join('')}`;
};

RENDER.dashboard = () => {
  const L = S.leads;
  const count = f => L.filter(f).length;
  const due = L.filter(l => l.nextFollowUp && l.nextFollowUp <= today() && !['Replied','Converted','Not Interested','Lost'].includes(l.status)).length;
  const stats = [
    ['মোট Lead', L.length, "goCrm('all')"], ['Emailসহ Lead', count(l => l.email), "goCrm('email')"], ['WhatsAppসহ Lead', count(l => (l.whatsapp || '').trim()), "goCrm('whatsapp')"], ['VALID Email', count(l => l.emailStatus === 'VALID'), "goCrm('valid')"],
    ['Contacted', count(l => ['Contacted','Replied','Interested','Converted'].includes(l.status)), "goCrm('sent')"],
    ['Reply পেয়েছেন', count(l => ['Replied','Interested','Meeting Scheduled','Proposal Sent','Negotiation','Converted'].includes(l.status)), "goCrm('replied')"],
    ['Client হয়েছেন 🎉', count(l => l.status === 'Converted'), "goCrm('converted')"], ['Follow-up বাকি আজ', due, "goCrm('followup')"], ['Draft তৈরি', S.drafts.length, "go('writer')"]
  ];
  $('#view').innerHTML = `<h1>Dashboard</h1><p class="sub">সব সংখ্যা আপনার আসল data থেকে — কোনো বানানো হিসাব নেই। যেকোনো card-এ click করলেই সেই lead-গুলো দেখা যাবে।</p>
  <div class="grid">${stats.map(([t, n, act]) => `<div class="card statCard" role="button" tabindex="0" title="${t}" onclick="${act}" onkeydown="if(event.key==='Enter')${act}"><div class="stat">${n}</div><div class="statlabel">${t}</div></div>`).join('')}</div>
  ${L.length === 0 ? `<div class="card"><h3>এখনো কোনো lead নেই</h3><p class="small">প্রথম search চালালেই এখানে হিসাব দেখা যাবে।</p><button class="btn" onclick="go('finder')">প্রথম Lead খুঁজুন →</button></div>` : ''}
  <div class="card"><h3>আজকের পরের কাজ</h3><p class="small">${due ? `আজ ${due}টি follow-up বাকি আছে।` : 'আজ কোনো follow-up বাকি নেই। নতুন lead খুঁজুন অথবা Academy-র একটি skill শেষ করুন।'}</p>
  <div class="row"><button class="btn small" onclick="go('followups')">Follow-up দেখুন</button><button class="btn small ghost" onclick="go('academy')">Academy</button></div></div>`;
};

let lastResults = [];
RENDER.finder = () => {
  const f = S.settings.finder;
  if (!COUNTRIES.includes(f.country)) f.country = 'United States';
  if (f.city !== CUSTOM_CITY && !(CITIES[f.country] || []).includes(f.city)) f.city = (CITIES[f.country] || [])[0] || CUSTOM_CITY;
  if (f.category !== CUSTOM_CAT && !CATEGORIES.includes(f.category)) f.category = CATEGORIES[0];
  $('#view').innerHTML = `<h1>Global Lead Finder</h1>
  <p class="sub">আসল business খুঁজুন OpenStreetMap থেকে। Default-এ শুধু প্রকাশিত email বা নিশ্চিত WhatsApp আছে এমন lead আসবে; বাকিরা বাদ যাবে, সংখ্যাও দেখাবে। Phone মানেই WhatsApp নয়।</p>
  <div class="card">
    <div class="grid">
      <div><label>Country / দেশ</label><select id="fCountry" onchange="finderCountryChanged()">${COUNTRIES.map(c => `<option ${c === f.country ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
      <div><label>City / শহর</label><select id="fCity" onchange="toggleFinderCustom()">${cityOptions(f.country, f.city)}</select>
        <div id="fCustomCityWrap" style="display:${f.city === CUSTOM_CITY ? 'block' : 'none'}"><label>আপনার শহরের নাম লিখুন</label><input id="fCustomCity" value="${esc(f.customCity || '')}" placeholder="যেমন: Austin" oninput="persistFinder()"></div></div>
      <div><label>Business Category</label><select id="fCat" onchange="toggleFinderCustom()">${categoryOptions(f.category)}</select>
        <div id="fCustomCatWrap" style="display:${f.category === CUSTOM_CAT ? 'block' : 'none'}"><label>আপনার Business Category লিখুন</label><input id="fCustomCat" value="${esc(f.customCategory || '')}" placeholder="যেমন: Plumbing Companies" oninput="persistFinder()"></div></div>
      <div><label>Keyword (ঐচ্ছিক)</label><input id="fKw" placeholder="যেমন: dental"></div>
      <div><label>কয়টি lead চান</label><input id="fLimit" type="number" value="20" min="1" max="50"></div>
      <div><label>শুধু contactable lead</label><select id="fContact"><option value="1" selected>হ্যাঁ (সুপারিশ করা)</option><option value="0">না, সব দেখান</option></select></div>
    </div>
    <button class="btn" id="fBtn" onclick="runDiscover()">Search করুন</button>
    <span class="small"> Search-এ ২০–৬০ সেকেন্ড লাগতে পারে, website থেকে email খোঁজা হয় বলে।</span>
    <div id="fDiag" style="margin-top:12px"></div>
  </div>
  <div id="fResults"></div>`;
};
async function runDiscover() {
  const city = resolveFinderCity(), category = resolveFinderCategory();
  if (!city) return toast('আগে শহরের নাম লিখুন');
  if (!category) return toast('আগে Business Category লিখুন');
  persistFinder();
  const btn = $('#fBtn'); btn.disabled = true; btn.textContent = 'খুঁজছি… অপেক্ষা করুন';
  $('#fDiag').innerHTML = '<p class="small">Business খোঁজা হচ্ছে, তারপর official website থেকে প্রকাশিত email যাচাই হচ্ছে…</p>';
  try {
    const j = await api('/api/discover', { country: $('#fCountry').value, city, category, keyword: $('#fKw').value, limit: Number($('#fLimit').value), contactableOnly: $('#fContact').value === '1' });
    lastResults = j.businesses;
    $('#fDiag').innerHTML = `<div class="good"><b>${j.kept}টি contactable lead পাওয়া গেছে</b> · ${j.dropped}টি বাদ (যোগাযোগের উপায় নেই) · মোট pool ${j.poolSize}টি<br><span class="small">${j.diagnostics.map(esc).join('<br>')}</span></div>`;
    $('#fResults').innerHTML = j.businesses.length ? `<div class="card"><div class="row" style="justify-content:space-between"><h3>ফলাফল</h3><button class="btn small teal" onclick="saveAllLeads()">সব CRM-এ Save করুন</button></div>
      <div style="overflow:auto"><table><tr><th>Business</th><th>যোগাযোগ</th><th>Authenticity</th><th></th></tr>
      ${j.businesses.map((b, i) => `<tr><td><b>${esc(b.name)}</b><br><span class="small">${esc(b.category)} · ${esc(b.city)}, ${esc(b.country)}${b.address ? '<br>' + esc(b.address) : ''}</span>
        ${b.website ? `<br><a href="${esc(b.website.startsWith('http') ? b.website : 'https://' + b.website)}" target="_blank" rel="noopener">${esc(b.website)}</a>` : ''}</td>
        <td>${b.email ? `✉️ ${esc(b.email)}<br><span class="small">Source: ${esc(b.emailSource || '')}</span>` : ''}${b.whatsapp ? `${b.email ? '<br>' : ''}<span class="waNum">WhatsApp: ${esc(b.whatsapp)}</span><br><span class="small">Source: ${esc(b.whatsappSource || '')}</span>` : ''}${b.phone ? `<br><span class="small">Phone: ${esc(b.phone)}</span>` : ''}${contactBadges(b)}</td>
        <td>${badge(b.authenticity.score + ' · ' + b.authenticity.status, b.authenticity.score >= 75 ? 'b-ok' : 'b-warn')}</td>
        <td><button class="btn small" onclick="saveLead(${i})">Save</button></td></tr>`).join('')}
      </table></div></div>` : '<div class="card">এই search-এ contactable lead পাওয়া যায়নি। অন্য শহর/category চেষ্টা করুন — সংখ্যা বাড়াতে ভুয়া lead দেওয়া হয় না।</div>';
  } catch (e) { $('#fDiag').innerHTML = `<div class="note">সমস্যা হয়েছে: ${esc(e.message)}<br>কিছুক্ষণ পর আবার চেষ্টা করুন।</div>`; }
  btn.disabled = false; btn.textContent = 'Search করুন';
}
function saveLead(i) {
  const b = lastResults[i]; if (!b) return;
  const key = (b.name + '|' + (b.email || b.whatsapp || b.website)).toLowerCase();
  if (S.leads.some(l => l.key === key)) return toast('এই lead আগেই CRM-এ আছে');
  S.leads.unshift({ id: uid(), key, ...b, status: b.email ? 'Email Found' : 'New', emailStatus: '', notes: '', tags: '', createdAt: today(), sentAt: '', nextFollowUp: '', followStage: 0, scan: null });
  save(); toast('CRM-এ save হয়েছে: ' + b.name);
}
function saveAllLeads() { lastResults.forEach((_, i) => saveLead(i)); toast('সব lead CRM-এ save হয়েছে'); }

let lastScan = null;
RENDER.scanner = () => {
  const withSite = S.leads.filter(l => l.website);
  $('#view').innerHTML = `<h1>Website Scanner</h1>
  <p class="sub">Website-এর আসল সমস্যা আর প্রকাশিত email বের করুন। যা পাওয়া যাবে শুধু সেটাই দেখাবে — বানানো issue নয়।</p>
  <div class="card">
    ${withSite.length ? `<label>CRM lead বাছুন</label><select id="sLead" onchange="document.getElementById('sUrl').value=this.value">
      <option value="">— নিজে URL লিখুন —</option>${withSite.map(l => `<option value="${esc(l.website)}">${esc(l.name)}</option>`).join('')}</select>` : ''}
    <label>Website URL</label><input id="sUrl" placeholder="example.com">
    <button class="btn" id="sBtn" onclick="runScan()">🔎 Scan করুন</button>
    <div id="sOut" style="margin-top:14px"></div>
  </div>`;
};
async function runScan() {
  const url = $('#sUrl').value.trim(); if (!url) return toast('আগে website URL লিখুন');
  const btn = $('#sBtn'); btn.disabled = true; btn.textContent = 'Scan হচ্ছে…';
  try {
    const j = await api('/api/scan', { url }); lastScan = j;
    if (!j.reachable) { $('#sOut').innerHTML = `<div class="note">${esc(j.note || 'Website খোলা যায়নি।')}</div>`; }
    else {
      $('#sOut').innerHTML = `
      <div class="grid">
        <div class="card"><div class="stat">${j.healthScore}</div><div class="statlabel">Website Health Score</div></div>
        <div class="card"><div class="stat">${j.opportunityScore}</div><div class="statlabel">Service Opportunity Score</div></div>
        <div class="card"><div class="stat">${j.emails.length}</div><div class="statlabel">প্রকাশিত Email পাওয়া গেছে</div></div>
      </div>
      <p class="small">URL: ${esc(j.url)} · HTTPS: ${j.https ? 'হ্যাঁ' : 'না'} · Title: ${esc(j.title || '(নেই)')} · Technology: ${j.technologies.join(', ') || 'শনাক্ত হয়নি'} · যাচাই করা page: ${j.pagesChecked.map(esc).join(', ')}</p>
      <h3>আসল সমস্যা (evidenceসহ)</h3>
      ${j.issues.length ? j.issues.map(i => `<div class="check"><div>${badge(i.severity, i.severity === 'High' ? 'b-err' : i.severity === 'Medium' ? 'b-warn' : 'b-grey')} <b>${esc(i.issue)}</b><br><span class="small">Evidence: ${esc(i.evidence)} · সুযোগ: ${esc(i.service)}</span></div></div>`).join('') : '<p class="small">বড় কোনো সমস্যা পাওয়া যায়নি।</p>'}
      <h3>প্রকাশিত Email</h3>
      ${j.emails.length ? j.emails.map(e => `<p>✉️ <b>${esc(e.email)}</b> <span class="small">(${esc(e.category)}) · Source: ${esc(e.sourceUrl)}</span></p>`).join('') : '<p class="small">কোনো প্রকাশিত email পাওয়া যায়নি। অনুমান করে বানানো হবে না।</p>'}
      <button class="btn small teal" onclick="attachScan()">CRM lead-এর সঙ্গে যুক্ত করুন</button>`;
    }
  } catch (e) { $('#sOut').innerHTML = `<div class="note">সমস্যা: ${esc(e.message)}</div>`; }
  btn.disabled = false; btn.textContent = '🔎 Scan করুন';
}
function attachScan() {
  if (!lastScan) return;
  const host = (() => { try { return new URL(lastScan.url).hostname.replace(/^www\./, ''); } catch { return ''; } })();
  const lead = S.leads.find(l => (l.website || '').includes(host));
  if (!lead) return toast('এই website-এর lead CRM-এ নেই। আগে Lead Finder থেকে save করুন।');
  lead.scan = lastScan; lead.status = 'Website Analyzed';
  if (!lead.email && lastScan.emails.length) { lead.email = lastScan.emails[0].email; lead.emailSource = lastScan.emails[0].sourceUrl; lead.emailConfidence = 'Official Website Source'; lead.status = 'Email Found'; }
  save(); toast('Scan যুক্ত হয়েছে: ' + lead.name);
}

RENDER.verify = () => {
  $('#view').innerHTML = `<h1>Email Verification</h1>
  <p class="sub">Email আসল নাকি ভুয়া যাচাই করুন। <b>সৎ নিয়ম:</b> ZeroBounce যোগ না থাকলে সবচেয়ে ভালো result হবে <b>UNKNOWN (MX-checked)</b> — mailbox নিশ্চিত নয়। VALID শুধু provider নিশ্চিত করলেই।</p>
  <div class="card">
    <label>একটি email, অথবা প্রতি লাইনে একটি করে অনেকগুলো</label>
    <textarea id="vInput" rows="5" placeholder="info@example.com"></textarea>
    <button class="btn" id="vBtn" onclick="runVerify()">Verify করুন</button>
    <button class="btn ghost" onclick="verifyCrmEmails()">CRM-এর সব email যাচাই করুন</button>
    <div id="vOut" style="margin-top:14px"></div>
  </div>
  ${S.verifications.length ? `<div class="card"><h3>আগের যাচাই</h3>${S.verifications.slice(0, 15).map(v => `<p>${statusBadge(v.status)} <b>${esc(v.email)}</b> <span class="small">${esc(v.reason || '')}</span></p>`).join('')}</div>` : ''}`;
};
async function runVerify() {
  const emails = $('#vInput').value.split(/[\n,;]+/).map(s => s.trim()).filter(Boolean);
  if (!emails.length) return toast('আগে email লিখুন');
  await doVerify(emails);
}
async function verifyCrmEmails() {
  const emails = [...new Set(S.leads.map(l => l.email).filter(Boolean))];
  if (!emails.length) return toast('CRM-এ emailসহ lead নেই');
  await doVerify(emails);
}
async function doVerify(emails) {
  const btn = $('#vBtn'); if (btn) { btn.disabled = true; btn.textContent = 'যাচাই হচ্ছে…'; }
  try {
    const j = await api('/api/verify', { emails });
    for (const r of j.results) {
      S.verifications.unshift(r);
      S.leads.filter(l => (l.email || '').toLowerCase() === r.email).forEach(l => { l.emailStatus = r.status; if (r.status === 'VALID' && gateCheck(l).pass) l.status = 'Ready for Outreach'; else if (r.status === 'VALID') l.status = 'Email Verified'; });
    }
    S.verifications = S.verifications.slice(0, 200); save();
    $('#vOut').innerHTML = (j.zerobounceConfigured ? '<div class="good">ZeroBounce যুক্ত আছে — VALID মানে provider নিশ্চিত করেছে।</div>' : '<div class="note">ZeroBounce এখনো যুক্ত নয়, তাই VALID আসবে না। API Integrations page-এ যোগ করার নিয়ম আছে।</div>') +
      j.results.map(r => `<div class="check"><div>${statusBadge(r.status)} <b>${esc(r.email)}</b> ${r.roleBased ? badge('Role-based', 'b-grey') : ''}<br><span class="small">${esc(r.reason)}</span></div></div>`).join('');
  } catch (e) { $('#vOut').innerHTML = `<div class="note">সমস্যা: ${esc(e.message)}</div>`; }
  if (btn) { btn.disabled = false; btn.textContent = 'Verify করুন'; }
}

function signature() {
  const s = S.settings;
  const lines = [s.name, s.title, s.institution, s.website, s.email].map(x => (x || '').trim()).filter(Boolean);
  return '\n\nBest regards,' + (lines.length ? '\n' + lines.join('\n') : '') + '\n\nP.S. If this is not relevant, just reply "no" and I will not contact you again.';
}
function profileComplete() {
  const s = S.settings;
  return Boolean((s.name || '').trim() && (s.email || '').trim() && (s.title || '').trim());
}
let pendingComposeLeadId = null, pendingWhatsAppLeadId = null;
function openProfileSetup(afterLeadId, afterWhatsAppLeadId) {
  pendingComposeLeadId = afterLeadId || null;
  pendingWhatsAppLeadId = afterWhatsAppLeadId || null;
  const s = S.settings;
  document.getElementById('profileModal')?.remove();
  const ov = document.createElement('div');
  ov.className = 'modalOverlay'; ov.id = 'profileModal';
  ov.innerHTML = `<div class="modalPanel" role="dialog" aria-modal="true">
    <div class="row" style="justify-content:space-between"><h2 style="margin:0">আপনার Profile সাজান</h2>
    <button class="btn small ghost" onclick="closeProfileSetup()">বন্ধ করুন</button></div>
    <p class="small">একবার আপনার তথ্য দিলেই প্রতিটি email-এর signature-এ automatic বসে যাবে — নাম, professional title, প্রতিষ্ঠান, website ও email।</p>
    <label>পুরো নাম</label><input id="pName" value="${esc(s.name)}" placeholder="Mohammad Rabiul Hossain">
    <label>আপনার Email</label><input id="pEmail" value="${esc(s.email)}" placeholder="admin@freedomitinstitutions.com">
    <label>Professional Title</label><input id="pTitle" value="${esc(s.title)}" placeholder="Web Designer & WordPress Expert">
    <label>প্রতিষ্ঠানের নাম</label><input id="pInst" value="${esc(s.institution)}">
    <label>Website</label><input id="pWeb" value="${esc(s.website)}">
    <div class="row">
      <button class="btn" onclick="saveProfile()">Save করুন</button>
      <button class="btn ghost" onclick="closeProfileSetup()">পরে করব</button>
    </div>
  </div>`;
  ov.addEventListener('click', e => { if (e.target === ov) closeProfileSetup(); });
  document.body.appendChild(ov);
}
function closeProfileSetup() {
  document.getElementById('profileModal')?.remove();
  try { sessionStorage.setItem('fgh_profile_skip', '1'); } catch {}
  pendingComposeLeadId = null; pendingWhatsAppLeadId = null;
}
function saveProfile() {
  const name = $('#pName').value.trim(), email = $('#pEmail').value.trim(), title = $('#pTitle').value.trim();
  if (!name || !email || !title) { toast('নাম, email ও professional title দিন'); return; }
  S.settings = { ...S.settings, name, email, title, institution: $('#pInst').value.trim(), website: $('#pWeb').value.trim() };
  save();
  const leadId = pendingComposeLeadId, waLeadId = pendingWhatsAppLeadId;
  document.getElementById('profileModal')?.remove();
  pendingComposeLeadId = null; pendingWhatsAppLeadId = null;
  toast('Profile save হয়েছে — signature automatic বসবে');
  if (waLeadId) openWhatsApp(waLeadId);
  else if (leadId) openCompose(leadId);
  else if (current === 'settings') go('settings');
}
function draftFor(lead, service) {
  const issue = lead.scan?.issues?.[0];
  const issueLine = issue ? `While looking at your website, I noticed ${issue.issue.toLowerCase()} (${issue.evidence}).` : `I came across ${lead.name} in ${lead.city} and looked at your online presence.`;
  const subject = issue ? `Quick idea for ${lead.name}'s website` : `Website idea for ${lead.name}`;
  const body = `Hello ${lead.name} team,\n\n${issueLine}\n\nI help businesses like yours with ${service.toLowerCase()}, and I would be glad to show you exactly what I would improve, with no obligation.\n\nWould you like me to send a short summary of the improvements I have in mind?` + signature();
  const follow1 = `Hello ${lead.name} team,\n\nJust floating this to the top of your inbox. ${issue ? 'The point I mentioned about your website (' + issue.issue.toLowerCase() + ') is a quick win.' : 'I still believe there is a good opportunity to improve your website.'}\n\nShall I send the short summary?` + signature();
  const follow2 = `Hello ${lead.name} team,\n\nI will close the loop here so I do not fill your inbox. If improving your website becomes a priority later, I would be happy to help with ${service.toLowerCase()}.\n\nWishing you and the team well.` + signature();
  return { subject, body, follow1, follow2, evidence: issue ? `${issue.issue}: ${issue.evidence}` : 'No scan evidence yet — scan the website first for stronger personalization.' };
}
RENDER.writer = () => {
  const leads = S.leads.filter(l => l.email);
  $('#view').innerHTML = `<h1>AI Email Writer</h1>
  <p class="sub">আসল evidence ধরে মানবিক email তৈরি হয়। Subject, body, follow-up ১ ও ২ — signature-এ আপনার নাম-email automatic। পাঠানোর আগে নিজে পড়ে নিন।</p>
  <div class="card">
    ${leads.length ? `<label>Lead বাছুন</label><select id="wLead">${leads.map(l => `<option value="${l.id}">${esc(l.name)} — ${esc(l.email)} (${esc(l.emailStatus || 'not verified')})</option>`).join('')}</select>` : '<div class="note">Emailসহ lead নেই। আগে Lead Finder থেকে lead save করুন।</div>'}
    <label>Service</label><select id="wService" onchange="toggleCustomService('w')">${serviceOptions()}</select>${customServiceField('w')}
    <button class="btn" onclick="runWriter()" ${leads.length ? '' : 'disabled'}>✍️ Email তৈরি করুন</button>
    <div id="wOut" style="margin-top:14px"></div>
  </div>
  ${S.drafts.length ? `<div class="card"><h3>Save করা Draft</h3>${S.drafts.slice(0, 10).map(d => `<p><b>${esc(d.subject)}</b> <span class="small">→ ${esc(d.to)} · ${esc(d.createdAt)}</span></p>`).join('')}</div>` : ''}`;
};
let lastDraft = null;
function runWriter() {
  const lead = S.leads.find(l => l.id === $('#wLead').value); if (!lead) return;
  const d = draftFor(lead, resolveService('w'));
  lastDraft = { ...d, leadId: lead.id, to: lead.email, createdAt: today() };
  const gate = gateCheck(lead);
  $('#wOut').innerHTML = `
    ${gate.pass ? '<div class="good">✅ Strict Send Gate pass — এই lead-কে পাঠানো নিরাপদ।</div>' : `<div class="note">⚠️ Strict Send Gate pass হয়নি: ${gate.reasons.map(esc).join('; ')}। Draft দেখতে পারবেন, কিন্তু পাঠানোর আগে যাচাই শেষ করুন।</div>`}
    <p class="small"><b>ব্যবহৃত evidence:</b> ${esc(d.evidence)}</p>
    <h3>Subject</h3><pre id="dSubject">${esc(d.subject)}</pre>
    <h3>Email Body</h3><pre id="dBody">${esc(d.body)}</pre>
    <h3>Follow-up ১ (৫ দিন পর)</h3><pre>${esc(d.follow1)}</pre>
    <h3>Follow-up ২ (আরও ৭ দিন পর)</h3><pre>${esc(d.follow2)}</pre>
    <div class="row">
      <button class="btn small" onclick="copyText(document.getElementById('dSubject').textContent+'\n\n'+document.getElementById('dBody').textContent)">📋 Subject+Body Copy</button>
      <button class="btn small ghost" onclick="saveDraft()">Draft Save করুন</button>
      <button class="btn small teal" onclick="markSent('${lead.id}')">Gmail থেকে পাঠিয়েছি — Mark Sent</button>
    </div>
    <p class="small">Inbox-এ যাওয়ার সম্ভাবনা বাড়াতে: শুরুতে দিনে ২০–৩০টির বেশি পাঠাবেন না, একই email সবাইকে হুবহু পাঠাবেন না।</p>`;
}
function copyText(t) { navigator.clipboard.writeText(t).then(() => toast('Copy হয়েছে')); }
function saveDraft() { if (!lastDraft) return; S.drafts.unshift({ id: uid(), ...lastDraft }); save(); toast('Draft save হয়েছে'); }
function markSent(leadId) {
  const lead = S.leads.find(l => l.id === leadId); if (!lead) return;
  lead.status = 'Contacted'; lead.sentAt = today(); lead.followStage = 1;
  lead.nextFollowUp = addDays(today(), Number(S.settings.follow1) || 5);
  save(); toast(`Sent হিসেবে mark হয়েছে। Follow-up: ${lead.nextFollowUp}`);
}

/* ---- Per-lead Send Mail compose (direct send, no gate warning) ---- */
let composeLeadId = null, composeEdited = false;
function subjectOptions(lead, service) {
  const issue = lead.scan?.issues?.[0];
  const opts = [
    `Quick idea for ${lead.name}'s website`,
    `Noticed something on ${lead.name}'s website`,
    `Helping ${lead.name} get more enquiries from your website`,
    `${service} for ${lead.name} — a short introduction`,
    `A small website improvement for ${lead.name}`,
    `WordPress help for ${lead.name} in ${lead.city || 'your area'}`,
    `Can I send ${lead.name} a short website summary?`,
    `Improving ${lead.name}'s online presence`
  ];
  if (issue) opts.unshift(`About ${issue.issue.toLowerCase()} on ${lead.name}'s website`);
  return [...new Set(opts)].slice(0, 8);
}
function composeBody(lead, service) {
  const issue = lead.scan?.issues?.[0];
  const opening = issue
    ? `While looking at your website, I noticed ${issue.issue.toLowerCase()} (${issue.evidence}). It is a small thing, but it can quietly cost enquiries.`
    : `I came across ${lead.name}${lead.city ? ' in ' + lead.city : ''} and had a look at your online presence. I believe your website could bring you more enquiries with a few focused improvements.`;
  return `Hello ${lead.name} team,\n\n${opening}\n\nI am a professional web designer, developer and WordPress expert. I help businesses with custom WordPress and Elementor websites, redesigns, landing pages, WooCommerce stores, speed optimization and ongoing maintenance — practical work, explained in plain words, with no obligation.\n\nFor ${lead.name}, I would start with ${service.toLowerCase()} and show you exactly what I would improve before you decide anything.\n\nWould you like me to send a short summary of the improvements I have in mind for ${lead.name} — or we can have a quick call, whichever suits you better.\n\nWould that be helpful?` + signature();
}
function openCompose(leadId) {
  const lead = S.leads.find(l => l.id === leadId); if (!lead || !lead.email) return;
  if (!profileComplete()) { openProfileSetup(leadId); return; }
  composeLeadId = leadId; composeEdited = false;
  closeCompose();
  const service = SERVICES[0];
  const subjects = subjectOptions(lead, service);
  const ov = document.createElement('div');
  ov.className = 'modalOverlay'; ov.id = 'composeModal';
  ov.innerHTML = `<div class="modalPanel" role="dialog" aria-modal="true">
    <div class="row" style="justify-content:space-between"><h2 style="margin:0">✉ Send Mail</h2>
    <button class="btn small ghost" onclick="closeCompose()">বন্ধ করুন</button></div>
    <p class="small"><b>${esc(lead.name)}</b>${lead.city ? ' · ' + esc(lead.city) : ''}${lead.category ? ' · ' + esc(lead.category) : ''}</p>
    <label>কার কাছে (To)</label><input id="cTo" value="${esc(lead.email)}" readonly>
    <label>Service</label><select id="cService" onchange="composeServiceChanged()">${serviceOptions()}</select>${customServiceField('c')}
    <label>Subject বাছুন</label><select id="cSubjectSel" onchange="document.getElementById('cSubject').value=this.value">${subjects.map(sv => `<option>${esc(sv)}</option>`).join('')}</select>
    <label>Subject (নিজের মতো বদলাতে পারবেন)</label><input id="cSubject" value="${esc(subjects[0])}">
    <label>Email Body</label><textarea id="cBody" oninput="composeEdited=true">${esc(composeBody(lead, service))}</textarea>
    <div class="row">
      <button class="btn" id="cGmailBtn" onclick="sendViaGmail()">Gmail-এ পাঠান</button>
      <button class="btn ghost" id="cMailtoBtn" onclick="sendViaMailto()">Mail app দিয়ে পাঠান</button>
      <button class="btn ghost" onclick="copyText(document.getElementById('cSubject').value+'\n\n'+document.getElementById('cBody').value)">Copy করুন</button>
      <button class="btn ghost" onclick="composeRegenerate()">আবার তৈরি করুন</button>
    </div>
    <p class="small">Gmail খুলবে আপনার নিজের account-এ — সেখানে দেখে নিয়ে নিজে Send চাপবেন। কোনো silent বা bulk sending হয় না, inbox-এ পৌঁছানোর guarantee-ও নেই। শুরুতে দিনে ২০–৩০টির বেশি পাঠাবেন না।</p>
    <div id="cConfirm" style="display:none" class="good">
      <p style="margin:0 0 10px">Gmail-এ Send চাপা হয়ে গেলে এখানে confirm করুন — lead-টি automatic Follow-up-এ চলে যাবে (${Number(S.settings.follow1) || 5} দিন পর প্রথম follow-up)।</p>
      <button class="btn teal" onclick="confirmComposeSent()">পাঠানো হয়েছে — Follow-up-এ রাখুন</button>
    </div>
  </div>`;
  ov.addEventListener('click', e => { if (e.target === ov) closeCompose(); });
  document.body.appendChild(ov);
}
function closeCompose() { document.getElementById('composeModal')?.remove(); }
function composeServiceChanged(toggle = true) {
  const lead = S.leads.find(l => l.id === composeLeadId); if (!lead) return;
  if (toggle) toggleCustomService('c');
  const service = resolveService('c');
  const subjects = subjectOptions(lead, service);
  $('#cSubjectSel').innerHTML = subjects.map(sv => `<option>${esc(sv)}</option>`).join('');
  $('#cSubject').value = subjects[0];
  if (!composeEdited) $('#cBody').value = composeBody(lead, service);
}
function composeRegenerate() {
  const lead = S.leads.find(l => l.id === composeLeadId); if (!lead) return;
  $('#cBody').value = composeBody(lead, resolveService('c'));
  composeEdited = false; toast('Email আবার তৈরি হয়েছে');
}
function composeDraft() {
  const lead = S.leads.find(l => l.id === composeLeadId); if (!lead) return null;
  const d = draftFor(lead, resolveService('c'));
  const draft = { id: uid(), leadId: lead.id, to: lead.email, subject: $('#cSubject').value, body: $('#cBody').value, follow1: d.follow1, follow2: d.follow2, evidence: d.evidence, createdAt: today() };
  S.drafts.unshift(draft); save();
  return draft;
}
function sendViaGmail() {
  const lead = S.leads.find(l => l.id === composeLeadId); if (!lead) return;
  composeDraft();
  const url = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(lead.email)
    + '&su=' + encodeURIComponent($('#cSubject').value) + '&body=' + encodeURIComponent($('#cBody').value);
  window.open(url, '_blank');
  document.getElementById('cConfirm').style.display = 'block';
}
function sendViaMailto() {
  const lead = S.leads.find(l => l.id === composeLeadId); if (!lead) return;
  composeDraft();
  window.location.href = 'mailto:' + encodeURIComponent(lead.email)
    + '?subject=' + encodeURIComponent($('#cSubject').value) + '&body=' + encodeURIComponent($('#cBody').value);
  document.getElementById('cConfirm').style.display = 'block';
}
function confirmComposeSent() {
  if (!composeLeadId) return;
  markSent(composeLeadId);
  closeCompose();
  if (current === 'crm') RENDER.crm();
}


/* ---- WhatsApp leads: explicit WhatsApp number only (phone is NOT WhatsApp) ---- */
let waLeadId = null, waEdited = false;
const hasWhatsApp = l => Boolean((l.whatsapp || '').trim());
function contactBadges(l, opts = {}) {
  const out = [];
  if (l.email && !opts.hideEmail) out.push(badge('✉ Email পাওয়া গেছে', 'b-info'));
  if (hasWhatsApp(l) && !opts.hideWhatsApp) out.push(badge('WhatsApp পাওয়া গেছে', 'b-ok'));
  return out.length ? `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px">${out.join('')}</div>` : '';
}
function waDigits(num) {
  let d = String(num || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  return d;
}
function waMessageType(lead) {
  if (!(lead.website || '').trim()) return 'new';
  if (lead.scan?.issues?.length) return 'redesign';
  return 'maintenance';
}
function waAutoNote(type) {
  if (type === 'redesign') return 'Automatic বাছা হয়েছে: website scan-এ আসল সমস্যা পাওয়া গেছে, তাই Redesign message।';
  if (type === 'new') return 'Automatic বাছা হয়েছে: এই business-এর website পাওয়া যায়নি, তাই New Website offer message।';
  return 'Automatic বাছা হয়েছে: website আছে, scan-এ redesign সমস্যা পাওয়া যায়নি, তাই Maintenance message।';
}
function waMessage(lead, type) {
  const s = S.settings;
  const me = (s.name || '').trim();
  const intro = me ? `I'm ${me}, a web designer, developer and WordPress expert.` : `I'm a web designer, developer and WordPress expert.`;
  const sign = '\n\n— ' + [me, (s.title || '').trim(), (s.institution || '').trim()].filter(Boolean).join(', ');
  const issue = lead.scan?.issues?.[0];
  if (type === 'redesign') {
    const obs = issue
      ? `I was looking at your website and noticed ${issue.issue.toLowerCase()} (${issue.evidence}). Small things like this can quietly cost enquiries.`
      : `I had a look at your website and I believe a focused redesign could help ${lead.name} get more enquiries.`;
    return `Hello ${lead.name} team,\n\n${intro} ${obs}\n\nI can redesign and improve your WordPress website — cleaner design, faster loading, and pages that turn visitors into enquiries. I can show you exactly what I would change first, with no obligation.\n\nWould you like me to send a short summary of the improvements?` + sign;
  }
  if (type === 'new') {
    return `Hello ${lead.name} team,\n\n${intro} I came across ${lead.name}${lead.city ? ' in ' + lead.city : ''}, but I could not find a website for you online.\n\nA professional website helps customers find you, trust you, and enquire directly. I build complete WordPress websites — design, pages, contact forms and WhatsApp button included — at a fair price.\n\nWould you like me to share a simple plan and price for ${lead.name}?` + sign;
  }
  return `Hello ${lead.name} team,\n\n${intro} I came across ${lead.name}${lead.city ? ' in ' + lead.city : ''} and saw your website is already online.\n\nI help businesses keep their WordPress websites fast, secure and up to date — updates, backups, speed checks and small fixes handled for you, so you can focus on your customers.\n\nWould you like a free quick check of your website's health?` + sign;
}
function openWhatsApp(leadId) {
  const lead = S.leads.find(l => l.id === leadId); if (!lead || !hasWhatsApp(lead)) return;
  if (!profileComplete()) { openProfileSetup(null, leadId); return; }
  waLeadId = leadId; waEdited = false;
  closeWhatsApp();
  const type = waMessageType(lead);
  const digits = waDigits(lead.whatsapp);
  const numberWarn = digits.length < 10 || digits.length > 15 || !String(lead.whatsapp).trim().startsWith('+');
  const ov = document.createElement('div');
  ov.className = 'modalOverlay'; ov.id = 'whatsappModal';
  ov.innerHTML = `<div class="modalPanel" role="dialog" aria-modal="true">
    <div class="row" style="justify-content:space-between"><h2 style="margin:0">💬 WhatsApp Message</h2>
    <button class="btn small ghost" onclick="closeWhatsApp()">বন্ধ করুন</button></div>
    <p class="small"><b>${esc(lead.name)}</b>${lead.city ? ' · ' + esc(lead.city) : ''}${lead.category ? ' · ' + esc(lead.category) : ''}</p>
    <label>কার কাছে (To)</label><input id="waTo" value="${esc(lead.whatsapp)}" readonly>
    ${numberWarn ? '<div class="note" style="margin-bottom:12px">সতর্কতা: এই number-এ country code নাও থাকতে পারে। পাঠানোর আগে number-টি যাচাই করুন — country code ছাড়া WhatsApp খুলবে না।</div>' : ''}
    <label>Message-এর ধরন</label><select id="waType" onchange="waTypeChanged()">
      <option value="redesign" ${type === 'redesign' ? 'selected' : ''}>Redesign — website সমস্যা ঠিক করা</option>
      <option value="maintenance" ${type === 'maintenance' ? 'selected' : ''}>Maintenance — website যত্ন ও update</option>
      <option value="new" ${type === 'new' ? 'selected' : ''}>New Website — নতুন website-এর offer</option>
    </select>
    <p class="small" id="waAutoNote">${waAutoNote(type)}</p>
    <label>Message (নিজের মতো বদলাতে পারবেন)</label><textarea id="waBody" oninput="waEdited=true">${esc(waMessage(lead, type))}</textarea>
    <div class="row">
      <button class="btn wa" onclick="sendViaWhatsApp()">WhatsApp-এ পাঠান</button>
      <button class="btn ghost" onclick="copyText(document.getElementById('waBody').value)">Copy করুন</button>
      <button class="btn ghost" onclick="waRegenerate()">আবার তৈরি করুন</button>
    </div>
    <p class="small">WhatsApp খুলবে আপনার নিজের account-এ — সেখানে দেখে নিয়ে নিজে Send চাপবেন। কোনো silent বা bulk sending হয় না।</p>
    <div id="waConfirm" style="display:none" class="good">
      <p style="margin:0 0 10px">WhatsApp-এ Send চাপা হয়ে গেলে এখানে confirm করুন — lead-টি automatic Follow-up-এ চলে যাবে (${Number(S.settings.follow1) || 5} দিন পর প্রথম follow-up)।</p>
      <button class="btn teal" onclick="confirmWhatsAppSent()">পাঠানো হয়েছে — Follow-up-এ রাখুন</button>
    </div>
  </div>`;
  ov.addEventListener('click', e => { if (e.target === ov) closeWhatsApp(); });
  document.body.appendChild(ov);
}
function closeWhatsApp() { document.getElementById('whatsappModal')?.remove(); }
function waTypeChanged() {
  const lead = S.leads.find(l => l.id === waLeadId); if (!lead) return;
  const type = $('#waType').value;
  document.getElementById('waAutoNote').textContent = waAutoNote(type);
  if (!waEdited) $('#waBody').value = waMessage(lead, type);
}
function waRegenerate() {
  const lead = S.leads.find(l => l.id === waLeadId); if (!lead) return;
  $('#waBody').value = waMessage(lead, $('#waType').value);
  waEdited = false; toast('Message আবার তৈরি হয়েছে');
}
function waUrl(number, message) {
  return 'https://wa.me/' + waDigits(number) + '?text=' + encodeURIComponent(message);
}
function sendViaWhatsApp() {
  const lead = S.leads.find(l => l.id === waLeadId); if (!lead || !hasWhatsApp(lead)) return;
  window.open(waUrl(lead.whatsapp, $('#waBody').value), '_blank');
  document.getElementById('waConfirm').style.display = 'block';
}
function confirmWhatsAppSent() {
  if (!waLeadId) return;
  markSent(waLeadId);
  closeWhatsApp();
  if (current === 'crm') RENDER.crm();
}

/* ---- Smart CRM (restored) with category tabs ---- */
let crmTab = 'all';
const CRM_TABS = [
  ['all', 'সব Lead', l => true],
  ['new', 'নতুন Lead', l => ['New','Business Verified','Website Analyzed','Email Found','Email Verified','Ready for Outreach'].includes(l.status)],
  ['sent', 'পাঠানো হয়েছে', l => ['Contacted','Interested','Meeting Scheduled','Proposal Sent','Negotiation'].includes(l.status) || (l.sentAt && !['Replied','Converted','Not Interested','Lost'].includes(l.status))],
  ['followup', 'Follow-up', l => Boolean(l.nextFollowUp) && l.followStage >= 1 && l.followStage <= 2 && !['Replied','Converted','Not Interested','Lost'].includes(l.status)],
  ['replied', 'Reply এসেছে', l => ['Replied','Interested','Meeting Scheduled','Proposal Sent','Negotiation'].includes(l.status)],
  ['converted', 'Client হয়েছে', l => l.status === 'Converted'],
  ['email', 'Emailসহ Lead', l => Boolean(l.email)],
  ['valid', 'VALID Email', l => l.emailStatus === 'VALID'],
  ['whatsapp', 'WhatsAppসহ Lead', l => hasWhatsApp(l)]
];
const CRM_MAIN_TABS = ['all','new','sent','followup','replied','converted'];
function crmTabFilter(tab) { return (CRM_TABS.find(t => t[0] === tab) || CRM_TABS[0])[2]; }
function goCrm(tab) { crmTab = tab || 'all'; go('crm'); }
function setCrmTab(tab) { crmTab = tab; syncNavActive(); RENDER.crm(); }
RENDER.crm = () => {
  const counts = {};
  for (const [id, , f] of CRM_TABS) counts[id] = S.leads.filter(f).length;
  const tabIds = CRM_MAIN_TABS.includes(crmTab) ? CRM_MAIN_TABS : [...CRM_MAIN_TABS, crmTab];
  const isWa = crmTab === 'whatsapp';
  $('#view').innerHTML = `<h1>${isWa ? 'WhatsApp Lead' : 'Smart CRM'}</h1>
  <p class="sub">${isWa ? 'শুধু নিশ্চিত WhatsApp number পাওয়া lead এখানে। WhatsApp Message বাটনে click করলেই অবস্থা অনুযায়ী message তৈরি হবে — website সমস্যা থাকলে Redesign, website না থাকলে New Website offer, সব ঠিক থাকলে Maintenance।' : 'সব lead, status, note আর হিসাব এক জায়গায়। Data আপনার browser-এ থাকে — মাঝে মাঝে Backup download করে রাখুন।'}</p>
  <div class="row" style="margin-bottom:12px">${tabIds.map(id => {
    const t = CRM_TABS.find(x => x[0] === id);
    return `<button class="btn small ${crmTab === id ? '' : 'ghost'}" onclick="setCrmTab('${id}')">${t[1]} <span class="badge ${crmTab === id ? 'b-info' : 'b-grey'}">${counts[id]}</span></button>`;
  }).join('')}</div>
  <div class="card"><div class="row">
    <input id="crmSearch" placeholder="নাম/email/WhatsApp খুঁজুন" style="max-width:280px;margin:0" oninput="renderCrmTable()">
    <select id="crmFilter" style="max-width:220px;margin:0" onchange="renderCrmTable()"><option value="">সব status</option>${STATUSES.map(s => `<option>${s}</option>`).join('')}</select>
    <button class="btn small ghost" onclick="exportCsv()">CSV Export</button>
    <button class="btn small ghost" onclick="exportVerified()">Verified Export (শুধু VALID)</button>
    <button class="btn small ghost" onclick="exportBackup()">Backup Download</button>
    <label class="btn small ghost" style="cursor:pointer">Backup ফেরত আনুন<input type="file" accept=".json" style="display:none" onchange="importBackup(this)"></label>
  </div><div id="crmTable" style="margin-top:12px"></div></div>`;
  renderCrmTable();
};

function leadStatusBadge(l) {
  const st = l.status || 'New';
  const cls = st === 'Converted' ? 'b-ok'
    : ['Replied','Interested','Meeting Scheduled','Proposal Sent','Negotiation'].includes(st) ? 'b-info'
    : st === 'Contacted' ? 'b-warn'
    : ['Not Interested','Lost'].includes(st) ? 'b-err'
    : 'b-grey';
  const active = (st === 'Contacted' || (l.followStage >= 1 && l.nextFollowUp)) && !['Replied','Converted','Not Interested','Lost'].includes(st);
  const quick = active ? `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px">
    <a href="#" class="small" onclick="setStatus('${l.id}','Replied');return false">Reply এসেছে</a>
    <a href="#" class="small" onclick="setStatus('${l.id}','Converted');return false">Client হয়েছে</a>
    <a href="#" class="small" onclick="setStatus('${l.id}','Not Interested');return false">আগ্রহী নয়</a></div>` : '';
  // One badge per channel, never duplicated: contact badges already say
  // Email/WhatsApp Found, so the workflow badge is hidden when it would
  // repeat them ('Email Found', or 'New' when a contact channel exists).
  // 'Email Verified' replaces the Email Found badge instead of doubling it.
  const hasContact = Boolean(l.email) || hasWhatsApp(l);
  if (st === 'Email Found' && hasContact) return contactBadges(l) + quick;
  if (st === 'New' && hasContact) return contactBadges(l) + quick;
  if (st === 'Email Verified') return badge(st, 'b-info') + contactBadges(l, { hideEmail: true }) + quick;
  return badge(st, cls) + contactBadges(l) + quick;
}
function renderCrmTable() {
  const el = $('#crmTable'); if (!el) return;
  const q = ($('#crmSearch')?.value || '').toLowerCase(), f = $('#crmFilter')?.value || '';
  const inTab = crmTabFilter(crmTab);
  const rows = S.leads.filter(l => inTab(l) && (!f || l.status === f) && (!q || ((l.name || '') + ' ' + (l.email || '') + ' ' + (l.whatsapp || '')).toLowerCase().includes(q)));
  el.innerHTML = rows.length ? `<div style="overflow:auto"><table><tr><th>Business</th><th>Email</th><th>Status</th><th>Follow-up</th><th>Note</th><th></th></tr>
  ${rows.map(l => `<tr><td><b>${esc(l.name)}</b><br><span class="small">${esc(l.city || '')}${l.city && l.country ? ', ' : ''}${esc(l.country || '')} · Authenticity ${l.authenticity?.score ?? '-'}</span></td>
    <td>${esc(l.email || '—')}<br>${l.emailStatus ? statusBadge(l.emailStatus) : '<span class="small">not verified</span>'}${hasWhatsApp(l) ? `<br><span class="waNum">WhatsApp: ${esc(l.whatsapp)}</span>` : ''}</td>
    <td>${leadStatusBadge(l)}</td>
    <td class="small">${l.nextFollowUp ? esc(l.nextFollowUp) : '—'}</td>
    <td><input value="${esc(l.notes || '')}" placeholder="note" style="margin:0;min-width:130px" onchange="setNote('${l.id}',this.value)"></td>
    <td><div style="display:flex;flex-direction:column;gap:6px">${l.email ? `<button class="btn small" onclick="openCompose('${l.id}')">✉ Mail পাঠান</button>` : ''}${hasWhatsApp(l) ? `<button class="btn small wa" onclick="openWhatsApp('${l.id}')">WhatsApp Message</button>` : ''}<button class="btn small ghost" onclick="deleteLead('${l.id}')">মুছুন</button></div></td></tr>`).join('')}</table></div>`
    : (crmTab === 'whatsapp'
      ? '<p class="small">WhatsAppসহ কোনো lead এখনো নেই। শুধু নিশ্চিত WhatsApp number পাওয়া lead-ই এখানে আসবে — Phone মানেই WhatsApp নয়।</p>'
      : '<p class="small">এই category-তে কোনো lead নেই।</p>');
}

function setStatus(id, st) {
  const l = S.leads.find(x => x.id === id); if (!l) return;
  l.status = st;
  if (['Replied','Converted','Not Interested','Lost'].includes(st)) l.nextFollowUp = '';
  if (st === 'Converted') toast('🎉 অভিনন্দন! নতুন client হয়েছে।');
  save(); if (current === 'crm') RENDER.crm();
}
function setNote(id, v) { const l = S.leads.find(x => x.id === id); if (l) { l.notes = v; save(); } }
function deleteLead(id) { if (confirm('এই lead মুছে ফেলবেন?')) { S.leads = S.leads.filter(l => l.id !== id); save(); if (current === 'crm') RENDER.crm(); } }
function download(name, text, type = 'text/plain') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const csvCell = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
function leadsCsv(leads) {
  const head = ['Business','Category','City','Country','Website','Email','Email Status','Email Source','Authenticity','Status','Next Follow-up','Notes'];
  return [head.join(','), ...leads.map(l => [l.name, l.category, l.city, l.country, l.website, l.email, l.emailStatus, l.emailSource, l.authenticity?.score, l.status, l.nextFollowUp, l.notes].map(csvCell).join(','))].join('\n');
}
function exportCsv() { download('leads.csv', leadsCsv(S.leads), 'text/csv'); toast('CSV download হয়েছে'); }
function exportVerified() {
  const ok = S.leads.filter(l => gateCheck(l).pass);
  if (!ok.length) return toast('Verified export খালি: Strict Send Gate pass করা lead নেই (VALID email লাগবে)।');
  download('verified-leads.csv', leadsCsv(ok), 'text/csv'); toast(ok.length + 'টি verified lead export হয়েছে');
}
function exportBackup() { download('fgh-backup.json', JSON.stringify(S, null, 2), 'application/json'); }
function importBackup(input) {
  const file = input.files[0]; if (!file) return;
  file.text().then(t => { const j = JSON.parse(t); S = { ...structuredClone(DEFAULTS), ...j }; save(); toast('Backup ফেরত এসেছে'); goCrm('all'); }).catch(() => toast('Backup file ঠিক নেই'));
}

RENDER.followups = () => {
  const active = S.leads.filter(l => l.nextFollowUp && !['Replied','Converted','Not Interested','Lost'].includes(l.status))
    .sort((a, b) => a.nextFollowUp.localeCompare(b.nextFollowUp));
  const due = active.filter(l => l.nextFollowUp <= today());
  const manual = S.leads.filter(l => l.followStage >= 3 && l.status === 'Contacted');
  $('#view').innerHTML = `<h1>Follow-up Manager</h1>
  <p class="sub">নিয়ম: প্রথম email-এর ${S.settings.follow1} দিন পর follow-up ১, তারপর আরও ${S.settings.follow2} দিন পর follow-up ২, তারপর manual list। Reply/opt-out হলে sequence বন্ধ।</p>
  <div class="card"><h3>আজ বাকি (${due.length})</h3>
  ${due.length ? due.map(l => followRow(l)).join('') : '<p class="small">আজ কোনো follow-up বাকি নেই। 🎉</p>'}</div>
  <div class="card"><h3>সামনে আসছে</h3>
  ${active.filter(l => l.nextFollowUp > today()).map(l => followRow(l)).join('') || '<p class="small">কিছু নেই।</p>'}</div>
  <div class="card"><h3>Manual Follow-up List (${manual.length})</h3>
  <p class="small">৩ বার পাঠানোর পরও reply আসেনি — পরে নিজে সিদ্ধান্ত নিয়ে যোগাযোগ করুন।</p>
  ${manual.map(l => `<p><b>${esc(l.name)}</b> <span class="small">${esc(l.email)}</span></p>`).join('') || '<p class="small">কেউ নেই।</p>'}</div>`;
};
function followRow(l) {
  return `<div class="check"><div style="flex:1"><b>${esc(l.name)}</b> <span class="small">${esc(l.email)} · তারিখ ${esc(l.nextFollowUp)} · Follow-up ${l.followStage}</span></div>
  <button class="btn small" onclick="doneFollow('${l.id}')">পাঠিয়েছি ✓</button>
  <button class="btn small ghost" onclick="setStatus('${l.id}','Replied');go('followups')">Reply এসেছে</button>
  <button class="btn small ghost" onclick="optOut('${l.id}')">Opt-out</button></div>`;
}
function doneFollow(id) {
  const l = S.leads.find(x => x.id === id); if (!l) return;
  if (l.followStage === 1) { l.followStage = 2; l.nextFollowUp = addDays(today(), Number(S.settings.follow2) || 7); }
  else { l.followStage = 3; l.nextFollowUp = ''; toast('Manual list-এ গেছে'); }
  save(); go('followups');
}
function optOut(id) {
  const l = S.leads.find(x => x.id === id); if (!l) return;
  if (l.email && !S.suppression.includes(l.email.toLowerCase())) S.suppression.push(l.email.toLowerCase());
  l.status = 'Not Interested'; l.nextFollowUp = ''; save(); toast('Suppression list-এ যোগ হয়েছে — আর email যাবে না'); go('followups');
}

const SKILLS = [
  ['Portfolio ও GitHub','Client আগে কাজ দেখতে চায়।','৩টি সেরা project live linkসহ সাজান।'],
  ['Niche বাছাই','এক ধরনের business-এ বিশেষজ্ঞ হলে বিশ্বাস বাড়ে।','একটি niche ও একটি দেশ ঠিক করুন।'],
  ['Lead খোঁজা','সঠিক business ছাড়া email বৃথা।','Lead Finder-এ প্রথম ২০টি contactable lead save করুন।'],
  ['Email Verification ও Bounce নিরাপত্তা','ভুল email-এ পাঠালে domain-এর সুনাম নষ্ট হয়।','সব lead-এর email verify করুন।'],
  ['English Outreach লেখা','ছোট, মানবিক, নির্দিষ্ট email-ই reply আনে।','একটি email নিজে পড়ে সম্পাদনা করুন।'],
  ['Follow-up','বেশিরভাগ reply আসে follow-up থেকে।','আজকের follow-up list শেষ করুন।'],
  ['Reply সামলানো','দ্রুত ও ভদ্র উত্তর আস্থা তৈরি করে।','Templates থেকে reply উত্তর তৈরি রাখুন।'],
  ['Meeting / Discovery Call','Client-এর সমস্যা শোনাই বিক্রির অর্ধেক।','৫টি প্রশ্নের list তৈরি করুন।'],
  ['Proposal ও Pricing','পরিষ্কার দাম ও কাজের সীমা ঝামেলা কমায়।','Price Calculator দিয়ে একটি package সাজান।'],
  ['Negotiation','দাম কমানো নয়, মূল্য বোঝানো।','"দাম বেশি" উত্তরের template অনুশীলন করুন।'],
  ['Payment ও Invoice','আগে অগ্রিম, পরে কাজ — নিরাপদ পথ।','Invoice format তৈরি রাখুন।'],
  ['Project Delivery','সময়ে ও মানসম্মত delivery-ই repeat client আনে।','Delivery checklist বানান।'],
  ['Testimonial ও Repeat Client','সন্তুষ্ট client-ই সেরা বিজ্ঞাপন।','কাজ শেষে testimonial চাওয়ার template রাখুন।'],
  ['Fiverr / Upwork Basics','Marketplace বাড়তি আয়ের পথ।','একটি gig/service page সাজান।'],
  ['AI Tool দিয়ে দ্রুত Delivery','AI গতি বাড়ায়, মান আপনার হাতে।','একটি AI tool দিয়ে একটি page বানিয়ে দেখুন।']
];
RENDER.academy = () => {
  const done = SKILLS.filter((_, i) => S.progress['skill' + i]).length;
  $('#view').innerHTML = `<h1>Academy</h1><p class="sub">Client পেতে লাগে এমন ১৫টি skill, ধাপে ধাপে। (${done}/${SKILLS.length} শেষ)</p>
  <div class="progress"><div style="width:${done / SKILLS.length * 100}%"></div></div>
  ${SKILLS.map(([t, why, todayTask], i) => `<div class="card"><div class="check">
    <input type="checkbox" ${S.progress['skill' + i] ? 'checked' : ''} onchange="S.progress['skill${i}']=this.checked;save();RENDER.academy()">
    <div><b>${i + 1}. ${t}</b><p class="small">কেন: ${why}<br>আজ করুন: ${todayTask}</p></div></div></div>`).join('')}`;
};

const ROADMAP = [
  ['দিন ১–৭: ভিত্তি','Settings, portfolio, niche ও দেশ ঠিক করুন। প্রথম ২০–৫০টি lead সংগ্রহ করুন।'],
  ['দিন ৮–৩০: প্রথম Outreach','প্রতিদিন ২০–৩০টি মানসম্মত email, follow-up নিয়মিত। লক্ষ্য: প্রথম reply।'],
  ['দিন ৩১–৬০: Reply থেকে Project','Meeting, proposal, দাম আলোচনা। লক্ষ্য: প্রথম paid project।'],
  ['দিন ৬১–৯০: বড় হওয়া','দ্বিতীয় niche, repeat client, testimonial, ধীরে দাম বাড়ানো।']
];
RENDER.roadmap = () => {
  $('#view').innerHTML = `<h1>90-Day Financial Freedom Roadmap</h1>
  <p class="sub">এটি একটি roadmap, income-এর guarantee নয়। প্রতিদিন ১–২ ঘণ্টা সৎ কাজই আসল পথ।</p>
  ${ROADMAP.map(([t, d], i) => `<div class="card"><div class="check">
    <input type="checkbox" ${S.progress['road' + i] ? 'checked' : ''} onchange="S.progress['road${i}']=this.checked;save()">
    <div><b>${t}</b><p class="small">${d}</p></div></div></div>`).join('')}
  <div class="card"><h3>প্রতিদিনের Routine (১–২ ঘণ্টা)</h3>
  <p class="small">২০ মিনিট lead খোঁজা ও scan · ২০ মিনিট verify + email · ১৫ মিনিট follow-up · ১৫ মিনিট reply ও CRM · ৩০ মিনিট একটি skill practice</p></div>`;
};

const TEMPLATES = [
  ['Cold Email (website সমস্যা ধরে)','প্রথম যোগাযোগের জন্য।','Hello [Business] team,\n\nWhile looking at your website, I noticed [specific issue]. I help businesses fix exactly this, and I would be glad to show you what I would improve.\n\nShall I send a short summary?'],
  ['Follow-up ১','৫ দিন পর।','Hello [Business] team,\n\nJust floating this to the top of your inbox. The website point I mentioned is a quick win. Shall I send the short summary?'],
  ['Follow-up ২ (শেষ)','আরও ৭ দিন পর, ভদ্রভাবে শেষ।','Hello [Business] team,\n\nI will close the loop here. If improving your website becomes a priority later, I would be happy to help. Wishing you well.'],
  ['Reply: আগ্রহী','Client আগ্রহ দেখালে।','Thank you for your reply. Here is the short summary: [points]. Would a 15-minute call this week suit you to go through it together?'],
  ['দাম জিজ্ঞেস করলে','সরাসরি পরিষ্কার উত্তর।','Thank you for asking. For [service], my price starts at $[amount], depending on pages and features. If you share a little about what you need, I will give you an exact quote with no surprises.'],
  ['"দাম বেশি" বললে','মূল্য বোঝান, তর্ক নয়।','I completely understand. The price covers [design, mobile version, speed, revisions and support]. If it helps, we can start with a smaller first step and grow from there.'],
  ['Meeting ঠিক করা','সময় প্রস্তাব করুন।','Would [day] at [time] work for a short call? I will keep it to 15 minutes and share my screen so you can see the ideas clearly.'],
  ['Proposal পাঠানো','কাজ, সময়, দাম পরিষ্কার।','As discussed, here is my proposal: [scope]. Timeline: [days]. Investment: $[amount] (50% to start, 50% on delivery). Happy to answer any questions.'],
  ['Payment Reminder','ভদ্র মনে করানো।','Hello [Name], a friendly reminder about invoice [number] for $[amount]. Please let me know if you need anything from my side. Thank you.'],
  ['কাজ শেষে ধন্যবাদ','সম্পর্ক ধরে রাখা।','Thank you for trusting me with this project. It was a pleasure working with you. I am here if you need updates or new pages anytime.'],
  ['Testimonial চাওয়া','সন্তুষ্ট client-এর কাছে।','If you are happy with the work, a short testimonial would mean a lot and help other businesses find me. Only if you are comfortable, of course.'],
  ['Opt-out উত্তর','"না" বললে সম্মান করুন।','Understood, thank you for letting me know. I will not contact you again. Wishing you and the team all the best.']
];
RENDER.templates = () => {
  $('#view').innerHTML = `<h1>Templates</h1><p class="sub">তৈরি English উত্তর, বাংলায় ব্যাখ্যাসহ। [ ] জায়গাগুলো নিজের তথ্য দিয়ে বদলে নিন, signature যোগ করুন।</p>
  ${TEMPLATES.map(([t, bn, body], i) => `<div class="card"><h3>${i + 1}. ${t}</h3><p class="small">${bn}</p><pre>${esc(body)}</pre>
  <button class="btn small ghost" onclick="copyText(${JSON.stringify(body)})">📋 Copy</button></div>`).join('')}`;
};

RENDER.calculator = () => {
  $('#view').innerHTML = `<h1>Service Price Calculator</h1>
  <p class="sub">কত দাম চাইবেন তার ধারণা নিন। এটি হিসাবের সাহায্য মাত্র — শেষ দাম কাজ ও client অনুযায়ী ঠিক করুন।</p>
  <div class="card">
    <div class="grid">
      <div><label>Service</label><select id="calcService" onchange="toggleCustomService('calc')">${serviceOptions()}</select>${customServiceField('calc')}</div>
      <div><label>আনুমানিক ঘণ্টা</label><input id="cHours" type="number" value="20" min="1"></div>
      <div><label>ঘণ্টাপ্রতি rate (USD)</label><input id="cRate" type="number" value="15" min="1"></div>
      <div><label>Revision কয়বার</label><input id="cRev" type="number" value="2" min="0"></div>
    </div>
    <button class="btn" onclick="runCalc()">হিসাব করুন</button>
    <div id="cOut" style="margin-top:14px"></div>
  </div>`;
};
function runCalc() {
  const h = Number($('#cHours').value) || 0, r = Number($('#cRate').value) || 0, rev = Number($('#cRev').value) || 0;
  const base = h * r, total = Math.round(base * (1 + rev * 0.08));
  $('#cOut').innerHTML = `<div class="good"><b>${esc(resolveService('calc'))}</b><br>
  প্রস্তাবিত দাম: <b>$${Math.round(total * 0.85)} – $${Math.round(total * 1.2)}</b> (মাঝামাঝি $${total})<br>
  <span class="small">শুরুতে ৫০% অগ্রিম নিন। দাম বলার সময় কী কী পাবেন তা পরিষ্কার করে বলুন।</span></div>`;
}

const GLOSSARY = [
  ['Lead','সম্ভাব্য client — যে business-এর আপনার service দরকার হতে পারে।'],
  ['Bounce','Email পৌঁছাতে না পেরে ফেরত আসা। বেশি bounce হলে আপনার email spam-এ যেতে থাকে।'],
  ['Verification','Email-টা আসল কিনা যাচাই করা।'],
  ['VALID','Provider নিশ্চিত করেছে mailbox আছে। নিশ্চিন্তে পাঠানো যায়।'],
  ['UNKNOWN','Domain ঠিক আছে, কিন্তু mailbox নিশ্চিত নয়। সাবধানে।'],
  ['Catch-all','Domain সব email গ্রহণ করে, তাই কোনটা আসল বোঝা যায় না।'],
  ['CRM','Client-এর হিসাব রাখার খাতা — কে কোন অবস্থায় আছে।'],
  ['Follow-up','উত্তর না এলে কিছুদিন পর ভদ্রভাবে আবার মনে করানো।'],
  ['Outreach','নিজে থেকে client-এর কাছে পৌঁছানো, যেমন cold email।'],
  ['Niche','এক ধরনের business-এ মনোযোগ, যেমন শুধু Real Estate।'],
  ['Suppression List','যাদের আর email পাঠানো হবে না তাদের তালিকা।'],
  ['Signature','Email-এর নিচে আপনার নাম, প্রতিষ্ঠান, website, email।']
];
RENDER.glossary = () => {
  $('#view').innerHTML = `<h1>সহজ ভাষায়</h1><p class="sub">Technical শব্দের সহজ মানে।</p>
  ${GLOSSARY.map(([t, d]) => `<div class="card"><b>${t}</b><p class="small">${d}</p></div>`).join('')}`;
};

RENDER.integrations = () => {
  $('#view').innerHTML = `<h1>API Integrations</h1>
  <p class="sub">যা যুক্ত আছে তাই বলা হবে, যা নেই তাও সৎভাবে। কোনো fake "Connected" নয়।</p>
  <div class="card"><h3>OpenStreetMap ${badge('Active — public source', 'b-ok')}</h3>
  <p class="small">Lead Finder এই আসল public source থেকেই business আনে। কোনো key লাগে না।<br>Business data: OpenStreetMap (© OpenStreetMap contributors)</p></div>
  <div class="card"><h3>ZeroBounce <span id="zbBadge">${badge('Checking…', 'b-grey')}</span></h3>
  <p class="small">Email যাচাইয়ে আসল <b>VALID/INVALID</b> পাওয়া যায় এবং Strict Send Gate পুরোপুরি কাজ করে।<br>
  যোগ করার নিয়ম: Vercel project → <b>Settings → Environment Variables</b> → নাম <code>ZEROBOUNCE_API_KEY</code>, value-তে আপনার key → Save → <b>Redeploy</b>। Key কখনো GitHub-এ বা chat-এ দেবেন না।</p></div>
  <div class="card"><h3>NeverBounce ${badge('Optional second opinion — not connected', 'b-grey')}</h3>
  <p class="small">High-value lead-এর দ্বিতীয় যাচাইয়ের জন্য রাখা। এখন দরকার নেই।</p></div>
  ${['Google Places','Google PageSpeed Insights','Hunter','Snov.io','OpenAI','Gmail'].map(n => `<div class="card"><h3>${n} ${badge('Not connected', 'b-grey')}</h3><p class="small">এখন যুক্ত নয়। দরকার হলে পরে যোগ করা যাবে; এখনকার কাজ এগুলো ছাড়াই চলবে।</p></div>`).join('')}`;
  fetch('/api/health').then(r=>r.json()).then(h=>{const el=document.getElementById('zbBadge');if(el)el.innerHTML=h.zerobounceConfigured?badge('Connected — live verification','b-ok'):badge('Not connected','b-warn');}).catch(()=>{});
};

RENDER.settings = () => {
  const s = S.settings;
  $('#view').innerHTML = `<h1>Settings</h1>
  <p class="sub">এখানে যা লিখবেন, প্রতিটি email-এর signature-এ automatic বসবে।</p>
  <div class="card">
    <label>আপনার নাম</label><input id="setName" value="${esc(s.name)}" placeholder="Mohammad Rabiul Hossain">
    <label>আপনার Email</label><input id="setEmail" value="${esc(s.email)}" placeholder="admin@freedomitinstitutions.com">
    <label>Professional Title</label><input id="setTitle" value="${esc(s.title || '')}" placeholder="Web Designer & WordPress Expert">
    <label>প্রতিষ্ঠানের নাম</label><input id="setInst" value="${esc(s.institution)}">
    <label>Website</label><input id="setWeb" value="${esc(s.website)}">
    <div class="grid">
      <div><label>দিনে সর্বোচ্চ outreach (cap)</label><input id="setCap" type="number" value="${s.dailyCap}"></div>
      <div><label>Follow-up ১ (দিন পর)</label><input id="setF1" type="number" value="${s.follow1}"></div>
      <div><label>Follow-up ২ (আরও দিন পর)</label><input id="setF2" type="number" value="${s.follow2}"></div>
    </div>
    <button class="btn" onclick="saveSettings()">Save করুন</button>
    <p class="small">মনে রাখবেন: দিনে ৩০০ হলো সর্বোচ্চ cap, শুরুর সংখ্যা নয়। শুরুতে ২০–৩০টি করে পাঠান।</p>
  </div>
  <div class="card"><h3>আপনার Data</h3>
  <p class="small">এই version-এ lead, CRM, settings — সব আপনার নিজের browser-এ থাকে। অন্য PC/browser-এ গেলে data পাবেন না, তাই মাঝে মাঝে CRM থেকে Backup download করে রাখুন। পরের ধাপে accountসহ database (Supabase) যোগ করা যাবে।</p>
  <div class="row"><button class="btn small ghost" onclick="exportBackup()">Backup Download</button>
  <button class="btn small ghost" onclick="if(confirm('সব data মুছে ফেলবেন?')){localStorage.removeItem('fgh_v1');location.reload()}">সব Data মুছুন</button></div></div>`;
};
function saveSettings() {
  S.settings = { ...S.settings, name: $('#setName').value.trim(), email: $('#setEmail').value.trim(), title: $('#setTitle').value.trim(), institution: $('#setInst').value.trim(), website: $('#setWeb').value.trim(),
    dailyCap: Number($('#setCap').value) || 300, follow1: Number($('#setF1').value) || 5, follow2: Number($('#setF2').value) || 7 };
  save(); toast('Settings save হয়েছে');
}

go('home');
if (!profileComplete()) { let skipped = false; try { skipped = sessionStorage.getItem('fgh_profile_skip') === '1'; } catch {} if (!skipped) setTimeout(() => openProfileSetup(), 400); }
