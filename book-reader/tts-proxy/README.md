# Neural voice proxy (free, optional)

Safari/Chrome are rejected by Microsoft's Edge read-aloud endpoint
(User-Agent check), so the reader falls back to a natural alternative voice
there. Deploying `worker.js` on a free Cloudflare Workers account and
pointing the reader at it gives every browser Salma/Shakir/Aria/Guy.

Deploy: Cloudflare dashboard → Workers → Create → paste `worker.js` → Deploy.
Then tell Muse the worker URL to wire into the reader.
