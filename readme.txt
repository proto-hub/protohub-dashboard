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


3. ONE-TIME NEON + VERCEL CONNECTION STEPS
------------------------------------------
If you ever set this up again or move accounts:
1. Create a free Postgres database at https://neon.tech (or directly in
   Vercel Dashboard -> Project -> Storage / Marketplace -> Neon).
2. Copy the Postgres connection string (DATABASE_URL).
3. In Vercel Dashboard -> protohub-dashboard -> Settings -> Environment
   Variables, add:
      Key:   DATABASE_URL
      Value: <your-neon-connection-string>
4. Go to Vercel -> Deployments -> click "Redeploy" on the latest build.
5. Check the top-right status badge on the website:
   - "Cloud Synced" (green) = Connected to Neon Postgres!
   - "Local Only" (amber)   = DATABASE_URL not configured yet; using
                              browser localStorage only.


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
