import { stacks } from './stacks'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'

const names = { html: 'index.html', css: 'style.css', js: 'script.js' }

export const downloadFile = (project, tab) => saveAs(new Blob([project[tab]]), names[tab])

export async function downloadZip({ html, css, js, stack }) {
  const zip = new JSZip()
  zip.file(names.html, `<!doctype html>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
${stacks[stack]?.head || ''}
<link rel="stylesheet" href="style.css">
${html}
<script src="script.js"><\/script>`)
  zip.file(names.css, css)
  zip.file(names.js, js)
  saveAs(await zip.generateAsync({ type: 'blob' }), 'pixelforge.zip')
}
