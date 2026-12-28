export const config = { maxDuration: 60 }

// Runs on Vercel's server, so the key never reaches the browser
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: { message: 'POST only' } })
  const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash'
  const reply = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify(req.body),
  })
  res.status(reply.status).json(await reply.json())
}
