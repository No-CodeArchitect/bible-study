import html2canvas from 'html2canvas'

export async function captureElement(element) {
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: null,
  })
  return canvas
}

export async function copyImageToClipboard(element) {
  try {
    const canvas = await captureElement(element)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': blob }),
    ])
    return true
  } catch {
    return false
  }
}

export async function downloadImage(element, filename = 'verse.png') {
  const canvas = await captureElement(element)
  const link = document.createElement('a')
  link.download = filename
  link.href = canvas.toDataURL('image/png')
  link.click()
}
