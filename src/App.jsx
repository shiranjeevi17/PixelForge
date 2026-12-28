import { lazy, Suspense, useState } from 'react'
import Thumbnail from './components/Thumbnail'
import ImageUpload from './components/ImageUpload'
import LivePreview from './components/LivePreview'
import useLocalStorage from './hooks/useLocalStorage'
import { stacks } from './utils/stacks'
import { analyze, generate, refine } from './utils/gemini'
import { downloadFile, downloadZip } from './utils/download'

const CodeEditor = lazy(() => import('./components/CodeEditor'))

export default function App({ user, onLogout }) {
  const [file, setFile] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [code, setCode] = useState(null)
  const [original, setOriginal] = useState(null)
  const [tab, setTab] = useState('html')
  const [prompt, setPrompt] = useState('')
  const [history, setHistory] = useState([])
  const [busy, setBusy] = useState('')
  const [message, setMessage] = useState('')
  const [stack, setStack] = useState('plain')
  const [projects, setProjects] = useLocalStorage('pixelforge-projects', [])

  // Shared loading and error handling for every async action
  const run = async (label, action) => {
    setBusy(label); setMessage('')
    try { await action() }
    catch (e) { setMessage(e.message) }
    finally { setBusy('') }
  }
  const changeFile = next => { setFile(next); setAnalysis(null); setCode(null); setHistory([]); setMessage('') }
  const saveProject = () => {
    const project = { ...code, name: code.name || file?.name || 'Untitled' }
    setProjects(list => [project, ...list.filter(p => p.id !== project.id)])
    setCode(project); setMessage('Project saved.')
  }
  const open = p => { setCode(p); setOriginal({ html: p.html, css: p.css, js: p.js }); setHistory([]) }
  const rename = p => {
    const name = window.prompt('New name', p.name)?.trim()
    if (name) setProjects(list => list.map(x => x.id === p.id ? { ...x, name } : x))
  }
  const ready = !busy

  return (
    <main>
      <header className="row">
        <div><h1>PixelForge</h1><p>Turn any design into working code.</p></div>
        <div className="row"><span>Hi, {user}</span><button onClick={onLogout}>Log out</button></div>
      </header>
      <p className="muted">Your screenshot is sent to My AI for processing.</p>

      <fieldset disabled={!!busy}>
        <button onClick={() => changeFile(null)}>New project</button>
        <ImageUpload file={file} onChange={changeFile} />
        <label>Output stack <select value={stack} onChange={e => setStack(e.target.value)}>
          {Object.entries(stacks).map(([id, s]) => <option key={id} value={id}>{s.label}</option>)}
        </select></label>
        <button disabled={!file || !ready} onClick={() => run('Analyzing', async () => { setCode(null); setAnalysis(await analyze(file)) })}>Analyze screenshot</button>
      </fieldset>
      <p role="status">{busy ? `${busy}...` : message}</p>

      {analysis && !analysis.isUI && <p role="alert">This image doesn't appear to be a website or application UI. Please upload a screenshot, mockup, or wireframe to generate frontend code.</p>}

      {analysis?.isUI && <>
        <h2>{analysis.type}</h2>
        <ul>{analysis.report?.map((line, i) => <li key={i}>{line}</li>)}</ul>
        <div className="options">{analysis.options.map((o, i) => (
          <article key={i}>
            <Thumbnail title={o.name} html={`${stacks[stack].head.includes('<link') ? stacks[stack].head : ''}<style>${o.css}</style>${o.html}`} />
            <h3>{o.name}</h3><p>{o.description}</p>
            <button disabled={!ready} onClick={() => run('Generating code', async () => {
              const result = await generate(file, o, stacks[stack].label)
              setCode({ ...result, stack, id: Date.now() }); setOriginal(result); setHistory([])
            })}>Select</button>
          </article>
        ))}</div>
      </>}

      {code && <section>
        <div className="row">
          <button onClick={saveProject}>Save project</button>
          <button onClick={() => run('Copying', async () => { await navigator.clipboard.writeText(code[tab]); setMessage('Copied.') })}>Copy</button>
          <button onClick={() => setCode({ ...code, ...original })}>Reset</button>
          <button onClick={() => downloadFile(code, tab)}>Download file</button>
          <button onClick={() => run('Zipping', () => downloadZip(code))}>Download ZIP</button>
        </div>
        <div className="split">
          <Suspense fallback={<p>Loading editor...</p>}>
            <CodeEditor project={code} tab={tab} onTab={setTab} onChange={v => setCode(c => ({ ...c, [tab]: v }))} />
          </Suspense>
          <LivePreview html={code.html} css={code.css} js={code.js} head={stacks[code.stack]?.head || ''} />
        </div>
        <div className="row">
          <input className="grow" placeholder="Ask for a change, e.g. make the header smaller" value={prompt} onChange={e => setPrompt(e.target.value)} />
          <button disabled={!ready || !prompt.trim()} onClick={() => run('Refining', async () => {
            const { html, css, js } = code
            const result = await refine({ html, css, js }, prompt)
            setCode({ ...code, ...result }); setHistory([...history, prompt]); setPrompt('')
          })}>Refine</button>
        </div>
        <ol>{history.map((h, i) => <li key={i}>{h}</li>)}</ol>
      </section>}

      {projects.length > 0 && <section>
        <h2>Saved projects</h2>
        {projects.map(p => (
          <p className="row" key={p.id}>
            <button onClick={() => open(p)}>Open {p.name}</button>
            <button onClick={() => rename(p)}>Rename</button>
            <button onClick={() => window.confirm('Delete this project?') && setProjects(list => list.filter(x => x.id !== p.id))}>Delete</button>
          </p>
        ))}
        <button onClick={() => window.confirm('Clear all projects?') && setProjects([])}>Clear history</button>
      </section>}
    </main>
  )
}
