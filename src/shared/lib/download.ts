/** Saves generated content as a file through a temporary object URL. */
export function downloadFile(filename: string, content: BlobPart, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  // Let the browser start the download before the URL is released.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
