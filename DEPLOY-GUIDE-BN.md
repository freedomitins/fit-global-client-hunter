# নিজের Live Link বানানোর Guide — GitHub + Vercel (সহজ বাংলায়)

## আগে সহজভাবে বুঝুন
- **GitHub** হলো আপনার code রাখার আলমারি। আপনার GitHub: https://github.com/freedomitins
- **Vercel** হলো সেই code চালিয়ে সবার জন্য live link দেওয়ার জায়গা। অনেকটা দোকানঘর ভাড়া নেওয়ার মতো, তবে শুরুতে ফ্রি।
- একবার সাজিয়ে দিলে পরে code বদলালেই link নিজে নিজে update হবে।

আপনার হাতে এখন আছে: **FIT-Global-Client-Hunter-GitHub.zip** — এর ভেতরে পুরো platform-এর code।

---

## ধাপ ১: ZIP খুলুন (PC-তে)
1. ZIP file-টিতে right-click → **Extract All** → Extract।
2. ভেতরে `fit-global-client-hunter` নামে folder পাবেন। খুলে দেখুন — `public`, `api`, `README.md` ইত্যাদি আছে।

## ধাপ ২: GitHub-এ নতুন repository বানান
Repository মানে code রাখার একটি খাতা/ফোল্ডার।
1. https://github.com/freedomitins -এ login করুন।
2. উপরে ডানদিকে **+** চিহ্ন → **New repository**।
3. Repository name লিখুন: `fit-global-client-hunter`
4. **Public** নাকি **Private**?
   - Public = সবাই code দেখতে পারবে। আপনি যেহেতু সবার জন্য উন্মুক্ত দিতে চান, Public রাখতে পারেন।
   - Private = শুধু আপনি দেখবেন। Link তবু সবার জন্য live থাকবে।
   - যেকোনোটাই চলবে। সন্দেহ হলে **Public** রাখুন।
5. নিচের কোনো checkbox-এ tick দেবেন না। **Create repository** চাপুন।

## ধাপ ৩: Code upload করুন
1. নতুন repository page-এ **uploading an existing file** লেখা link-এ click করুন (অথবা **Add file → Upload files**)।
2. ধাপ ১-এর folder-টি খুলুন, ভেতরের **সব file ও folder একসঙ্গে select করে** browser-এর upload বাক্সে **drag করে ছেড়ে দিন**।
   - খেয়াল করুন: folder-টা নিজে নয়, folder-এর **ভেতরের জিনিসগুলো** upload হবে। তাহলে `public`, `api`, `package.json` সরাসরি repository-র মূলে থাকবে।
   - একবারে web upload-এ সীমা আছে (প্রতি file 25MB) — আমাদের fileগুলো খুব ছোট, সমস্যা হবে না।
3. নিচে **Commit changes** চাপুন। কিছুক্ষণ অপেক্ষা করুন, সব file দেখা যাবে।

## ধাপ ৪: Vercel account খুলুন (GitHub দিয়েই)
1. https://vercel.com -এ যান → **Sign Up** → **Continue with GitHub**।
2. GitHub অনুমতি চাইলে **Authorize** করুন। আলাদা password লাগবে না।

## ধাপ ৫: Project live করুন
1. Vercel dashboard-এ **Add New → Project**।
2. তালিকা থেকে `fit-global-client-hunter` repository-র পাশে **Import** চাপুন। (না দেখালে **Adjust GitHub App Permissions** দিয়ে repository-টির অনুমতি দিন।)
3. Framework Preset: **Other** রাখুন। Build/Output-এর ঘরগুলো **খালি** রাখুন — কিছু বদলাতে হবে না।
4. **Deploy** চাপুন। ১–২ মিনিট অপেক্ষা করুন।
5. অভিনন্দন পর্দায় আপনার live link দেখাবে, অনেকটা: `https://fit-global-client-hunter.vercel.app`
6. Link-টা খুলে দেখুন, তারপর সবাইকে এই link-টাই দেবেন।

## ধাপ ৬ (ঐচ্ছিক): নিজের domain-এর link
চাইলে link হতে পারে `hunter.freedomitinstitutions.com`:
1. Vercel project → **Settings → Domains** → লিখুন `hunter.freedomitinstitutions.com` → **Add**।
2. Vercel একটি **CNAME** record দেখাবে (নাম `hunter`, মান অনেকটা `cname.vercel-dns.com`)।
3. আপনার domain যেখানে কেনা (hosting/cPanel/Cloudflare), সেখানকার **DNS settings**-এ গিয়ে ঠিক সেই CNAME record-টি যোগ করুন।
4. কিছুক্ষণ থেকে কয়েক ঘণ্টার মধ্যে link চালু হবে। আটকালে screenshot পাঠাবেন, বলে দেব।

## ধাপ ৭ (পরে, ZeroBounce হলে): আসল VALID verification চালু
1. ZeroBounce account খুলে API key নিন (আলাদা guide দেওয়া আছে)।
2. Vercel project → **Settings → Environment Variables**।
3. Name: `ZEROBOUNCE_API_KEY` · Value: আপনার key → **Save**।
4. **Deployments** tab → সর্বশেষ deployment-এর পাশে **⋯ → Redeploy**।
5. এরপর Email Verification-এ আসল **VALID/INVALID** আসবে।
   - ⚠️ Key কখনো GitHub-এ upload করবেন না, chat-এও পাঠাবেন না।

## পরে update করতে চাইলে
নতুন code পেলে GitHub repository-তে **Add file → Upload files** দিয়ে একই নামের file আবার upload করে Commit করুন। Vercel নিজে নিজে নতুন version live করে দেবে — link একই থাকবে।

## সমস্যা হলে
- **Deploy fail / লাল লেখা:** Screenshot পাঠান। সাধারণত কারণ: folder-এর ভেতরের বদলে পুরো folder upload হয়ে যাওয়া। Repository-র মূলে `package.json` আর `public` folder দেখা যাচ্ছে কিনা দেখুন।
- **Link খুলছে কিন্তু search কাজ করছে না:** `api` folder-টা upload হয়েছে কিনা দেখুন। তারপর Vercel-এ Redeploy করুন।
- **Repository Vercel-এ দেখা যাচ্ছে না:** Import পর্দায় GitHub permissions ঠিক করে repository-টি select করুন।
- **Domain কাজ করছে না:** DNS ছড়াতে সময় লাগে, কয়েক ঘণ্টা অপেক্ষা করুন।

## মনে রাখবেন
- Vercel-এর free plan-এ সাধারণ ব্যবহারের জন্য যথেষ্ট সীমা আছে; অনেক বেশি ব্যবহার হলে পরে paid plan লাগতে পারে।
- এই version-এ প্রত্যেকের lead/CRM data তার নিজের browser-এ থাকে। Accountসহ সবার data এক জায়গায় রাখা (database) পরের ধাপ।
- ZeroBounce যোগ না করা পর্যন্ত email যাচাইয়ে VALID আসবে না, UNKNOWN পর্যন্ত যাবে — এটা সৎ নিয়ম।
