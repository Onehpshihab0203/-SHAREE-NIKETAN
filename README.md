# Sharee Niketan: Website + Admin Panel

## Files
- `index.html`: the whole website (shop + admin panel at `#/admin`)
- `images/`: your product photos, slider photos, logo and WhatsApp icon (keep this folder next to `index.html`)
- `schema.sql`: database tables, security rules and image storage for Supabase

## Which database? Supabase (free)
PostgreSQL database + admin login + image storage in one place. The free plan is enough for a shop like this.

## Try it right now (demo mode)
Open `index.html` in a browser. Click **Admin Login** in the footer, password is given to you privately (it is not stored in the code).
Demo data is saved only in your own browser, so it is for testing. Sample orders are included so the dashboard has something to show; use "Clear sample orders & stats" in the admin to remove them.

## Go live with a real database
1. Create a free project at supabase.com.
2. SQL Editor > New query > paste all of `schema.sql` > Run.
3. Authentication > Users > Add user: your admin email + password (turn on "Auto confirm").
4. Project Settings > API: copy the **Project URL** and the **anon public key**.
5. In `index.html`, find `CONFIG` near the bottom and paste them:
   ```js
   SUPABASE_URL: 'https://xxxx.supabase.co',
   SUPABASE_ANON_KEY: 'eyJ...',
   ```
6. Host the whole folder (index.html + images) for free: Netlify Drop (drag the folder), Vercel, or Cloudflare Pages.

## What you can do in the admin panel
- **Products**: add, edit, delete, upload photos, change price and stock (+/−), quick −10% / −20% / Reset discount, show/hide, New and Trending badges, new categories
- **Orders**: see customer, items, payment, and set status (new, confirmed, shipped, delivered, cancelled)
- **Coupons**: create codes (e.g. SN10), percent, minimum order, on/off
- **Dashboard**: revenue, orders, new customers, trend chart, sales funnel, product ranking, orders by hour, payment methods, insights
- **Settings**: page logo, theme color, home page slider photos (3 arch photos + sale slide photo), shop name, WhatsApp number, top announcement, sale countdown end, free-delivery limit and fee

## Notes
- The shop has English/বাংলা toggle. Add a Bangla name to each product for the Bangla view.
- Orders reduce stock automatically.
- For real bKash/Nagad payments you would later add a payment gateway; right now these are recorded as the chosen payment method (confirm by phone).
