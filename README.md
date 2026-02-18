# Personal Radio

Build a playlist, record your voice between tracks, share it as a link. Your friends hear it like a radio show — hosted by you.

## What is this?

A web app where you:
1. Sign in with Spotify
2. Search and add songs to your station
3. Record short voice intros that play between tracks
4. Publish and share a link

Recipients open the link — no app download, no account — and hear your station like tuning into radio.

## Stack

- **Next.js** (App Router) — React framework
- **Supabase** — Postgres database + file storage for voice drops
- **Spotify API** — Track search + 30-second preview playback
- **Tailwind CSS** — Styling
- **Web Audio API** — In-browser voice recording

## Key Design Decisions

- **No skip by default** — The constraint is the feature. Creators can toggle this off, but the default forces the radio experience.
- **Preview URLs** — Songs play as 30-second Spotify previews. Listeners don't need a Spotify account. This gives full programmatic control and seamless voice-to-song transitions.
- **Link = distribution** — No follower graph, no feed. Just a URL you text to someone.
- **One station per creator** — Keeps it simple for MVP.

## Getting Started

See [SETUP.md](./SETUP.md) for full setup instructions.

```bash
npm install
npm run dev
```

## License

MIT
