# Flat Interest Loan Calculator (Material UI + React)

This is a small React + Vite app that lets you simulate a flat-interest loan:

- You can set **principal**, **interest p.a. (%)**, and **tenure in months**.
- Monthly interest is calculated on the **original principal** (flat interest model).
- For each month, you can type the **actual Amount Paid**.
  - Payment first covers interest.
  - Any extra reduces principal.
  - Principal never goes below zero.
- You can press **"Reset Payments to Suggested"** to auto-fill equal instalments
  (principal/tenure + monthly interest).

## Run locally

```bash
npm install
npm run dev
```

Then open the printed URL (usually `http://localhost:5173`).

You can edit `src/App.jsx` to customize the logic or UI.
