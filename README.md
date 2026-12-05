# RecoverIQ

**One case. One trail. Full visibility.**

A working front-end prototype of RecoverIQ, an AI-powered debt collections platform for banks and NBFCs built with React 18, Vite, Tailwind CSS, Recharts, lucide-react, Framer Motion, and Zustand.

## Run Steps

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

## What Is Built

- **Login / Role Picker**: Role-based entry for `Field Agent` (mobile-first app), `Manager (L2)` (desktop dashboard), and `Executive` (read-only portfolio & sentiment view).
- **Particle Distortion Background**: Full-screen HTML5 canvas with cursor repulsion/swirl, 60fps cap, reduced particle count on mobile, tab-visibility pause, and `prefers-reduced-motion` support.
- **Agent Mobile App**: Priority-ranked worklist with masked PII, "Due Today" / "High Risk" filters, Offline/Online toggle with syncing indicator, PII reveal with audit toast, GPS check-in simulation, multilingual voice-to-text note capture (Hindi/Marathi/English), promise recording, payment link/QR with webhook-gated confirmation, and hardship/dispute pause guards.
- **Manager Dashboard**: Live KPI cards with count-up animation, ageing bucket bar chart, recovery trend line chart, field vs. digital donut chart, searchable/filterable cases table with Case Explainability modal and Reassign modal, computed agent leaderboard, live field activity feed, and broken-promise escalation.
- **Executive View**: Read-only KPIs, Maharashtra city sentiment heatmap tiles (Mumbai, Pune, Nagpur) with sample counts (`n`), and portfolio summary.
- **Compliance & Audit Panel**: Tamper-evident audit log table, visible "Blocked by compliance" 8:15 PM quiet-hours example, and editable contact-window settings (`08:00–19:00` default).

## What Is Mocked

- **Backend & Database**: Uses in-memory Zustand state seeded from `src/data/mockData.js` (30 cases across Mumbai, Pune, Nagpur) with simulated async loading delays. Changes made in the Agent view immediately reflect in Manager and Executive views via the shared store.
- **GPS & Voice-to-Text**: Check-in coordinates and multilingual voice transcription/translation are simulated client-side.
- **Payment Gateway**: Payment link / QR creation sets status to `Pending`; clicking "Confirm Gateway Webhook" simulates a verified Razorpay webhook before marking a case `Paid`.
- **Authentication**: Role picker without real JWT/OAuth credentials.
