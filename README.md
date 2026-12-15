# Sharee Niketan

## লোকাল ডেভেলপমেন্ট

প্রকল্পটি Vercel serverless API ব্যবহার করে। Vercel CLI দিয়ে চালান:

```powershell
vercel env pull .env.local
vercel dev
```

তারপর `http://localhost:3000` খুলুন। শুধু static HTTP server চালালে অ্যাডমিন লগইন, GitHub sync ও image upload API পাওয়া যাবে না।

## Vercel ও GitHub সেটআপ

1. GitHub repository-টি Vercel project-এর সঙ্গে link করুন; production branch `GITHUB_BRANCH`-এর সঙ্গে মিলতে হবে।
2. Vercel → Project Settings → Environment Variables-এ নিচের secret/config যোগ করুন:
   - `ADMIN_PASSWORD`: শক্তিশালী, অনন্য অ্যাডমিন পাসওয়ার্ড। এটি source code বা browser storage-এ রাখবেন না।
   - `SESSION_SECRET`: কমপক্ষে ৩২ অক্ষরের random secret।
   - `GITHUB_OWNER`: GitHub owner/organization নাম।
   - `GITHUB_REPO`: repository নাম।
   - `GITHUB_BRANCH`: branch নাম, সাধারণত `main`।
   - `GITHUB_TOKEN`: Fine-grained token; শুধু এই repository-তে Contents: Read and write permission দিন।
3. Environment Variables যোগ/বदलানোর পর redeploy করুন. Secret/token-কে chat, screenshot, commit, client-side code-এ শেয়ার করবেন না.
4. `https://আপনার-সাইট.vercel.app/admin.html`-এ গিয়ে `admin@gmail.com` ও `ADMIN_PASSWORD` দিয়ে লগইন করুন। Admin account customer profile থেকে আলাদা।

অ্যাডমিনের বর্তমান session HTTP-only cookie-তে থাকে; GitHub token শুধু Vercel function-এ ব্যবহৃত হয়। পণ্য বা ছবি সংরক্ষণ করলে GitHub-এ commit হয়; repository Vercel-এর সঙ্গে link থাকলে deploy স্বয়ংক্রিয়ভাবে শুরু হবে।

আপনার আগের বার্তায় দেওয়া অস্থায়ী পাসওয়ার্ডটি আর ব্যবহার না করে Vercel-এ নতুন, শক্তিশালী পাসওয়ার্ড সেট করুন—সেটি source code-এ যোগ করবেন না।

## পণ্য, দাম, ছবি ও review

- Admin dashboard-এ product name, current price, optional previous price, stock, category, tags, description, offer/settings edit করুন.
- Storefront বাংলা দিয়ে শুরু হয়; header-এর language button দিয়ে English-এ বদলানো যায়। Saree ও bangle আলাদা section-এ থাকে এবং সক্রিয় offer hero-এর পর swipe করা যায়।
- Customer login/profile এবং order tracking এখন browser-only prototype: কোনো password, OTP বা server-side customer authentication নেই। Profile ও order history শুধু একই browser-এর local storage-এ থাকে; production-এ চালুর আগে secure auth ও database যুক্ত করতে হবে।
- নতুন পণ্যের জন্য বাংলা নাম/বর্ণনার পাশাপাশি English name/description-ও দিন; English fields ফাঁকা থাকলে বাংলা কনটেন্ট fallback হবে। Admin settings-এ English tagline, announcement, sale title/description ও ticker-ও edit করা যায়।
- JPG/PNG/WEBP upload browser-এ compress হয়ে GitHub-এর `images/products/`-এ যায়। Upload করা ছবি পণ্যে attach করে `products.json`-ও GitHub-এ save হয়।
- Trending controls dashboard-এ থাকে; storefront-এ আলাদা Trending banner নেই, তবে collection filter থাকে।
- Admin-এর review panel GitHub-এর `reviews.json` দেখায়। এই build-এ customer review submission নেই; review যোগ/পরিচালনার জন্য repository-তে ওই JSON file update করতে হবে। উদাহরণ:

```json
[
  {
    "customerName": "কাস্টমারের নাম",
    "productName": "পণ্যের নাম",
    "rating": 5,
    "message": "রিভিউ",
    "date": "2026-12-15"
  }
]
```

## দোকানের তথ্য

`products.json` → `settings`-এ WhatsApp, bKash ও Nagad নম্বর আপনার আসল নম্বর দিয়ে update করুন। বর্তমানে সেখানে placeholder নম্বর আছে।

Checkout-এর আগে customer demo profile লাগে। Checkout-এ Cash on Delivery বা bKash/Nagad manual transfer বেছে নেওয়া যায়। Manual transfer order TrxID verification-এর অপেক্ষায় থাকে; COD order store confirmation-এর অপেক্ষায় থাকে। এটি live payment gateway নয় এবং payment/order delivery status স্বয়ংক্রিয়ভাবে confirmed দেখায় না। Automated payment বা production customer login চালু করতে server-side gateway/auth ও database আলাদাভাবে সেটআপ করতে হবে।
