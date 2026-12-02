import { useMemo, useState } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'
import { StatusMessage } from '../components/StatusMessage'
import { ZoomControls } from '../components/ZoomControls'
import { useElementWidth } from '../hooks/useElementWidth'
import type { ViewerProps } from './types'

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString()

/** PDF görüntüleyici: pdf.js (react-pdf). Metin seçilebilir, bağlantılar tıklanabilir. */
export default function PdfViewer({ document }: ViewerProps) {
  const [numPages, setNumPages] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [containerRef, containerWidth] = useElementWidth<HTMLDivElement>()

  // pdf.js veriyi worker'a aktarırken ArrayBuffer'ı boşaltır; kopya veriyoruz.
  const file = useMemo(() => ({ data: new Uint8Array(document.data.slice(0)) }), [document.data])

  const pageWidth = containerWidth ? Math.min(containerWidth - 32, 1000) * zoom : undefined

  return (
    <div className="viewer">
      <div className="viewer__toolbar">
        <span>{numPages > 0 ? `${numPages} sayfa` : ''}</span>
        <ZoomControls zoom={zoom} onChange={setZoom} />
      </div>
      <div className="viewer__scroll" ref={containerRef}>
        {/*
          react-pdf 11 varsayılan olarak Suspense kullanır ve ikili veriyi askıya alınan
          ağacın dışında ister. Biz veriyi useMemo ile tuttuğumuz için suspense'i kapatıyoruz;
          yoksa her denemede yeni kopya görüp yüklemeyi sonsuza dek baştan başlatır.
        */}
        <Document
          suspense={false}
          file={file}
          onLoadSuccess={({ numPages }) => setNumPages(numPages)}
          loading={<StatusMessage>PDF açılıyor…</StatusMessage>}
          error={<StatusMessage tone="error">PDF açılamadı.</StatusMessage>}
        >
          {/* Çok sayfalı belgelerde ileride sanal kaydırma (virtualization) eklenebilir. */}
          {Array.from({ length: numPages }, (_, index) => (
            <Page key={index} pageNumber={index + 1} width={pageWidth} className="pdf-page" />
          ))}
        </Document>
      </div>
    </div>
  )
}
