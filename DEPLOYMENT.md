# 🚀 Mathematronics — Deployment Guide

## 1. Initial Setup

```bash
git clone https://github.com/YOUR_USERNAME/mathematronics.git
cd mathematronics
npm install
npm run dev       # http://localhost:5173
```

---

## 2. Production Build

```bash
npm run build
# Output: ./dist/ folder
npm run preview   # Test production build at http://localhost:4173
```

---

## 3. GitHub Repository Setup

```bash
git init
git add .
git commit -m "feat: initial Mathematronics release"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/mathematronics.git
git push -u origin main
```

---

## 4. Deploy to Vercel (Recommended — Free tier)

### Option A — Via CLI
```bash
npm i -g vercel
vercel login
vercel           # Follow prompts → Framework: Vite
vercel --prod    # Production deploy
```

### Option B — Via GitHub (Auto-deploy)
1. Go to [vercel.com](https://vercel.com) → Import Git Repository
2. Select your `mathematronics` repo
3. Framework: **Vite** (auto-detected)
4. Build command: `npm run build`
5. Output directory: `dist`
6. Deploy → done ✅

Every push to `main` auto-deploys.

---

## 5. Deploy to Netlify (Free tier)

### Option A — Via CLI
```bash
npm i -g netlify-cli
npm run build
netlify login
netlify deploy --prod --dir=dist
```

### Option B — Drag & Drop
1. Run `npm run build`
2. Go to [app.netlify.com](https://app.netlify.com)
3. Drag `dist/` folder into the deploy area

### Option C — GitHub integration
1. New site from Git → select repo
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Deploy ✅

---

## 6. Deploy to GitHub Pages

Add to `package.json`:
```json
{
  "homepage": "https://YOUR_USERNAME.github.io/mathematronics",
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist"
  }
}
```

```bash
npm i -D gh-pages
npm run deploy
```

Update `vite.config.js`:
```js
export default defineConfig({
  base: '/mathematronics/',   // add this line
  plugins: [...]
})
```

---

## 7. Custom Domain Setup

### Vercel
1. Go to your project → Settings → Domains
2. Add domain: `mathematronics.yourdomain.com`
3. Add CNAME in your DNS provider:
   ```
   mathematronics  CNAME  cname.vercel-dns.com
   ```

### Netlify
1. Site settings → Domain management → Add custom domain
2. Add CNAME:
   ```
   mathematronics  CNAME  YOUR_SITE.netlify.app
   ```

### GitHub Pages
1. Settings → Pages → Custom domain
2. Add CNAME file in `public/`:
   ```
   mathematronics.yourdomain.com
   ```

---

## 8. Environment Variables

No API keys are required for the default build.

For self-hosted AI (optional):
```env
VITE_ANTHROPIC_API_KEY=sk-ant-YOUR_KEY
```

Update `src/components/AIPanel.jsx` to use:
```js
headers: {
  'x-api-key': import.meta.env.VITE_ANTHROPIC_API_KEY,
  'anthropic-version': '2023-06-01',
  'Content-Type': 'application/json',
}
```

---

## 9. Performance Tips

- Enable Vercel Edge Network (automatic on Vercel)
- Enable Netlify CDN (automatic)
- Use `npm run build` — Vite auto-minifies and tree-shakes

---

## 10. PWA Installation

After deploying to HTTPS:
- Android Chrome: "Add to Home Screen" banner appears automatically
- iOS Safari: Share → Add to Home Screen
- Desktop Chrome: Install icon in address bar

---

✅ Deployment complete!
