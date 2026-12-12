import type { FileSaver, SaveFileInput } from '@domain'

export class BrowserFileSaver implements FileSaver {
  saveFile({ name, mimeType, bytes }: SaveFileInput): void {
    const url = URL.createObjectURL(new Blob([bytes], { type: mimeType }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = name
    anchor.rel = 'noopener'
    document.body.append(anchor)
    anchor.click()
    anchor.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}
