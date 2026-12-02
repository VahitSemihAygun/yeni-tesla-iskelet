import { renderAsync } from 'docx-preview'
import { useEffect, useRef, useState } from 'react'
import { StatusMessage } from '../components/StatusMessage'
import type { ViewerProps } from './types'

/**
 * DOCX görüntüleyici: docx-preview, belgeyi tarayıcıda HTML'e çevirerek gösterir.
 * Not: Eski .doc biçimi desteklenmez (sunucuda dönüştürme gerektirir).
 */
export default function DocxViewer({ document }: ViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string>()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let cancelled = false
    container.innerHTML = ''
    setLoading(true)
    setError(undefined)

    renderAsync(document.data, container, undefined, {
      inWrapper: true,
      breakPages: true,
      ignoreLastRenderedPageBreak: true,
      renderHeaders: true,
      renderFooters: true,
      renderFootnotes: true,
    })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : String(err))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
      container.innerHTML = ''
    }
  }, [document.data])

  return (
    <div className="viewer">
      <div className="viewer__scroll">
        {loading && <StatusMessage>Word belgesi hazırlanıyor…</StatusMessage>}
        {error && <StatusMessage tone="error">Word belgesi açılamadı: {error}</StatusMessage>}
        <div ref={containerRef} className="docx-container" />
      </div>
    </div>
  )
}
