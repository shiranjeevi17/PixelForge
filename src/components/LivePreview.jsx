import { useState } from 'react'

export default function LivePreview({ html, css, js, head }) {
  const [version, setVersion] = useState(0)
  const [width, setWidth] = useState('100%')
  return (
    <div>
      <div className="tabs"><button onClick={() => setVersion(v => v + 1)}>Refresh preview</button>
        {[['Desktop', '100%'], ['Tablet', '768px'], ['Mobile', '375px']].map(([name, w]) => <button key={name} onClick={() => setWidth(w)}>{name}</button>)}</div>
      <iframe style={{ width, maxWidth: '100%' }} key={version} title="Live preview" sandbox="allow-scripts allow-forms"
        srcDoc={`${head}<style>${css}</style>${html}<script>${js}<\/script>`} />
    </div>
  )
}
