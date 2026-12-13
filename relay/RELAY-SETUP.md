# Key relay: keep the AI keys out of the app

Without it, the shared keys are packed inside the app, and someone with the right tools can take them out. With it, the keys stay on Cloudflare and the app only holds a token you can change.

It is free: the Cloudflare Workers free plan needs no bank card and is far more than this app uses (check the current limits on Cloudflare's pricing page).

You do this once, about 10 minutes:

1. Make a free account at https://dash.cloudflare.com/sign-up
2. In a terminal, in this `relay` folder, sign in: `npx wrangler login`
3. Put it online: `npx wrangler deploy`. Copy the address it prints (it ends in `workers.dev`).
4. Add the keys. Each command asks for the value; paste it there, so it is never saved in a file:
   - `npx wrangler secret put GEMINI_KEYS` (several keys: put a comma between them)
   - `npx wrangler secret put GROQ_KEYS`
   - `npx wrangler secret put APP_TOKEN` (make up a long random password; save it for the next step)
5. In `builtin-keys.json` add: `"relay": { "url": "https://YOUR-ADDRESS.workers.dev", "token": "THE APP_TOKEN" }`
6. Build and release as usual. The builds leave the Gemini and Groq keys out by themselves when a relay is set.
7. When everyone has updated, make new Gemini and Groq keys, put them in the relay, and delete the old ones (they are inside the old app versions).

To stop someone misusing the relay: set a new `APP_TOKEN`, then release a version with it.
