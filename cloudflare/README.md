# LIFE SPACE — Qwen API bridge

This folder contains a Cloudflare Worker backend for the GitHub Pages app.

## Hosting and costs

- The existing website remains on GitHub Pages (free).
- The API proxy can run on Cloudflare Workers Free within its published limits.
- Qwen API usage is separate and is not guaranteed to be free. QwenCloud advertises a new-user free quota, but web search is billed per call and token usage is billed separately.
- Do not put QWEN_API_KEY in this repository or in index.html.

## One-time setup

1. Create a Cloudflare account and open Workers & Pages.
2. Create a Worker named `life-space-qwen`.
3. Paste the contents of `worker.js` into the Worker editor and deploy.
4. In Worker > Settings > Variables and Secrets, add:
   - `QWEN_API_KEY` as a **Secret** (create it in QwenCloud; never commit it)
   - `TURNSTILE_SECRET` as a **Secret**
   - `ALLOWED_ORIGIN` as a plain variable with value `https://artifexform.github.io`
   - optional `QWEN_BASE_URL` (defaults to the international DashScope compatible endpoint)
   - optional `QWEN_MODEL` (defaults to `qwen4-max`)
5. Create a Cloudflare Turnstile widget for hostname `artifexform.github.io`. Add its secret key to `TURNSTILE_SECRET`. The site key is public and is used by the browser UI.
6. In QwenCloud, create an API key in the **Global** service deployment scope for Frankfurt. Add billing limits before exposing the endpoint publicly.
7. Test `https://YOUR-WORKER.workers.dev/health`. It should return `ok: true` and `configured: true`.

## Endpoint

`POST /api/goal-plan`

JSON body:
```json
{
  "goal": "Research the steps needed to achieve ...",
  "answers": [
    {"question": "Where?", "answer": "Vladivostok, Russia"}
  ]
}
```

Header: `x-turnstile-token: <verified Turnstile token>`

The Worker calls Qwen Responses API with `web_search` and `web_extractor`, then returns structured plan JSON and source URLs.

## Security

- Qwen API key is server-side only.
- CORS is restricted to the GitHub Pages origin.
- Turnstile verification is mandatory to reduce automated abuse.
- Add a Cloudflare rate-limit rule before public launch; CORS alone is not access control.
- Set QwenCloud billing limits. A public app can otherwise consume API credits.
- Never ask users to enter their Qwen password or reuse their chat.qwen.ai session.
