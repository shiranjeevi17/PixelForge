import Editor from '@monaco-editor/react'

const languages = { html: 'html', css: 'css', js: 'javascript' }

export default function CodeEditor({ project, tab, onTab, onChange }) {
  return (
    <div>
      <div className="tabs">{Object.keys(languages).map(t => (
        <button key={t} className={t === tab ? 'active' : ''} onClick={() => onTab(t)}>{t.toUpperCase()}</button>
      ))}</div>
      <Editor height="60vh" theme="vs-dark" path={`${project.id}.${tab}`} language={languages[tab]}
        value={project[tab]} onChange={v => onChange(v ?? '')} options={{ minimap: { enabled: false } }} />
    </div>
  )
}
