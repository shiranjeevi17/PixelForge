async function askJSON(parts) {
  const res = await fetch('/api/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: 'application/json' } }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(res.status === 429 ? 'Gemini quota exceeded. Try later.' : data.error?.message || `Request failed (${res.status}). Try again.`)
  try { return JSON.parse(data.candidates[0].content.parts.map(p => p.text || '').join('')) }
  catch { throw new Error('Gemini returned an unreadable answer. Try again.') }
}

const imagePart = file => new Promise((resolve, reject) => {
  const r = new FileReader()
  r.onload = () => resolve({ inline_data: { mime_type: file.type, data: r.result.split(',')[1] } })
  r.onerror = () => reject(new Error('Could not read the image.'))
  r.readAsDataURL(file)
})

export async function analyze(file) {
  const result = await askJSON([await imagePart(file), { text: `Classify this image. isUI is true only for a website, web app, mobile app UI, wireframe or design reference.
Return JSON: {"isUI":boolean,"type":string,"report":[short strings on layout, navigation, sections, colors, typography, spacing],"options":[]}.
If isUI, give exactly 4 options for the SAME purpose and content: Faithful recreation, Modern refined, Minimal professional, Creative alternative.
Each: {"name","description","html" (body only, compact preview),"css"}. No external files.` }])
  if (result.isUI && result.options?.length !== 4) throw new Error('Gemini did not return four options. Try again.')
  return result
}

function checkCode(code) {
  if (typeof code.html !== 'string') throw new Error('Gemini returned no code. Try again.')
  return { html: code.html, css: String(code.css || ''), js: String(code.js || '') }
}

const FORMAT = 'Return JSON with string keys "html" (body only), "css", "js". Responsive, semantic, accessible, no external files.'

export async function generate(file, option, stack) {
  return checkCode(await askJSON([await imagePart(file), { text: `Build the full UI from this screenshot in this direction: ${option.name}. ${option.description}
Start from this preview: ${option.html}<style>${option.css}</style>
Use ${stack}. Its CDN is already loaded, do not add it.
${FORMAT}` }]))
}

export async function refine(code, instruction) {
  return checkCode(await askJSON([{ text: `Keep the same CSS framework. Change only what is asked: ${instruction}
Current code: ${JSON.stringify(code)}
${FORMAT}` }]))
}
