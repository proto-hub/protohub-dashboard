====================================================================
PROTOHUB DASHBOARD & BILLING SYSTEM - HOSTING & MAINTENANCE GUIDE
====================================================================

1. ARCHITECTURE OVERVIEW (100% FREE TIER)
-----------------------------------------
- Frontend: React 19 + Vite 8 + Tailwind CSS v4
- Backend API: Vercel Serverless Function (api/projects.js)
- Database: Neon Serverless Postgres (Cloud Database)
- Hosting: Vercel (Free Hobby Plan)
- Source Code: GitHub (https://github.com/proto-hub/protohub-dashboard)


2. HOW THIS WEBSITE IS HOSTED
-----------------------------
A. GitHub (Code Repository)
   - Repository: https://github.com/proto-hub/protohub-dashboard
   - Branch: main
   - Every time changes are pushed to the "main" branch, Vercel
     automatically builds and deploys the updated website.

B. Vercel (Website & Serverless API Hosting)
   - Framework Preset: Vite
   - Build Command: vite build
   - Output Directory: dist
   - Routing (vercel.json):
     * "/api/*" requests go to Serverless Functions (api/projects.js)
     * All other routes go to "/index.html"

C. Neon Postgres (Cloud Database for Multi-Device Sync)
   - Why needed: Without a cloud database, browser localStorage only saves
     data on the single device where you entered it.
   - How it works:
     * api/projects.js connects to Neon using the DATABASE_URL (or
       POSTGRES_URL) environment variable stored in Vercel.
     * On first run, it automatically creates the "projects" table and
       seeds the default 2025 & 2026 records.
     * Any Add, Edit, Delete, or "Save to Dashboard" from the Bill tab
       syncs across laptop, phone, and any other device.


3. STEP-BY-STEP NEON + VERCEL SETUP GUIDE
----------------------------------------
If you ever set this up again from scratch or move to a new account:

STEP 1: Create a Free Cloud Database on Neon
  1. Go to https://console.neon.tech and log in.
  2. Click "+ New project" (top right).
  3. Name it "protohub-dashboard", keep the default region (e.g., AWS
     Asia Pacific), and click "Create project".

STEP 2: Copy Your Connection String (DATABASE_URL)
  1. On your new Neon project's Dashboard, click the "Connect" button
     (or look under Connection Details).
  2. In the popup, switch the dropdown from "psql" to "Connection
     string" (or open the ".env" tab).
  3. Copy the URL starting with "postgresql://..." (do NOT include
     "psql" or surrounding quotes).
     Example format:
     postgresql://<user>:<password>@<host>/neondb?sslmode=require
  4. IMPORTANT: Never commit your real DATABASE_URL into GitHub code!

STEP 3: Add DATABASE_URL to Vercel
  1. Open https://vercel.com and select your "protohub-dashboard" project.
  2. Go to Settings -> Environment Variables.
  3. Add a new variable:
        Key:   DATABASE_URL
        Value: <paste your postgresql://... string here>
  4. Make sure "Production" is checked, then click "Save".

STEP 4: Redeploy & Verify
  1. In Vercel, go to the "Deployments" tab.
  2. Click the "..." menu on the latest deployment -> click "Redeploy".
  3. Wait ~20-30 seconds until Status shows "Ready".
  4. Open https://protohub-dashboard.vercel.app on your laptop & phone.
  5. Check the top-right status badge in the navbar:
     - "Cloud Synced" (green) = Connected to Neon Postgres! All devices
                                share the exact same live data.
     - "Local Only" (amber)   = DATABASE_URL is missing or invalid;
                                falling back to browser localStorage.


4. HOW TO UPDATE THE WEBSITE IN THE FUTURE
------------------------------------------
Open a terminal in this project folder ("Protohub_Dashboard"):

   git add .
   git commit -m "Describe your change here"
   git push origin main

Vercel will automatically detect the push and deploy the new version
within ~30-60 seconds.


5. HOW TO RUN LOCALLY ON YOUR COMPUTER
--------------------------------------
1. Install packages (first time only):
   npm install

2. Start local dev server:
   npm run dev
   (Opens on http://localhost:3000)

3. Test production build:
   npm run build


6. IMPORTANT FILES IN THIS PROJECT
----------------------------------
- api/projects.js              : Vercel Serverless API for Neon Postgres
- src/App.jsx                  : Main app, tab switching & cloud sync
- src/utils/storage.js         : Cloud API calls + localStorage fallback
- src/data/initialData.js      : Default 2025 & 2026 records & passkeys
- src/components/DashboardTab.jsx : Charts, filters & CRUD table
- src/components/BillTab.jsx   : Invoice generator (PNG & PDF export)
- vercel.json                  : Vercel routing config
====================================================================
