# AI Workshop — Sentence Builder

A live collaborative word-voting app for teaching how AI/LLMs work.
Participants vote on the next word; the most-voted word gets added to a growing sentence — mimicking token prediction.

## Pages

| URL | Who uses it | What it does |
|-----|-------------|--------------|
| `/vote` | Participants (scan QR) | Submit one word per round |
| `/host` | You, on the projector | See live vote bars, lock voting, accept winner |
| `/` | You | Landing page with links |

## How a session works

1. Open `/host` on your projector screen
2. Click **Set opening word** → type your first word (default: "The")
3. Show the QR code (right panel) — participants scan and reach `/vote`
4. Say: *"Everyone type the word you think should come next"*
5. Watch votes appear in real-time as a bar chart
6. Click **Lock voting** when ready — voting closes, winner is highlighted with 👑
7. Click **Accept "[word]" →** — it joins the sentence, next round begins
8. Repeat until you have a full sentence

## Local setup

```bash
npm install
npm run dev
# → open http://localhost:3000
```

## Deploy to Vercel (free, takes 2 minutes)

```bash
npm install -g vercel
vercel
# Follow prompts — it auto-detects Next.js
# You get a URL like https://ai-workshop-xyz.vercel.app
```

Share `https://your-app.vercel.app/vote` as the QR code URL, open `/host` on your laptop.

> **Note on storage:** Votes are stored in server memory — they reset if the server restarts.
> This is intentional: each workshop is a fresh session. For Vercel, all requests in a region
> hit the same instance during your session window. If you need persistence across restarts,
> swap `lib/store.js` to use a Redis KV (Vercel KV or Upstash) — the API shape stays identical.

## Customising

- **Change colors:** edit `--accent`, `--accent2`, `--accent3` in `styles/globals.css`
- **Change poll rate:** find `setInterval(poll, 1000)` in `host.js` or `setInterval(poll, 1500)` in `vote.js`
- **Add sentence length limit:** in `lib/store.js` → `advanceRound`, check `store.sentence.length`
- **Allow multiple votes per person:** already works — each submit adds to the count
