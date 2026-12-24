# Bijli Buddy — Karachi Home Energy Intelligence

Built for **CodeStorm, Hack Day Karachi (MLH / SMIT)** — **Track: Power at Home**.

Families in Karachi struggle to plan around daily load-shedding and get blindsided by K-Electric tariff slab jumps (especially crossing the **200-unit Protected Consumer cliff**). **Bijli Buddy** connects area outage schedules, real-time community power reports, an appliance bill simulator, and Gemini AI bill explanations into one cohesive app.

---

## Core Features

1. **Karachi Load-Shedding Schedule, Reminders & Live Pulse**
   - 24-hour visual supply timeline with **6:00 PM – 10:00 PM Peak Window** indicator and live `NOW` marker
   - Browser Notification reminders (`10m / 15m / 30m` before cut) + `.ics` calendar export
   - **Real-time Community Outage Pulse** powered by Firebase Firestore (`Power Out` / `Power Back` updates synced live across screens)

2. **Appliance Bill Estimator & Protected-Slab Cliff Shield**
   - Interactive Karachi appliance catalog + custom appliance builder
   - Live SVG **Unit Budget Gauge** highlighting the **200-unit Protected Cliff** and exact PKR penalty
   - Itemized bill breakdown (`Base Energy`, `FCA + QTA`, `Fixed + Duty`, `GST + TV Fee`) with collapsible slab-by-slab math

3. **ROI-Ranked Savings Simulator**
   - Actionable, appliance-linked savings ranked by **PKR saved/month**
   - Live **Before → After** comparison showing when a plan recovers **Protected** status

4. **Bonus: Gemini Bill Photo X-Ray**
   - Upload a bill photo to extract structured charges via **Gemini 2.5 Flash**
   - Plain-language explanations in **English**, **Roman Urdu**, and **اردو** + **Listen** voice readout
   - Built-in sample bills for reliable offline/stage demos

---

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS v4, Lucide Icons
- **Backend & Auth:** Firebase Authentication (Email/Password with verification link, Google, Anonymous Guest) + Cloud Firestore (Production Security Rules)
- **AI:** Google Gemini 2.5 Flash (Multimodal JSON extraction)

---

## Local Setup

```bash
cd bijli-buddy
npm install
cp .env.example .env
# Add your Firebase Web config & Gemini API key to .env
npm run dev
```
