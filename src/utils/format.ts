/** Bayt değerini okunabilir biçime çevirir (ör. 482113 → "470,8 KB"). */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return ''
  const units = ['B', 'KB', 'MB', 'GB']
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  return `${value.toLocaleString('tr-TR', { maximumFractionDigits: unit === 0 ? 0 : 1 })} ${units[unit]}`
}

/** Dosya adının uzantısını küçük harfle döner (ör. "Rapor.PDF" → "pdf"). */
export function fileExtension(fileName: string): string {
  const dot = fileName.lastIndexOf('.')
  return dot >= 0 ? fileName.slice(dot + 1).toLowerCase() : ''
}
