import { useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import useImagePreview from '../hooks/useImagePreview'

export default function ImageUpload({ file, onChange }) {
  const inputRef = useRef(null)
  const preview = useImagePreview(file)
  const [error, setError] = useState('')
  const [size, setSize] = useState('')

  const pick = f => {
    if (!f) return
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(f.type) || f.size > 3e6)
      return setError('Choose a PNG, JPG or WebP image under 3 MB.')
    setError('')
    onChange(f)
  }

  return (
    <>
      <div className="drop" onClick={() => inputRef.current.click()}
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); pick(e.dataTransfer.files[0]) }}>
        {preview ? <img src={preview} alt="Uploaded screenshot" onLoad={e => setSize(`${e.target.naturalWidth} × ${e.target.naturalHeight}`)} /> : <><Upload /><p>Drop a screenshot or click to browse</p></>}
        <input ref={inputRef} type="file" hidden accept="image/png,image/jpeg,image/webp"
          onChange={e => { pick(e.target.files[0]); e.target.value = '' }} />
      </div>
      {file && <p>{file.name}, {size}, {(file.size / 1e6).toFixed(2)} MB</p>}
      {file && <button onClick={() => onChange(null)}>Remove image</button>}
      {error && <p role="alert">{error}</p>}
    </>
  )
}
