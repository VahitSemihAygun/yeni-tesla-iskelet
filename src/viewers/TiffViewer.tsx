import { useEffect, useMemo, useRef, useState } from 'react'
import * as UTIF from 'utif'
import { StatusMessage } from '../components/StatusMessage'
import { ZoomableSurface } from '../components/ZoomableSurface'
import type { ViewerProps } from './types'

/**
 * TIFF görüntüleyici: UTIF.js ile tarayıcıda çözülüp canvas'a çizilir.
 * Çok sayfalı TIFF'lerde her sayfa ancak açıldığında çözülür.
 */
export default function TiffViewer({ document }: ViewerProps) {
  const pages = useMemo(() => UTIF.decode(document.data), [document.data])
  const [pageIndex, setPageIndex] = useState(0)
  const [error, setError] = useState<string>()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ifd = pages[pageIndex]
    if (!canvas || !ifd) return

    try {
      setError(undefined)
      UTIF.decodeImage(document.data, ifd)
      const rgba = UTIF.toRGBA8(ifd)
      canvas.width = ifd.width
      canvas.height = ifd.height
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas desteklenmiyor.')
      const imageData = new ImageData(new Uint8ClampedArray(rgba), ifd.width, ifd.height)
      context.putImageData(imageData, 0, 0)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    }
  }, [document.data, pages, pageIndex])

  if (pages.length === 0) {
    return <StatusMessage tone="error">TIFF dosyasında sayfa bulunamadı.</StatusMessage>
  }

  return (
    <div className="viewer">
      {pages.length > 1 && (
        <div className="viewer__toolbar">
          <button disabled={pageIndex === 0} onClick={() => setPageIndex((i) => i - 1)}>
            ‹ Önceki
          </button>
          <span>
            Sayfa {pageIndex + 1} / {pages.length}
          </span>
          <button
            disabled={pageIndex === pages.length - 1}
            onClick={() => setPageIndex((i) => i + 1)}
          >
            Sonraki ›
          </button>
        </div>
      )}
      {error && <StatusMessage tone="error">Sayfa çözülemedi: {error}</StatusMessage>}
      <ZoomableSurface key={pageIndex}>
        <canvas ref={canvasRef} className="image-content" />
      </ZoomableSurface>
    </div>
  )
}
