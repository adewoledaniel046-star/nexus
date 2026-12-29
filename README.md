# NEXUS site: go live

This folder is the whole NEXUS website: the home page, Machine Doctor and CAROS.

1. Put this folder on GitHub, or run `npx vercel` inside it.
2. In Vercel, add the environment variable `ANTHROPIC_API_KEY` (from console.anthropic.com).
3. Deploy. Open your Vercel link, then try both products from the home page.

Pages
- `/` NEXUS home page
- `/machine-doctor` Machine Doctor
- `/caros` CAROS

Notes
- The key stays on the server in `api/`. Never paste it into a page.
- Optional env var `MODEL` changes the model (default claude-sonnet-5-5).
- Basic rate limit: 6 requests per minute per visitor, separately for each product. Set a spending limit in the Anthropic console before sharing the link.
- Helpful / not helpful ratings are logged anonymously in Vercel Logs under "FEEDBACK".
- The older `nexus-machine-doctor-site` and `nexus-caros-site` folders are replaced by this one.
- After editing a product's prompt, regenerate its file in `api/` so the page and the server stay identical.
