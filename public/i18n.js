'use strict';
/* FIT Global Client Hunter — Bangla / English language system.
   Auto-detect: saved choice (localStorage fit_lang) > browser language
   (bn* = Bangla, anything else = English). Manual switcher in the sidebar.
   English mode translates the original Bangla UI text via a dictionary;
   Bangla mode restores the exact original text. User data (lead names,
   emails, notes in inputs) is never touched. */
(function () {
  var DICT = {
    /* CRM tabs / dashboard cards */
    'সব Lead': 'All Leads',
    'নতুন Lead': 'New Leads',
    'পাঠানো হয়েছে': 'Sent',
    'Follow-up': 'Follow-up',
    'Client হয়েছে': 'Became Clients',
    'এই category-তে কোনো lead নেই।': 'No leads in this category.',
    'যেকোনো card-এ click করলেই সেই lead-গুলো দেখা যাবে।': 'Click any card to see those leads.',
    'সব সংখ্যা আপনার আসল data থেকে — কোনো বানানো হিসাব নেই। যেকোনো card-এ click করলেই সেই lead-গুলো দেখা যাবে।': 'Every number comes from your real data — no made-up figures. Click any card to see those leads.',
    'not verified': 'not verified',
    '✅ Strict Send Gate pass — এই lead-কে পাঠানো নিরাপদ।': '✅ Strict Send Gate passed — safe to send to this lead.',
    /* lead finder city/category */
    '✍ নিজের শহর লিখুন (Custom)': '✍ Write Your Own City (Custom)',
    '✍ নিজের Category লিখুন (Custom)': '✍ Write Your Own Category (Custom)',
    'আপনার শহরের নাম লিখুন': 'Write Your City Name',
    'আপনার Business Category লিখুন': 'Write Your Business Category',
    'যেমন: Austin': 'e.g. Austin',
    'যেমন: Plumbing Companies': 'e.g. Plumbing Companies',
    'আগে শহরের নাম লিখুন': 'Please write the city name first',
    'আগে Business Category লিখুন': 'Please write the business category first',
    /* custom service */
    '✍ নিজের Service লিখুন (Custom)': '✍ Write Your Own Service (Custom)',
    'আপনার Service title লিখুন': 'Write Your Service Title',
    'যেমন: Restaurant Website Design': 'e.g. Restaurant Website Design',
    /* CRM send mail */
    /* profile setup / automated signature */
    'আপনার Profile সাজান': 'Set Up Your Profile',
    'একবার আপনার তথ্য দিলেই প্রতিটি email-এর signature-এ automatic বসে যাবে — নাম, professional title, প্রতিষ্ঠান, website ও email।': 'Add your details once and they will appear automatically in every email signature — name, professional title, institution, website and email.',
    'পুরো নাম': 'Full Name',
    'পরে করব': 'Do it later',
    'নাম, email ও professional title দিন': 'Please add your name, email and professional title',
    'Profile save হয়েছে — signature automatic বসবে': 'Profile saved — your signature will be added automatically',
    /* WhatsApp leads */
    'WhatsAppসহ Lead': 'Leads with WhatsApp',
    'WhatsApp Lead': 'WhatsApp Leads',
    'শুধু নিশ্চিত WhatsApp number পাওয়া lead এখানে। WhatsApp Message বাটনে click করলেই অবস্থা অনুযায়ী message তৈরি হবে — website সমস্যা থাকলে Redesign, website না থাকলে New Website offer, সব ঠিক থাকলে Maintenance।': 'Only leads with a confirmed WhatsApp number are here. Click WhatsApp Message and the message is created by condition — Redesign if the website has problems, a New Website offer if there is no website, Maintenance if all is well.',
    '✉ Email পাওয়া গেছে': '✉ Email Found',
  'আগ্রহী নয়': 'Not Interested',
    'WhatsApp পাওয়া গেছে': 'WhatsApp Found',
    'নাম/email/WhatsApp খুঁজুন': 'Search name/email/WhatsApp',
    'WhatsAppসহ কোনো lead এখনো নেই। শুধু নিশ্চিত WhatsApp number পাওয়া lead-ই এখানে আসবে — Phone মানেই WhatsApp নয়।': 'No leads with WhatsApp yet. Only leads with a confirmed WhatsApp number appear here — a phone number is not a WhatsApp number.',
    'Message-এর ধরন': 'Message type',
    'Redesign — website সমস্যা ঠিক করা': 'Redesign — fix website problems',
    'Maintenance — website যত্ন ও update': 'Maintenance — website care & updates',
    'New Website — নতুন website-এর offer': 'New Website — offer for a new website',
    'Message (নিজের মতো বদলাতে পারবেন)': 'Message (you can edit it)',
    'WhatsApp-এ পাঠান': 'Send on WhatsApp',
    'Message আবার তৈরি হয়েছে': 'Message regenerated',
    'Automatic বাছা হয়েছে: website scan-এ আসল সমস্যা পাওয়া গেছে, তাই Redesign message।': 'Chosen automatically: real problems were found in the website scan, so this is a Redesign message.',
    'Automatic বাছা হয়েছে: এই business-এর website পাওয়া যায়নি, তাই New Website offer message।': 'Chosen automatically: no website was found for this business, so this is a New Website offer message.',
    'Automatic বাছা হয়েছে: website আছে, scan-এ redesign সমস্যা পাওয়া যায়নি, তাই Maintenance message।': 'Chosen automatically: a website exists and no redesign problem was found in the scan, so this is a Maintenance message.',
    'সতর্কতা: এই number-এ country code নাও থাকতে পারে। পাঠানোর আগে number-টি যাচাই করুন — country code ছাড়া WhatsApp খুলবে না।': 'Warning: this number may not include a country code. Please check the number before sending — WhatsApp will not open without a country code.',
    'WhatsApp খুলবে আপনার নিজের account-এ — সেখানে দেখে নিয়ে নিজে Send চাপবেন। কোনো silent বা bulk sending হয় না।': 'WhatsApp will open in your own account — review there and click Send yourself. No silent or bulk sending.',
    'WhatsApp-এ Send চাপা হয়ে গেলে এখানে confirm করুন — lead-টি automatic Follow-up-এ চলে যাবে (': 'After clicking Send in WhatsApp, confirm here — this lead will automatically move into Follow-up (',
    '✉ Mail পাঠান': '✉ Send Mail',
    'Mail পাঠান': 'Send Mail',
    'বন্ধ করুন': 'Close',
    'কার কাছে (To)': 'To',
    'Subject বাছুন': 'Choose a subject',
    'Subject (নিজের মতো বদলাতে পারবেন)': 'Subject (you can edit it)',
    'Gmail-এ পাঠান': 'Send in Gmail',
    'Mail app দিয়ে পাঠান': 'Send with mail app',
    'Copy করুন': 'Copy',
    'আবার তৈরি করুন': 'Regenerate',
    'Email আবার তৈরি হয়েছে': 'Email regenerated',
    'পাঠানো হয়েছে — Follow-up-এ রাখুন': 'Sent — put into Follow-up',
    'Gmail খুলবে আপনার নিজের account-এ — সেখানে দেখে নিয়ে নিজে Send চাপবেন। কোনো silent বা bulk sending হয় না, inbox-এ পৌঁছানোর guarantee-ও নেই। শুরুতে দিনে ২০–৩০টির বেশি পাঠাবেন না।': 'Gmail will open in your own account — review there and click Send yourself. No silent or bulk sending, and no inbox-placement guarantee. Start with no more than 20–30 per day.',
    'Gmail-এ Send চাপা হয়ে গেলে এখানে confirm করুন — lead-টি automatic Follow-up-এ চলে যাবে (': 'After clicking Send in Gmail, confirm here — this lead will automatically move into Follow-up (',
    'দিন পর প্রথম follow-up)।': 'days to first follow-up).',
    'লাইট': 'Light',
    'ডার্ক': 'Dark',
    /* sidebar / chrome */
    'সবার জন্য উন্মুক্ত · একটাই premium version': 'Open to everyone · one premium version',
    'সবার জন্য উন্মুক্ত': 'Open to Everyone',
    'আস্থার পরিবার': 'A Family of Trust',
    'এই version-এ আপনার data আপনার নিজের browser-এ থাকে।': 'In this version your data stays in your own browser.',
    'শুরু করুন এখানে': 'Start Here',
    'সহজ ভাষায়': 'In Simple Words',
    /* home */
    'আসল client খুঁজুন, সৎ পথে।': 'Find real clients, the honest way.',
    'সবার জন্য উন্মুক্ত — কোনো free/premium আলাদা version নেই, একটাই premium version, সব feature সবার জন্য। আসল business, প্রকাশিত email, সৎ verification আর মানবিক outreach দিয়ে ধাপে ধাপে client পাওয়ার পুরো system।': 'is open to everyone — there is no separate free/premium version, just one premium version with every feature for everyone. A complete step-by-step system to win clients with real businesses, published emails, honest verification and human outreach.',
    'Lead খুঁজুন': 'Find Leads',
    'Founder-এর বার্তা': "Founder's Message",
    'আসসালামু আলাইকুম। আপনারা শুধু একটি কোর্সে যুক্ত হননি, যুক্ত হয়েছেন একটি': 'Assalamu Alaikum. You have not merely joined a course, you have joined a',
    'আস্থার পরিবারে': 'family of trust',
    'এই platform-টি আমি ভালোবেসে সবার জন্য উন্মুক্ত করে দিলাম। মনে রাখবেন, Financial Freedom কোনো জাদু নয় — এটি skill, প্রতিদিনের সৎ কাজ আর ধৈর্যের roadmap। আমরা দিচ্ছি সঠিক পথ আর আসল data; হাঁটতে হবে আপনাদেরই, আমরা পাশে আছি।': 'I have opened this platform to everyone, with love. Remember, Financial Freedom is not magic — it is a roadmap of skill, honest daily work and patience. We provide the right path and real data; the walking is yours, and we are beside you.',
    'আসল Business': 'Real Businesses',
    'OpenStreetMap থেকে সত্যিকারের business, ভুয়া lead নয়।': 'Real businesses from OpenStreetMap, never fake leads.',
    'প্রকাশিত Email': 'Published Emails',
    'শুধু official website-এ প্রকাশিত email, sourceসহ। অনুমান করা email কখনো নয়।': 'Only emails published on the official website, with source. Never guessed emails.',
    'সৎ Verification': 'Honest Verification',
    'VALID না হলে VALID বলা হয় না। যাচাইহীন email outreach-এ যায় না।': 'If it is not VALID, we never call it VALID. Unverified emails never go to outreach.',
    'মানবিক Email': 'Human Emails',
    'আসল website সমস্যা ধরে লেখা, আপনার নাম-email automatic signatureসহ।': 'Written around real website problems, with your name and email in an automatic signature.',
    '৫ দিন, তারপর ৭ দিন — তারিখ নিজে নিজে তৈরি হয়।': '5 days, then 7 days — the dates are created automatically.',
    '১৫টি skill আর 90 দিনের পরিকল্পনা, ধাপে ধাপে।': '15 skills and a 90-day plan, step by step.',
    'সৎ কথা: কোনো system-ই client বা inbox-এ পৌঁছানোর guarantee দিতে পারে না। এই platform আপনার সম্ভাবনা সবচেয়ে বেশি বাড়ায় — সঠিক lead, সঠিক email, সঠিক follow-up দিয়ে।': 'Honest truth: no system can guarantee clients or inbox placement. This platform raises your chances the most — with the right leads, the right emails and the right follow-ups.',
    /* wizard */
    'শেষ)': 'done)',
    'ধাপ': 'Step',
    'এই ধাপে যান': 'Go to this step',
    'Profile সাজান': 'Set Up Your Profile',
    'Settings-এ নিজের নাম, email, প্রতিষ্ঠান, website লিখুন। প্রতিটি email-এ এগুলো automatic বসবে।': 'Enter your name, email, institution and website in Settings. They will be added to every email automatically.',
    'Niche ও দেশ বাছুন': 'Choose a Niche and Country',
    'একটি business ধরন (যেমন Real Estate) আর একটি দেশ ঠিক করুন। সব একসঙ্গে নয়।': 'Pick one business type (for example Real Estate) and one country. Not everything at once.',
    'একটি niche ও একটি দেশ ঠিক করুন।': 'Choose one niche and one country.',
    'Global Lead Finder-এ Search করুন। যোগাযোগের উপায় আছে এমন business-ই সামনে আসবে।': 'Search in the Global Lead Finder. Only businesses with a way to contact them will appear.',
    'Website দেখুন': 'Check the Website',
    'Scanner দিয়ে website-এর আসল সমস্যা জানুন। এই সমস্যাই আপনার email-এর মূল কথা।': 'Use the Scanner to find the real problems on the website. That problem is the heart of your email.',
    'Email যাচাই করুন': 'Verify the Email',
    'Verification-এ email পরীক্ষা করুন। INVALID/DISPOSABLE হলে পাঠাবেন না।': 'Check the email in Verification. If it is INVALID or DISPOSABLE, do not send.',
    'Email লিখুন ও পাঠান': 'Write and Send the Email',
    'Email Writer থেকে তৈরি email copy করে নিজের Gmail থেকে পাঠান। শুরুতে দিনে ২০–৩০টি।': 'Copy the prepared email from the Email Writer and send it from your own Gmail. Start with 20–30 per day.',
    'Follow-up ও হিসাব': 'Follow-up and Records',
    'CRM-এ Contacted করুন, ৫ দিন পর follow-up পাঠান। Reply এলে status বদলান।': 'Mark Contacted in the CRM and send a follow-up after 5 days. Update the status when a reply arrives.',
    /* dashboard */
    'সব সংখ্যা আপনার আসল data থেকে — কোনো বানানো হিসাব নেই।': 'Every number comes from your real data — no made-up figures.',
    'মোট Lead': 'Total Leads',
    'Emailসহ Lead': 'Leads with Email',
    'Reply পেয়েছেন': 'Replies Received',
    'Client হয়েছেন': 'Became Clients',
    'Follow-up বাকি আজ': 'Follow-ups Due Today',
    'Draft তৈরি': 'Drafts Created',
    'এখনো কোনো lead নেই': 'No leads yet',
    'প্রথম search চালালেই এখানে হিসাব দেখা যাবে।': 'Run your first search and the numbers will appear here.',
    'প্রথম Lead খুঁজুন': 'Find Your First Lead',
    'আজকের পরের কাজ': "Today's Next Task",
    'আজ কোনো follow-up বাকি নেই। নতুন lead খুঁজুন অথবা Academy-র একটি skill শেষ করুন।': 'No follow-ups are due today. Find new leads or finish one Academy skill.',
    'টি follow-up বাকি আছে।': ' follow-up(s) are due.',
    'আজ ': 'Today ',
    'Follow-up দেখুন': 'View Follow-ups',
    /* finder */
    'আসল business খুঁজুন OpenStreetMap থেকে। Default-এ শুধু প্রকাশিত email বা নিশ্চিত WhatsApp আছে এমন lead আসবে; বাকিরা বাদ যাবে, সংখ্যাও দেখাবে। Phone মানেই WhatsApp নয়।': 'Find real businesses from OpenStreetMap. By default only leads with a published email or a confirmed WhatsApp appear; the rest are dropped and the count is shown. A phone number is not a WhatsApp number.',
    'Country / দেশ': 'Country',
    'City / শহর': 'City',
    'Keyword (ঐচ্ছিক)': 'Keyword (optional)',
    'যেমন: dental': 'e.g. dental',
    'কয়টি lead চান': 'How many leads',
    'শুধু contactable lead': 'Contactable leads only',
    'হ্যাঁ (সুপারিশ করা)': 'Yes (recommended)',
    'না, সব দেখান': 'No, show all',
    'Search করুন': 'Search',
    'Search-এ ২০–৬০ সেকেন্ড লাগতে পারে, website থেকে email খোঁজা হয় বলে।': 'Search may take 20–60 seconds because emails are looked up from websites.',
    'খুঁজছি… অপেক্ষা করুন': 'Searching… please wait',
    'Business খোঁজা হচ্ছে, তারপর official website থেকে প্রকাশিত email যাচাই হচ্ছে…': 'Searching businesses, then checking published emails from their official websites…',
    'টি contactable lead পাওয়া গেছে': ' contactable lead(s) found',
    'টি বাদ (যোগাযোগের উপায় নেই)': ' dropped (no way to contact)',
    'মোট pool': 'total pool',
    'টি': '',
    'ফলাফল': 'Results',
    'সব CRM-এ Save করুন': 'Save All to CRM',
    'যোগাযোগ': 'Contact',
    'এই search-এ contactable lead পাওয়া যায়নি। অন্য শহর/category চেষ্টা করুন — সংখ্যা বাড়াতে ভুয়া lead দেওয়া হয় না।': 'No contactable leads found in this search. Try another city or category — we never add fake leads just to raise the count.',
    'সমস্যা হয়েছে:': 'Something went wrong:',
    'কিছুক্ষণ পর আবার চেষ্টা করুন।': 'Please try again in a little while.',
    'এই lead আগেই CRM-এ আছে': 'This lead is already in the CRM',
    'CRM-এ save হয়েছে:': 'Saved to CRM:',
    'সব lead CRM-এ save হয়েছে': 'All leads saved to CRM',
    /* scanner */
    'Website-এর আসল সমস্যা আর প্রকাশিত email বের করুন। যা পাওয়া যাবে শুধু সেটাই দেখাবে — বানানো issue নয়।': 'Find the real problems on a website and its published emails. Only what is actually found is shown — no invented issues.',
    'CRM lead বাছুন': 'Choose a CRM lead',
    '— নিজে URL লিখুন —': '— Type a URL yourself —',
    'Scan করুন': 'Scan',
    'আগে website URL লিখুন': 'Please enter a website URL first',
    'Scan হচ্ছে…': 'Scanning…',
    'Website খোলা যায়নি।': 'The website could not be opened.',
    'প্রকাশিত Email পাওয়া গেছে': 'Published Emails Found',
    'হ্যাঁ': 'Yes',
    'না': 'No',
    '(নেই)': '(none)',
    'শনাক্ত হয়নি': 'Not detected',
    'যাচাই করা page:': 'Pages checked:',
    'আসল সমস্যা (evidenceসহ)': 'Real Problems (with evidence)',
    'সুযোগ:': 'Opportunity:',
    'বড় কোনো সমস্যা পাওয়া যায়নি।': 'No major problems were found.',
    'প্রকাশিত Email': 'Published Email',
    'কোনো প্রকাশিত email পাওয়া যায়নি। অনুমান করে বানানো হবে না।': 'No published email was found. We will not invent one by guessing.',
    'CRM lead-এর সঙ্গে যুক্ত করুন': 'Attach to CRM Lead',
    'সমস্যা:': 'Problem:',
    'এই website-এর lead CRM-এ নেই। আগে Lead Finder থেকে save করুন।': 'No CRM lead exists for this website. Save it from the Lead Finder first.',
    'Scan যুক্ত হয়েছে:': 'Scan attached:',
    /* verification */
    'Email আসল নাকি ভুয়া যাচাই করুন।': 'Check whether an email is real or fake.',
    'সৎ নিয়ম:': 'Honest rule:',
    'ZeroBounce যোগ না থাকলে সবচেয়ে ভালো result হবে': 'Without ZeroBounce connected, the best possible result is',
    '— mailbox নিশ্চিত নয়। VALID শুধু provider নিশ্চিত করলেই।': '— the mailbox is not confirmed. VALID only when the provider confirms it.',
    'একটি email, অথবা প্রতি লাইনে একটি করে অনেকগুলো': 'One email, or many — one per line',
    'Verify করুন': 'Verify',
    'CRM-এর সব email যাচাই করুন': 'Verify All CRM Emails',
    'আগের যাচাই': 'Previous Verifications',
    'আগে email লিখুন': 'Please enter an email first',
    'CRM-এ emailসহ lead নেই': 'No CRM leads with email',
    'যাচাই হচ্ছে…': 'Verifying…',
    'ZeroBounce যুক্ত আছে — VALID মানে provider নিশ্চিত করেছে।': 'ZeroBounce is connected — VALID means the provider has confirmed it.',
    'ZeroBounce এখনো যুক্ত নয়, তাই VALID আসবে না। API Integrations page-এ যোগ করার নিয়ম আছে।': 'ZeroBounce is not connected yet, so no VALID results will appear. The API Integrations page explains how to connect it.',
    /* writer */
    'আসল evidence ধরে মানবিক email তৈরি হয়। Subject, body, follow-up ১ ও ২ — signature-এ আপনার নাম-email automatic। পাঠানোর আগে নিজে পড়ে নিন।': 'Human emails are written from real evidence. Subject, body, follow-up 1 and 2 — your name and email go into the signature automatically. Read it yourself before sending.',
    'Lead বাছুন': 'Choose a Lead',
    'Emailসহ lead নেই। আগে Lead Finder থেকে lead save করুন।': 'No leads with email. Save a lead from the Lead Finder first.',
    'Email তৈরি করুন': 'Create Email',
    'Save করা Draft': 'Saved Drafts',
    'Strict Send Gate pass — এই lead-কে পাঠানো নিরাপদ।': 'Strict Send Gate passed — it is safe to send to this lead.',
    'Strict Send Gate pass হয়নি:': 'Strict Send Gate not passed:',
    'Draft দেখতে পারবেন, কিন্তু পাঠানোর আগে যাচাই শেষ করুন।': 'You can view the draft, but finish verification before sending.',
    'ব্যবহৃত evidence:': 'Evidence used:',
    'Follow-up ১ (৫ দিন পর)': 'Follow-up 1 (after 5 days)',
    'Follow-up ২ (আরও ৭ দিন পর)': 'Follow-up 2 (7 more days later)',
    'Draft Save করুন': 'Save Draft',
    'Gmail থেকে পাঠিয়েছি — Mark Sent': 'Sent from Gmail — Mark Sent',
    'Inbox-এ যাওয়ার সম্ভাবনা বাড়াতে: শুরুতে দিনে ২০–৩০টির বেশি পাঠাবেন না, একই email সবাইকে হুবহু পাঠাবেন না।': 'To improve inbox chances: do not send more than 20–30 per day at the start, and never send the identical email to everyone.',
    'Copy হয়েছে': 'Copied',
    'Draft save হয়েছে': 'Draft saved',
    'Sent হিসেবে mark হয়েছে। Follow-up:': 'Marked as sent. Follow-up:',
    /* CRM */
    'সব lead, status, note আর হিসাব এক জায়গায়। Data আপনার browser-এ থাকে — মাঝে মাঝে Backup download করে রাখুন।': 'All leads, statuses, notes and records in one place. Data stays in your browser — download a backup from time to time.',
    'নাম/email খুঁজুন': 'Search name/email',
    'সব status': 'All statuses',
    'Verified Export (শুধু VALID)': 'Verified Export (VALID only)',
    'Backup ফেরত আনুন': 'Restore Backup',
    'মুছুন': 'Delete',
    'কোনো lead নেই। Lead Finder থেকে শুরু করুন।': 'No leads yet. Start from the Lead Finder.',
    'অভিনন্দন! নতুন client হয়েছে।': 'Congratulations! A new client has been won.',
    'এই lead মুছে ফেলবেন?': 'Delete this lead?',
    'CSV download হয়েছে': 'CSV downloaded',
    'Verified export খালি: Strict Send Gate pass করা lead নেই (VALID email লাগবে)।': 'Verified export is empty: no lead passes the Strict Send Gate (a VALID email is required).',
    'টি verified lead export হয়েছে': ' verified lead(s) exported',
    'Backup ফেরত এসেছে': 'Backup restored',
    'Backup file ঠিক নেই': 'The backup file is not valid',
    /* follow-ups */
    'নিয়ম: প্রথম email-এর': 'Rule: follow-up 1 comes',
    'দিন পর follow-up ১, তারপর আরও': 'days after the first email, then follow-up 2 another',
    'দিন পর follow-up ২, তারপর manual list। Reply/opt-out হলে sequence বন্ধ।': 'days later, then the manual list. The sequence stops on reply or opt-out.',
    'আজ বাকি': 'Due Today',
    'আজ কোনো follow-up বাকি নেই।': 'No follow-ups are due today.',
    'সামনে আসছে': 'Coming Up',
    'কিছু নেই।': 'Nothing here.',
    '৩ বার পাঠানোর পরও reply আসেনি — পরে নিজে সিদ্ধান্ত নিয়ে যোগাযোগ করুন।': 'No reply even after 3 sends — contact them later only if you decide to.',
    'কেউ নেই।': 'Nobody here.',
    'তারিখ': 'date',
    'পাঠিয়েছি': 'Sent',
    'Reply এসেছে': 'Reply Received',
    'Manual list-এ গেছে': 'Moved to the manual list',
    'Suppression list-এ যোগ হয়েছে — আর email যাবে না': 'Added to the suppression list — no more emails will be sent',
    /* academy */
    'Client পেতে লাগে এমন ১৫টি skill, ধাপে ধাপে।': 'The 15 skills you need to win clients, step by step.',
    'কেন:': 'Why:',
    'আজ করুন:': 'Do today:',
    'ও GitHub': '& GitHub',
    'Client আগে কাজ দেখতে চায়।': 'Clients want to see your work first.',
    '৩টি সেরা project live linkসহ সাজান।': 'Arrange your 3 best projects with live links.',
    'Niche বাছাই': 'Choosing a Niche',
    'এক ধরনের business-এ বিশেষজ্ঞ হলে বিশ্বাস বাড়ে।': 'Specialising in one type of business builds trust.',
    'Lead খোঁজা': 'Finding Leads',
    'সঠিক business ছাড়া email বৃথা।': 'Without the right business, email is wasted.',
    'Lead Finder-এ প্রথম ২০টি contactable lead save করুন।': 'Save your first 20 contactable leads in the Lead Finder.',
    'Email Verification ও Bounce নিরাপত্তা': 'Email Verification & Bounce Safety',
    'ভুল email-এ পাঠালে domain-এর সুনাম নষ্ট হয়।': 'Sending to wrong emails damages your domain reputation.',
    'সব lead-এর email verify করুন।': 'Verify the email of every lead.',
    'English Outreach লেখা': 'Writing English Outreach',
    'ছোট, মানবিক, নির্দিষ্ট email-ই reply আনে।': 'Short, human, specific emails are what bring replies.',
    'একটি email নিজে পড়ে সম্পাদনা করুন।': 'Read and edit one email yourself.',
    'বেশিরভাগ reply আসে follow-up থেকে।': 'Most replies come from follow-ups.',
    'আজকের follow-up list শেষ করুন।': "Finish today's follow-up list.",
    'Reply সামলানো': 'Handling Replies',
    'দ্রুত ও ভদ্র উত্তর আস্থা তৈরি করে।': 'Fast, polite replies build trust.',
    'Templates থেকে reply উত্তর তৈরি রাখুন।': 'Prepare reply answers from the Templates.',
    'Client-এর সমস্যা শোনাই বিক্রির অর্ধেক।': "Listening to the client's problem is half the sale.",
    '৫টি প্রশ্নের list তৈরি করুন।': 'Prepare a list of 5 questions.',
    'Proposal ও Pricing': 'Proposal & Pricing',
    'পরিষ্কার দাম ও কাজের সীমা ঝামেলা কমায়।': 'Clear pricing and scope prevent trouble later.',
    'Price Calculator দিয়ে একটি package সাজান।': 'Build one package with the Price Calculator.',
    'দাম কমানো নয়, মূল্য বোঝানো।': 'Do not cut the price; explain the value.',
    '"দাম বেশি" উত্তরের template অনুশীলন করুন।': 'Practise the "price is too high" reply template.',
    'Payment ও Invoice': 'Payment & Invoice',
    'আগে অগ্রিম, পরে কাজ — নিরাপদ পথ।': 'Advance first, work later — the safe path.',
    'Invoice format তৈরি রাখুন।': 'Keep an invoice format ready.',
    'সময়ে ও মানসম্মত delivery-ই repeat client আনে।': 'On-time, quality delivery brings repeat clients.',
    'Delivery checklist বানান।': 'Make a delivery checklist.',
    'Testimonial ও Repeat Client': 'Testimonials & Repeat Clients',
    'সন্তুষ্ট client-ই সেরা বিজ্ঞাপন।': 'A satisfied client is the best advertisement.',
    'কাজ শেষে testimonial চাওয়ার template রাখুন।': 'Keep a template for asking for a testimonial after the work.',
    'Marketplace বাড়তি আয়ের পথ।': 'Marketplaces are an extra income path.',
    'একটি gig/service page সাজান।': 'Set up one gig/service page.',
    'AI Tool দিয়ে দ্রুত Delivery': 'Fast Delivery with AI Tools',
    'AI গতি বাড়ায়, মান আপনার হাতে।': 'AI brings speed; quality is in your hands.',
    'একটি AI tool দিয়ে একটি page বানিয়ে দেখুন।': 'Build one page with an AI tool and see.',
    /* roadmap */
    'এটি একটি roadmap, income-এর guarantee নয়। প্রতিদিন ১–২ ঘণ্টা সৎ কাজই আসল পথ।': 'This is a roadmap, not an income guarantee. One to two hours of honest work every day is the real path.',
    'দিন ১–৭: ভিত্তি': 'Days 1–7: Foundation',
    'Settings, portfolio, niche ও দেশ ঠিক করুন। প্রথম ২০–৫০টি lead সংগ্রহ করুন।': 'Set up Settings, portfolio, niche and country. Collect your first 20–50 leads.',
    'দিন ৮–৩০: প্রথম Outreach': 'Days 8–30: First Outreach',
    'প্রতিদিন ২০–৩০টি মানসম্মত email, follow-up নিয়মিত। লক্ষ্য: প্রথম reply।': 'Send 20–30 quality emails daily with regular follow-ups. Goal: your first reply.',
    'দিন ৩১–৬০: Reply থেকে Project': 'Days 31–60: Reply to Project',
    'Meeting, proposal, দাম আলোচনা। লক্ষ্য: প্রথম paid project।': 'Meetings, proposals and price discussions. Goal: your first paid project.',
    'দিন ৬১–৯০: বড় হওয়া': 'Days 61–90: Growing Bigger',
    'দ্বিতীয় niche, repeat client, testimonial, ধীরে দাম বাড়ানো।': 'A second niche, repeat clients, testimonials, and slowly raising prices.',
    'প্রতিদিনের Routine (১–২ ঘণ্টা)': 'Daily Routine (1–2 hours)',
    '২০ মিনিট lead খোঁজা ও scan · ২০ মিনিট verify + email · ১৫ মিনিট follow-up · ১৫ মিনিট reply ও CRM · ৩০ মিনিট একটি skill practice': '20 min finding and scanning leads · 20 min verify + email · 15 min follow-up · 15 min replies and CRM · 30 min practising one skill',
    /* templates */
    'তৈরি English উত্তর, বাংলায় ব্যাখ্যাসহ। [ ] জায়গাগুলো নিজের তথ্য দিয়ে বদলে নিন, signature যোগ করুন।': 'Ready English replies with explanations. Replace the [ ] parts with your own details and add your signature.',
    'Cold Email (website সমস্যা ধরে)': 'Cold Email (based on a website problem)',
    'প্রথম যোগাযোগের জন্য।': 'For the first contact.',
    'Follow-up ১': 'Follow-up 1',
    '৫ দিন পর।': 'After 5 days.',
    'Follow-up ২ (শেষ)': 'Follow-up 2 (final)',
    'আরও ৭ দিন পর, ভদ্রভাবে শেষ।': '7 more days later, a polite close.',
    'Reply: আগ্রহী': 'Reply: Interested',
    'Client আগ্রহ দেখালে।': 'When the client shows interest.',
    'দাম জিজ্ঞেস করলে': 'When They Ask the Price',
    'সরাসরি পরিষ্কার উত্তর।': 'A direct, clear answer.',
    '"দাম বেশি" বললে': 'When They Say "Too Expensive"',
    'মূল্য বোঝান, তর্ক নয়।': 'Explain value, never argue.',
    'Meeting ঠিক করা': 'Scheduling a Meeting',
    'সময় প্রস্তাব করুন।': 'Propose a time.',
    'Proposal পাঠানো': 'Sending a Proposal',
    'কাজ, সময়, দাম পরিষ্কার।': 'Scope, timeline and price, all clear.',
    'ভদ্র মনে করানো।': 'A polite reminder.',
    'কাজ শেষে ধন্যবাদ': 'Thank You After the Work',
    'সম্পর্ক ধরে রাখা।': 'Keeping the relationship alive.',
    'Testimonial চাওয়া': 'Asking for a Testimonial',
    'সন্তুষ্ট client-এর কাছে।': 'To a satisfied client.',
    'Opt-out উত্তর': 'Opt-out Reply',
    '"না" বললে সম্মান করুন।': 'Respect a "no".',
    /* calculator */
    'কত দাম চাইবেন তার ধারণা নিন। এটি হিসাবের সাহায্য মাত্র — শেষ দাম কাজ ও client অনুযায়ী ঠিক করুন।': 'Get an idea of what to charge. This is only a calculation aid — set the final price by the work and the client.',
    'আনুমানিক ঘণ্টা': 'Estimated Hours',
    'ঘণ্টাপ্রতি rate (USD)': 'Hourly Rate (USD)',
    'Revision কয়বার': 'Number of Revisions',
    'হিসাব করুন': 'Calculate',
    'প্রস্তাবিত দাম:': 'Suggested price:',
    '(মাঝামাঝি': '(midpoint',
    'শুরুতে ৫০% অগ্রিম নিন। দাম বলার সময় কী কী পাবেন তা পরিষ্কার করে বলুন।': 'Take 50% in advance at the start. When quoting, clearly say what they will receive.',
    /* glossary */
    'Technical শব্দের সহজ মানে।': 'Technical words in simple meaning.',
    'সম্ভাব্য client — যে business-এর আপনার service দরকার হতে পারে।': 'A potential client — a business that may need your service.',
    'Email পৌঁছাতে না পেরে ফেরত আসা। বেশি bounce হলে আপনার email spam-এ যেতে থাকে।': 'An email that cannot be delivered and comes back. Too many bounces push your email toward spam.',
    'Email-টা আসল কিনা যাচাই করা।': 'Checking whether an email is real.',
    'Provider নিশ্চিত করেছে mailbox আছে। নিশ্চিন্তে পাঠানো যায়।': 'The provider has confirmed the mailbox exists. Safe to send.',
    'Domain ঠিক আছে, কিন্তু mailbox নিশ্চিত নয়। সাবধানে।': 'The domain is fine but the mailbox is not confirmed. Be careful.',
    'Domain সব email গ্রহণ করে, তাই কোনটা আসল বোঝা যায় না।': 'The domain accepts every email, so you cannot tell which are real.',
    'Client-এর হিসাব রাখার খাতা — কে কোন অবস্থায় আছে।': 'The record book for clients — who is in what state.',
    'উত্তর না এলে কিছুদিন পর ভদ্রভাবে আবার মনে করানো।': 'A polite reminder a few days later when there is no reply.',
    'নিজে থেকে client-এর কাছে পৌঁছানো, যেমন cold email।': 'Reaching out to clients yourself, such as cold email.',
    'এক ধরনের business-এ মনোযোগ, যেমন শুধু Real Estate।': 'Focusing on one type of business, such as only Real Estate.',
    'যাদের আর email পাঠানো হবে না তাদের তালিকা।': 'The list of people who must never be emailed again.',
    'Email-এর নিচে আপনার নাম, প্রতিষ্ঠান, website, email।': 'Your name, institution, website and email at the bottom of an email.',
    /* integrations */
    'যা যুক্ত আছে তাই বলা হবে, যা নেই তাও সৎভাবে। কোনো fake "Connected" নয়।': 'What is connected will be stated, and what is not, honestly too. No fake "Connected".',
    'HTTPS: হ্যাঁ': 'HTTPS: Yes',
    'HTTPS: না': 'HTTPS: No',
    'Lead Finder এই আসল public source থেকেই business আনে। কোনো key লাগে না।': 'The Lead Finder brings businesses from this real public source. No key needed.',
    'যোগ করলে email যাচাইয়ে আসল': 'Connecting it gives real',
    'পাওয়া যাবে এবং Strict Send Gate পুরোপুরি কাজ করবে।': 'results in email verification, and the Strict Send Gate will work fully.',
    'যোগ করার নিয়ম: Vercel project →': 'How to connect: Vercel project →',
    'নাম': 'name',
    'value-তে আপনার key → Save →': 'your key as the value → Save →',
    'Key কখনো GitHub-এ বা chat-এ দেবেন না।': 'Never put the key on GitHub or in chat.',
    'High-value lead-এর দ্বিতীয় যাচাইয়ের জন্য রাখা। এখন দরকার নেই।': 'Kept for a second check on high-value leads. Not needed now.',
    'এখন যুক্ত নয়। দরকার হলে পরে যোগ করা যাবে; এখনকার কাজ এগুলো ছাড়াই চলবে।': 'Not connected yet. It can be added later if needed; current work runs fine without it.',
    /* settings */
    'এখানে যা লিখবেন, প্রতিটি email-এর signature-এ automatic বসবে।': 'Whatever you write here goes into every email signature automatically.',
    'আপনার নাম': 'Your Name',
    'আপনার Email': 'Your Email',
    'প্রতিষ্ঠানের নাম': 'Institution Name',
    'দিনে সর্বোচ্চ outreach (cap)': 'Maximum Outreach per Day (cap)',
    'Follow-up ১ (দিন পর)': 'Follow-up 1 (days later)',
    'Follow-up ২ (আরও দিন পর)': 'Follow-up 2 (more days later)',
    'Save করুন': 'Save',
    'মনে রাখবেন: দিনে ৩০০ হলো সর্বোচ্চ cap, শুরুর সংখ্যা নয়। শুরুতে ২০–৩০টি করে পাঠান।': 'Remember: 300 per day is the maximum cap, not the starting number. Start by sending 20–30.',
    'আপনার Data': 'Your Data',
    'এই version-এ lead, CRM, settings — সব আপনার নিজের browser-এ থাকে। অন্য PC/browser-এ গেলে data পাবেন না, তাই মাঝে মাঝে CRM থেকে Backup download করে রাখুন। পরের ধাপে accountসহ database (Supabase) যোগ করা যাবে।': 'In this version, leads, CRM and settings all stay in your own browser. You will not find the data on another PC/browser, so download a backup from the CRM from time to time. An account-based database (Supabase) can be added in the next step.',
    'সব Data মুছুন': 'Delete All Data',
    'সব data মুছে ফেলবেন?': 'Delete all data?',
    'Settings save হয়েছে': 'Settings saved'
  };
  var EXACT_ONLY = { 'হ্যাঁ': 1, 'না': 1, 'টি': 1, 'আজ ': 1 };
  var KEYS = Object.keys(DICT).filter(function (k) { return !EXACT_ONLY[k]; }).sort(function (a, b) { return b.length - a.length; });
  var BN_DIGITS = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
  var BN_RE = /[\u0980-\u09FF]/;

  function translate(str) {
    if (!str || !BN_RE.test(str)) return str;
    var trimmed = str.trim();
    if (DICT[trimmed]) return str.replace(trimmed, DICT[trimmed]);
    var out = str;
    for (var i = 0; i < KEYS.length; i++) {
      if (out.indexOf(KEYS[i]) !== -1) out = out.split(KEYS[i]).join(DICT[KEYS[i]]);
    }
    out = out.replace(/^আজ /, 'Today ');
    out = out.replace(/([\d\u09E6-\u09EF])টি/g, '$1');
    out = out.replace(/[\u09E6-\u09EF]/g, function (d) { return BN_DIGITS[d] || d; });
    return out;
  }

  var saved = null;
  try { saved = localStorage.getItem('fit_lang'); } catch (e) {}
  var lang = (saved === 'bn' || saved === 'en') ? saved
    : ((navigator.language || '').toLowerCase().indexOf('bn') === 0 ? 'bn' : 'en');

  var originals = new WeakMap();
  var attrOriginals = new WeakMap();

  function processText(node) {
    if (!originals.has(node)) {
      if (!BN_RE.test(node.nodeValue || '')) return;
      originals.set(node, node.nodeValue);
    }
    var orig = originals.get(node);
    var next = lang === 'en' ? translate(orig) : orig;
    if (node.nodeValue !== next) node.nodeValue = next;
  }
  function processAttrs(el) {
    ['placeholder', 'title', 'aria-label'].forEach(function (attr) {
      var val = el.getAttribute && el.getAttribute(attr);
      if (val == null) return;
      var store = attrOriginals.get(el);
      if (!store) { store = {}; attrOriginals.set(el, store); }
      if (!(attr in store)) {
        if (!BN_RE.test(val)) return;
        store[attr] = val;
      }
      var next = lang === 'en' ? translate(store[attr]) : store[attr];
      if (val !== next) el.setAttribute(attr, next);
    });
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { processText(root); return; }
    if (root.nodeType !== 1) return;
    var tag = root.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE') return;
    processAttrs(root);
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p || p.tagName === 'SCRIPT' || p.tagName === 'STYLE') return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(processText);
    root.querySelectorAll && root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(processAttrs);
  }

  /* language switcher UI (sidebar, logo-gradient styling) */
  var style = document.createElement('style');
  style.textContent = '.langSwitch{display:flex;gap:6px;margin:0 0 16px;background:rgba(255,255,255,.12);border:1px solid rgba(127,231,250,.35);border-radius:12px;padding:4px}' +
    '.langSwitch button{flex:1;border:0;background:transparent;color:#E3F4FB;padding:8px 6px;border-radius:9px;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit}' +
    '.langSwitch button.active{background:linear-gradient(120deg,#10D0F0,#1090C0 55%,#1060A0);color:#fff;box-shadow:0 4px 14px rgba(16,208,240,.35)}';
  document.head.appendChild(style);

  var switcher = document.createElement('div');
  switcher.className = 'langSwitch';
  switcher.setAttribute('role', 'group');
  switcher.setAttribute('aria-label', 'Language / ভাষা');
  switcher.innerHTML = '<button type="button" data-lang="bn">বাংলা</button><button type="button" data-lang="en">English</button>';
  var nav = document.getElementById('nav');
  if (nav && nav.parentNode) nav.parentNode.insertBefore(switcher, nav);

  function paintSwitcher() {
    switcher.querySelectorAll('button').forEach(function (b) {
      var on = b.getAttribute('data-lang') === lang;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function apply() {
    document.documentElement.lang = lang === 'bn' ? 'bn' : 'en';
    document.title = lang === 'bn'
      ? 'FIT Global Client Hunter — সবার জন্য উন্মুক্ত'
      : 'FIT Global Client Hunter — Open to Everyone';
    paintSwitcher();
    walk(document.body);
  }

  switcher.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-lang]');
    if (!btn) return;
    lang = btn.getAttribute('data-lang');
    try { localStorage.setItem('fit_lang', lang); } catch (err) {}
    apply();
  });

  /* translate toasts and confirm dialogs too */
  if (typeof window.toast === 'function') {
    var origToast = window.toast;
    window.toast = function (msg) { origToast(lang === 'en' ? translate(String(msg)) : msg); };
  }
  var origConfirm = window.confirm;
  window.confirm = function (msg) { return origConfirm.call(window, lang === 'en' ? translate(String(msg)) : msg); };

  /* keep dynamically rendered views translated */
  var observer = new MutationObserver(function (mutations) {
    mutations.forEach(function (m) {
      if (m.type === 'characterData') processText(m.target);
      else if (m.type === 'attributes') processAttrs(m.target);
      else m.addedNodes.forEach(function (n) { walk(n); });
    });
  });
  observer.observe(document.body, {
    childList: true, subtree: true, characterData: true,
    attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label']
  });

  window.FIT_I18N = {
    get lang() { return lang; },
    set: function (l) {
      if (l !== 'bn' && l !== 'en') return;
      lang = l;
      try { localStorage.setItem('fit_lang', lang); } catch (e) {}
      apply();
    },
    translate: translate
  };

  apply();
})();
