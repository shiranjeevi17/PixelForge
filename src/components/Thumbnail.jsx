import { useEffect, useRef, useState } from 'react'

// Shows a 1200px desktop page scaled down to fit the card
export default function Thumbnail({ title, html }) {
  const box = useRef(null)
  const [scale, setScale] = useState(0.5)
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / 1200))
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])
  return (
    <div className="thumb" ref={box}>
      <iframe title={title} sandbox="" srcDoc={html} style={{ transform: `scale(${scale})` }} />
    </div>
  )
}
