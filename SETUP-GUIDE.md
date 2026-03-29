# GHOSTWEAR — Complete Setup & Deployment Guide
# Move In Silence. Ship With Intention.

## What You're Deploying

Frontend (HTML/CSS/JS)  →  Netlify (free)
Backend (Node.js/Express)  →  Railway (free tier)
Database (PostgreSQL)  →  Supabase (free tier)
Payments  →  Paystack (Nigerian)

---

## STEP 1 — Set Up The Database (Supabase)

1. Go to https://supabase.com and create a free account
2. Click "New Project"
3. Name it: ghostwear
4. Choose a strong database password — SAVE THIS
5. Select region: closest to Nigeria (try EU West or US East)
6. Click "Create new project" — wait 2 minutes

Once created:
7. Go to SQL Editor (left sidebar)
8. Click "New query"
9. Copy the entire contents of server/schema.sql
10. Paste it in and click "Run"
11. You should see "Success" — your database and seed data are ready

Get your connection string:
12. Settings → Database → Connection string → URI
13. Copy it — this is your DATABASE_URL

---

## STEP 2 — Set Up Paystack

1. Go to https://paystack.com and create a business account
2. Verify your business (you can start with test keys for now)
3. Go to Settings → API Keys
4. Copy your Secret Key and Public Key
5. Test keys start with sk_test_ and pk_test_
6. Live keys start with sk_live_ and pk_live_
7. Use test keys until you're ready to go live

---

## STEP 3 — Deploy The Backend (Railway)

1. Go to https://railway.app and sign up with GitHub
2. Click "New Project" → "Deploy from GitHub repo"
3. Upload your ghostwear/server folder to a new GitHub repo first
4. Or: Click "New Project" → "Empty Project" → "Add a Service" → "GitHub Repo"

Set environment variables in Railway:
5. Click your service → Variables → Add all variables from .env.example
6. Fill in real values:
   - DATABASE_URL: from Supabase Step 1
   - JWT_SECRET: generate at https://generate-secret.vercel.app/64
   - PAYSTACK_SECRET_KEY: from Step 2
   - PAYSTACK_PUBLIC_KEY: from Step 2
   - NODE_ENV: production
   - FRONTEND_URL: your Netlify URL (get this in Step 4)

7. Railway will auto-detect package.json and deploy
8. Copy your Railway URL — it looks like: https://ghostwear-production.up.railway.app

---

## STEP 4 — Deploy The Frontend (Netlify)

1. Go to https://netlify.com and sign up
2. Click "Add new site" → "Deploy manually"
3. Drag your ghostwear folder (NOT the server folder) into the box
4. Netlify gives you a URL like: https://ghostwear-abc123.netlify.app
5. You can rename it to: ghostwear.netlify.app in Site Settings → Site Name

Connect frontend to backend:
6. Open ghostwear/js/core.js
7. Find this line at the top: const API_URL = 'http://localhost:3000';
8. Change it to your Railway URL: const API_URL = 'https://your-railway-url.railway.app';
9. Re-upload to Netlify

---

## STEP 5 — Update Railway FRONTEND_URL

1. Go back to Railway → Variables
2. Update FRONTEND_URL to your actual Netlify URL
3. Railway auto-redeploys

---

## STEP 6 — Test Everything

Test login:
- Go to your Netlify URL → Account → Sign In
- Email: admin@ghostwear.com
- Password: ghost2025
- You should see the profile page
- Change this password immediately after first login!

Test shop:
- Browse products → should load from database
- Add to cart → cart should update

Test checkout (with Paystack test keys):
- Add item to cart → Checkout
- You'll be redirected to Paystack test page
- Use test card: 4084 0840 8408 4081 / any future date / any CVV

Test admin:
- Sign in as admin → go to /admin/dashboard.html
- Should see stats, orders, products

---

## STEP 7 — Security Checklist Before Going Live

[ ] Change admin password from ghost2025 to something strong
[ ] Switch Paystack from test keys to live keys
[ ] Make sure DATABASE_URL is using the Supabase connection string
[ ] Make sure JWT_SECRET is at least 64 random characters
[ ] Make sure NODE_ENV=production in Railway
[ ] Enable HTTPS on Netlify (it's on by default — just check)
[ ] Check that your Railway URL starts with https://

---

## Your File Structure

ghostwear/
  css/
    base.css              — all shared styles
  js/
    core.js               — cart, auth, products, API connection
  pages/
    shop.html             — full shop with filter
    product.html          — single product with colour/size selector
    cart.html             — cart with Paystack checkout
    account.html          — login, register, profile, orders
  admin/
    dashboard.html        — admin only dashboard
  server/
    server.js             — Node.js + Express backend
    schema.sql            — PostgreSQL database setup
    package.json          — backend dependencies
    .env.example          — environment variables template

---

## Custom Domain (When You're Ready)

Buy a domain at:
- Namecheap.com (~$10/year for .com)
- Or .store domains are great for e-commerce (~$5/year)

Suggested: ghostwear.store or ghostwear.ng

Connect to Netlify:
1. Netlify → Site Settings → Domain Management → Add custom domain
2. Follow their DNS instructions (takes 5-10 minutes to activate)

---

## Support

Built with:
- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: Node.js, Express
- Database: PostgreSQL (Supabase)
- Payments: Paystack
- Hosting: Netlify (frontend) + Railway (backend)

Everything is free tier until you start making real money.
Then upgrade as the brand grows.

Move in silence. 🖤
