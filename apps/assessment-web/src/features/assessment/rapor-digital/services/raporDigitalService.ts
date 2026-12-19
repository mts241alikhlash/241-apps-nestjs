export function fileNameFrom(
  headers: Record<string, unknown>,
  fallback: string,
): string {
  const header = headers['content-disposition']
  if (typeof header !== 'string') return fallback
  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(header)?.[1]
  if (encoded) return decodeURIComponent(encoded)
  return /filename="([^"]+)"/i.exec(header)?.[1] ?? fallback
}

export function saveDownload(
  response: { data: Blob; headers: Record<string, unknown> },
  fallback: string,
): void {
  const url = URL.createObjectURL(response.data)
  const link = document.createElement('a')
  link.href = url
  link.download = fileNameFrom(response.headers, fallback)
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
