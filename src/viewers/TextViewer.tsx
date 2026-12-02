import { useMemo } from 'react'
import type { ViewerProps } from './types'

/**
 * Düz metin. Önce UTF-8 denenir; geçersizse kurum içi eski dosyalar için
 * Türkçe Windows kodlamasına (windows-1254) düşülür.
 */
export default function TextViewer({ document }: ViewerProps) {
  const text = useMemo(() => decodeText(document.data), [document.data])

  return (
    <div className="viewer">
      <div className="viewer__scroll">
        <pre className="text-content">{text}</pre>
      </div>
    </div>
  )
}

/** Ham veriyi metne çevirir: UTF-8 geçersizse windows-1254 ile okur. */
function decodeText(data: ArrayBuffer): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(data)
  } catch {
    return new TextDecoder('windows-1254').decode(data)
  }
}
