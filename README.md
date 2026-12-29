# Sharee Niketan: React + Node.js + MongoDB

Shop for sarees and handmade silk-thread bangles, with an admin panel.
Anything you change in the admin (products, price, stock, photos, orders, coupons, colours) is saved in MongoDB and shows on the live shop straight away.

```
client/   React (Vite) storefront and admin panel
server/   Node.js + Express API (MongoDB via Mongoose, JWT admin login)
api/      Vercel entry point for the API
```

## 1. MongoDB Atlas (free database)
1. Create an account at https://www.mongodb.com/cloud/atlas and a free **M0** cluster.
2. **Database Access** → Add user (username + password). Write the password down.
3. **Network Access** → Add IP address → **Allow access from anywhere** (0.0.0.0/0). Needed for Vercel.
4. **Connect** → Drivers → copy the connection string. Put the database name in it:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/sharee-niketan?retryWrites=true&w=majority`

The first time the server starts it creates the collections and adds the 9 sample products, coupon `SN10` and default settings.

## 2. Run on your computer
```
cp .env.example .env      # fill in the four values
npm install
npm run build
npm start                 # http://localhost:3000   (admin: footer, "Admin Login")
```
For development: `npm run dev:server` and, in another terminal, `npm run dev:client`.

## 3. Put it live on Vercel
1. vercel.com → Add New → Project → import this repo, branch `react-node-mongodb`.
2. Leave the framework as **Other**. The build settings come from `vercel.json`.
3. Settings → Environment Variables (Production):
   - `MONGODB_URI`  your Atlas connection string
   - `JWT_SECRET`   a long random string
   - `ADMIN_EMAIL`  the email you will log in with
   - `ADMIN_PASSWORD`  a strong password (kept on the server only, never in the code)
4. Deploy. Open the site, scroll to the footer, click **Admin Login**.

## Notes
- Product photos are compressed in the browser and stored in MongoDB (fine for a small shop; 9 to 100 products).
- Stock is reduced atomically when an order is placed and returned if the order is cancelled.
- Prices are always taken from the database at checkout, never from the browser.
- `npm test` runs offline checks of login and route protection (no database needed).
