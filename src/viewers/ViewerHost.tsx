import { Suspense } from 'react'
import type { LoadedDocument } from '../api/types'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { StatusMessage } from '../components/StatusMessage'
import { resolveViewer, unsupportedViewer } from './registry'

/**
 * Belgenin türüne uygun görüntüleyiciyi seçip çizer.
 * Hem ana sayfada hem de MSG eklerini açarken kullanılır.
 */
export function ViewerHost({ document }: { document: LoadedDocument }) {
  const definition = resolveViewer(document.metadata)
  const Viewer = definition?.component ?? unsupportedViewer

  return (
    <ErrorBoundary
      key={document.metadata.id}
      fallback={(error) => (
        <StatusMessage tone="error">
          {definition?.name ?? 'Belge'} görüntülenemedi. Dosya bozuk ya da desteklenmeyen bir
          biçimde olabilir.
          <br />
          <small>{error.message}</small>
        </StatusMessage>
      )}
    >
      <Suspense fallback={<StatusMessage>Görüntüleyici hazırlanıyor…</StatusMessage>}>
        <Viewer document={document} />
      </Suspense>
    </ErrorBoundary>
  )
}
