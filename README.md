# Sumit Verma (`@fx.sum1t`) — Trading Portfolio

Static portfolio website ready for instant deployment on **Vercel** (zero build step required).

## Files
- `index.html` — Page structure and content
- `styles.css` — 6 switchable trading themes (default: **Gold Onyx**) and responsive layout
- `script.js` — Theme switcher, live candlestick canvas, IST clock & FX session indicator, Risk-Reward calculator, copy & WhatsApp/Email dispatch
- `favicon.svg` — Site icon
- `vercel.json` — Clean URLs, security headers, and caching config

## Deploy to Vercel

### Option 1: Via GitHub (Recommended)
1. Push this folder to a GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Leave Framework Preset as **Other** (no build command needed) and click **Deploy**.

### Option 2: Via Vercel CLI
```bash
npm i -g vercel
vercel
```

*(For production: `vercel --prod`)*
